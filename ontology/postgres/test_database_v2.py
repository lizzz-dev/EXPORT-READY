"""Real PostgreSQL controls using only synthetic data in a separate container."""

from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
import json
import subprocess
from threading import Barrier
from uuid import uuid4

import import_draft as db


def fixture(revision):
    bundle = {"revision": revision, "inputManifest": "0" * 64, "entities": [], "links": []}
    def entity(kind, metadata):
        bundle["entities"].append(dict(kind=kind, stable_id=kind, version_id="v1", metadata=metadata))
    def link(kind, src, dst):
        bundle["links"].append(dict(kind=kind, stable_id=kind, subject_kind=src, subject_id=src,
                                    subject_version="v1", object_kind=dst, object_id=dst, object_version="v1"))
    entity("record", dict(candidateClass="ContextRecord", disposition="REFERENCE_ONLY",
        recordType="CONTEXTUAL_INFORMATION", authorityCategory="PROJECT_POLICY", normativeForce="NONBINDING",
        reviewStatus="PENDING_INDEPENDENT_REVIEW", verificationStatus="PROJECT_CONTEXT_ONLY", jurisdiction=["US"],
        fieldStates={k: "UNKNOWN" for k in ("applicabilityConditions", "enforcementConditions", "exceptions",
                    "legallyRequiredEvidence", "productApplicability", "requiredAction", "responsibleActor",
                    "suggestedSupportingEvidence")},
        evidence={name: {"class": cls, "state": "UNKNOWN"} for name, cls in (
            ("guidanceRequestedEvidence", "GuidanceEvidenceExpectation"),
            ("legallyRequiredEvidence", "LegalEvidenceExpectation"),
            ("suggestedSupportingEvidence", "SuggestedEvidenceExpectation"))}))
    entity("source", {"verificationStatus": "PROJECT_REFERENCE",
        "permittedUse": "Owner-authorized project methodology and synthetic software validation receipts; never independent regulatory or translation approval. No private factory data or protected standard text."})
    entity("capture", {"captureIri": "urn:exportready:ontology:version:synthetic:v1", "temporal": [
        dict(stableId=kind, dateDimension=kind, dateLexicalValue=None, datePrecision=None, epistemicState="UNKNOWN")
        for kind in ("GUIDANCE_REVISION", "PAGE_PUBLICATION", "LIST_ENTRY_PUBLICATION",
                     "REGULATORY_EFFECTIVENESS", "SOURCE_RETRIEVAL")]})
    entity("passage", {"passageId": "synthetic"})
    entity("finding", {"disposition": "MAPPED"})
    link("source_version", "source", "capture")
    link("contains", "capture", "passage")
    link("cites", "record", "passage")
    link("finding", "record", "finding")
    return bundle


def deny(statement, state, role="draft_importer"):
    error = db.sql(role, statement, succeeds=False)
    db.require(state in error, f"Expected denial SQLSTATE {state}")
    return state


def race(left, right, predecessor=None, level="READ COMMITTED"):
    """Wait for two server sessions to confirm BEGIN and a read before sending imports."""
    barrier = Barrier(2, timeout=20)
    def worker(value):
        command = ["docker", "exec", "-i", "--user", "nobody", db.CONTAINER, "psql", "-XqAt",
                   "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=sqlstate", "-U", "draft_importer", "-d", db.DB]
        with subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, text=True) as session:
            session.stdin.write(f"BEGIN ISOLATION LEVEL {level};\nSELECT pg_backend_pid();\n")
            session.stdin.flush()
            ready = session.stdout.readline().strip()
            db.require(ready.isdigit(), "Session did not reach the barrier")
            barrier.wait()
            out, err = session.communicate(db.payload_sql(value, predecessor) + "\nCOMMIT;\n", timeout=40)
            return {"backendPid": int(ready), "outcome": (out or err).strip(), "exit": session.returncode,
                    "digest": db.digest(value)}
    with ThreadPoolExecutor(max_workers=2) as pool:
        pending = [pool.submit(worker, item) for item in (left, right)]
        outcomes = [test.result() for test in pending]
    db.require(outcomes[0]["backendPid"] != outcomes[1]["backendPid"], "Sessions were not independent")
    return outcomes


def chain(expected_releases):
    result = db.sql("draft_auditor", """SELECT count(*) || '|' ||
count(*) FILTER (WHERE predecessor IS NULL) || '|' ||
count(*) FILTER (WHERE NOT EXISTS (
 SELECT FROM draft_quarantine.release c WHERE c.predecessor=r.digest
)) || '|' || (SELECT count(*) FROM (
 SELECT predecessor FROM draft_quarantine.release WHERE predecessor IS NOT NULL
 GROUP BY predecessor HAVING count(*)>1
) forks) FROM draft_quarantine.release r;""")
    db.require(result == f"{expected_releases}|{min(1,expected_releases)}|{min(1,expected_releases)}|0",
               "Expected one unambiguous release chain")
    return result


def main():
    db.CONTAINER = "exportready-pg-draft-3b-v2-controls-" + uuid4().hex[:8]
    db.configure()
    results = {"disposableContainer": db.CONTAINER}
    first, other = [db.canonical(fixture(x)) for x in ("synthetic-root-a", "synthetic-root-b")]
    for value in (first, other):
        db.admit(value)
    for level in ("REPEATABLE READ", "SERIALIZABLE"):
        result = race(first, other, level=level)
        db.require(all(r["exit"] != 0 and "0A000" in r["outcome"] for r in result), "Unsupported isolation wrote")
        results[level] = {"sessions": result, "chain": chain(0)}
    roots = race(first, other)
    root = next(r["digest"] for r in roots if r["outcome"] == "IMPORTED")
    db.require(sum(r["outcome"] == "IMPORTED" for r in roots) == 1
               and sum("40001" in r["outcome"] for r in roots) == 1, "Initial race did not reject one contender")
    results["roots"] = {"sessions": roots, "chain": chain(1)}
    left, right = [db.canonical(fixture(x)) for x in ("synthetic-next-a", "synthetic-next-b")]
    for value in (left,right):
        db.admit(value)
    contenders = race(left,right,root)
    db.require(sum(r["outcome"] == "IMPORTED" for r in contenders) == 1
               and sum("40001" in r["outcome"] for r in contenders) == 1, "Successor fork")
    winner = next(r["digest"] for r in contenders if r["outcome"] == "IMPORTED")
    results["successors"] = {"sessions": contenders, "chain": chain(2)}
    same = db.canonical(fixture("synthetic-identical"))
    db.admit(same)
    replay = race(same,same,winner)
    db.require(sorted(r["outcome"] for r in replay) == ["IMPORTED", "UNCHANGED"],
               "Identical simultaneous import did not commit exactly once")
    results["identicalReplay"] = {"sessions": replay, "chain": chain(3)}
    winner = db.digest(same)
    stale = db.canonical(fixture("synthetic-stale"))
    db.admit(stale)
    results["stale"] = deny(db.payload_sql(stale, root), "40001")

    controls = {}
    def rejected(label, edit, state="22023"):
        data = deepcopy(fixture("invalid-" + label))
        edit(data)
        value = db.canonical(data)
        db.admit(value)
        controls[label] = deny(db.payload_sql(value,winner), state)
        chain(3)

    rejected("missing-links", lambda b: b.pop("links"))
    rejected("omitted-citation", lambda b: b["links"].pop(2))
    rejected("malformed-metadata", lambda b: b["entities"][0].update(metadata=[]))
    rejected("null-nested", lambda b: b["entities"][0]["metadata"].update(fieldStates=None))
    rejected("nested-protected-value", lambda b: b["entities"][0]["metadata"]["evidence"]
             ["suggestedSupportingEvidence"].update(sourceText="synthetic"))
    rejected("publication-flag", lambda b: b["entities"][0].update(approved=True))
    rejected("execution-flag", lambda b: b.update(executable=True))
    rejected("tenant-boundary", lambda b: b["entities"][0]["metadata"].update(tenantBinding="synthetic"))
    rejected("finding-disposition", lambda b: b["entities"][-1]["metadata"].update(disposition="APPROVED"))
    rejected("promotion", lambda b: b["entities"][0]["metadata"].update(disposition="QUARANTINED_DRAFT_MAPPING"))
    rejected("source-payload", lambda b: b["entities"][1]["metadata"].update(permittedUse="synthetic prose"))
    rejected("held-payload", lambda b: b["entities"].append(dict(kind="hold",stable_id="synthetic-hold",
        version_id="v1",metadata={"heldValue":"synthetic"})))
    rejected("fk-rollback", lambda b: b["links"][2].update(object_id="missing"), "23503")
    rejected("entity-version", lambda b: b["entities"][-1]["metadata"].update(disposition="CONTEXT_ONLY"), "23505")
    rejected("duplicate-identity", lambda b: b["entities"].append(b["entities"][0]), "23505")
    duplicate = db.canonical(fixture("duplicate-key")).replace(b'{"entities":', b'{"revision":"duplicate","entities":',1)
    db.admit(duplicate)
    controls["duplicate-json-key"] = deny(db.payload_sql(duplicate,winner), "22023")
    controls["altered-admitted-digest"] = deny(db.payload_sql(same+b" ",winner), "42501")
    results["directSql"] = controls
    results["permissions"] = {
        "auditorExecute": deny(db.payload_sql(same), "42501", "draft_auditor"),
        "legacyBypass": deny("SELECT draft_quarantine.import_validated_bundle('{}',NULL);", "42501"),
        "importerWrite": deny("DELETE FROM draft_quarantine.entity;", "42501"),
        "auditorWrite": deny("DELETE FROM draft_quarantine.entity;", "42501", "draft_auditor"),
    }
    for name in ("release","entity","link","admission","migration"):
        results["permissions"][name] = [
            deny(f"DELETE FROM draft_quarantine.{name};", "55000","postgres"),
            deny("TRUNCATE draft_quarantine.release, draft_quarantine.entity, draft_quarantine.link,"
                 "draft_quarantine.admission,draft_quarantine.migration;", "55000","postgres")]
    for parent in ("NULL", f"'{root}'"):
        key = db.digest(parent.encode())
        deny(f"INSERT INTO draft_quarantine.release(digest,revision,input_manifest,predecessor) "
             f"VALUES ('{key}','constraint-canary','{key}',{parent});", "23505","postgres")
    for database in ("postgres","template0","template1"):
        db.require(db.sql("draft_auditor", f"SELECT has_database_privilege('draft_auditor','{database}',"
            f"'CONNECT') OR has_database_privilege('draft_importer','{database}','TEMP');") == "f", "Sibling access")
    db.docker("exec","--user","root",db.CONTAINER,"psql","-XAt","-U","draft_importer","-d",db.DB,
              "-c","select 1",succeeds=False)
    results["migrationRollback"] = deny("""BEGIN; CREATE TABLE draft_quarantine.migration_canary(id int);
INSERT INTO draft_quarantine.migration VALUES ('canary','""" + "0"*64 + """');
SELECT 1/0; COMMIT;""","22012","postgres")
    db.require(db.sql("postgres","SELECT to_regclass('draft_quarantine.migration_canary') IS NULL AND "
        "NOT EXISTS (SELECT FROM draft_quarantine.migration WHERE name='canary');") == "t", "Migration partial write")
    results["finalChain"] = chain(3)
    print(json.dumps(results, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
