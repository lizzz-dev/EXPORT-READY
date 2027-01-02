"""Offline-only draft metadata importer for the isolated PostgreSQL validation container."""

import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import time

HERE = Path(__file__).resolve().parent
WORKSPACE = HERE.parents[2]
CONTAINER = "exportready-pg-draft-3b-v2"
DB = "exportready_draft_3b"
RETAINED = "exportready-kb-foundation-postgres-1"
PIN = "50192cd10ccfa8dab607e6b00a7794053210db17b052b2d4d275e54ea11d3700"
REPLAY = "c75e4237bc943fa2864e83882e58936de535e7f9250d5587e35f2068441af77a"
MAPPING = "exportready-ontology-sprint-2a/release-2a.2"
STABLE = re.compile(r"[A-Za-z0-9_.:%-]{1,512}\Z")
EXPECTED = {"record": 73, "source": 31, "capture": 31, "finding": 42, "hold": 79, "issue": 13,
            "iso": 16, "relationship": 10}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False).encode()


def digest(raw):
    return sha256(raw).hexdigest()


def unique(rows, key):
    result = {row[key]: row for row in rows}
    require(len(result) == len(rows), "Duplicate input identity")
    return result


def select(row, *keys):
    return {key: row[key] for key in keys}


def read_checked(directory, filename, expected):
    path = (directory / filename).resolve()
    require(path.is_relative_to(directory.resolve()), "Manifest path escapes its directory")
    raw = path.read_bytes()
    require(digest(raw) == expected, f"Input hash mismatch: {filename}")
    return json.loads(raw)


def metadata(directory):
    manifest = read_checked(directory, "manifest.json", PIN)
    receipt = (directory / "manifest.sha256").read_text(encoding="utf-8").split()
    require(receipt == [PIN, "manifest.json"], "Invalid manifest receipt")
    # Check the accepted release end to end, using only the structured sidecars below.
    for filename, expected in manifest.items():
        path = (directory / filename).resolve()
        require(path.is_relative_to(directory.resolve()) and digest(path.read_bytes()) == expected,
                f"Input hash mismatch: {filename}")
    get = lambda name: read_checked(directory, name + ".json", manifest[name + ".json"])
    validation = get("validation")
    require(validation["revision"] == "3a.2" and validation["status"] == "PASS_OFFLINE_DRAFT_ENRICHED_METADATA"
            and validation["normativeAssertions"] == 0
            and validation["defaultGraph"] == validation["approvedGraph"] == "EMPTY", "Ineligible release")
    replay = WORKSPACE / "exportready-ontology-sprint-3a-v2-replay"
    replay_manifest = read_checked(replay, "manifest.json", REPLAY)
    for name in ("record-mapping.json", "provenance.json", "uncertainty.json", "quarantine.trig"):
        require(manifest[name] == replay_manifest[name] == digest((replay / name).read_bytes()), "Replay mismatch")
    prior = read_checked(WORKSPACE / MAPPING, "validation.json",
                         "baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b")
    require(prior["assertionEligibilityFromThisRelease"] is False, "Upstream approval state")
    rows = read_checked(WORKSPACE / MAPPING, "traceability.json", prior["outputHashes"]["traceability.json"])
    register_name = "exportready-requirements-sprint-1d/regulatory-requirements.json"
    register = read_checked(WORKSPACE, register_name, prior["inputHashes"][register_name])
    coverage_name = "exportready-requirements-sprint-1d/finding-requirement-coverage.json"
    coverage = read_checked(WORKSPACE, coverage_name, prior["inputHashes"][coverage_name])
    read_checked(WORKSPACE, "exportready-requirements-sprint-1d/preservation-manifest.json",
                 prior["inputHashes"]["exportready-requirements-sprint-1d/preservation-manifest.json"])
    gate = WORKSPACE / "exportready-ontology-sprint-2b-2b.2-final"
    gate_manifest = read_checked(gate, "package-manifest.json",
                                 "f64ae6d316471271564e4f203bfe439f317ebc52fa9b966e1a41e5f4264fa216")
    read_checked(gate, "validation.json", gate_manifest["files"]["validation.json"])
    return project(get("record-mapping"), get("provenance"), get("uncertainty"), rows, register, coverage)


def project(mapping, provenance, uncertainty, upstream, register, coverage):
    records = mapping["records"]
    raw = unique(register["records"], "id")
    accepted = unique(upstream["records"], "recordId")
    require(records.keys() == raw.keys() == accepted.keys(), "Record inventory mismatch")
    entities, links = {}, {}
    version = register["releaseId"]

    def entity(kind, stable, revision, values):
        key = kind, stable, revision
        require(STABLE.fullmatch(stable) and STABLE.fullmatch(revision), "Invalid stable identity")
        row = dict(kind=kind, stable_id=stable, version_id=revision, metadata=values)
        require(key not in entities or entities[key] == row, "Entity version conflict")
        entities[key] = row
        return key

    def link(kind, stable, src, dst):
        require(STABLE.fullmatch(stable) and (kind, stable) not in links, "Invalid or duplicate link")
        links[kind, stable] = dict(kind=kind, stable_id=stable, subject_kind=src[0], subject_id=src[1],
                                   subject_version=src[2], object_kind=dst[0], object_id=dst[1], object_version=dst[2])

    capture, finding, hold, issue, record = {}, {}, {}, {}, {}
    for src in provenance["sources"]:
        source = entity("source", src["sourceId"], version, select(src, "permittedUse", "verificationStatus"))
        capture[src["sourceId"]] = entity("capture", src["version"], version, {
            "captureIri": src["v2CaptureIri"],
            "temporal": [select(t, "stableId", "dateDimension", "dateLexicalValue", "datePrecision", "epistemicState")
                         for t in src["temporal"]],
        })
        link("source_version", src["sourceId"], source, capture[src["sourceId"]])
    dispositions = unique(coverage["findingCoverage"], "findingId")
    require({r["stableId"] for r in provenance["findings"]} == dispositions.keys(), "Finding coverage mismatch")
    for row in provenance["findings"]:
        key = row["stableId"]
        original = dispositions[key]
        require(set(original["recordIds"]) == set(row["coveredRecordIds"]), "Finding-to-record mismatch")
        finding[key] = entity("finding", key, row["overlayReleaseId"], select(original, "disposition"))
    for row in uncertainty["holds"]:
        require(row["adoptionAllowed"] is False, "Held adoption ineligible")
        key = row["stableId"]
        hold[key] = entity("hold", key, version, select(row, "field", "disposition", "originalValueSha256"))
        link("hold_finding", key, hold[key], finding[row["findingId"]])
    for row in uncertainty["issues"]:
        key = row["stableId"]
        issue[key] = entity("issue", key, version, select(row, "kind") | {"epistemicState": "UNRESOLVED"})
        for target in row["findingIds"]:
            link("issue_finding", f"{key}:{target}", issue[key], finding[target])
    contained = set()
    for key, row in records.items():
        entry = accepted[key]
        original = raw[key]
        require(all(entry[k] is False for k in ("assertedInOwl", "isExecutable", "publicationAllowed",
                                                "approvedRetrievalAllowed", "assessmentAllowed")) and
                all(original[k] is False for k in ("isExecutable", "publicationAllowed",
                                                   "approvedRetrievalAllowed", "assessmentAllowed")),
                "Unexpected execution or publication")
        require(entry["dataBoundary"] == "PUBLIC_KNOWLEDGE_DRAFT" and entry.get("tenantBinding") is None
                and entry["candidateClass"] not in {"BuyerConditionRecord", "TenantBoundRecord",
                                                     "ApplicabilityDecision", "ConfidentialEvidenceRecord"}
                and entry["workflowStatus"] == original["workflowStatus"] == "DRAFT"
                and entry["regulatoryApprovalStatus"] == original["regulatoryApprovalStatus"] == "NOT_APPROVED"
                and entry["reviewStatus"] == original["reviewStatus"] == "PENDING_INDEPENDENT_REVIEW",
                "Ineligible draft status or boundary")
        require((row["candidateClass"], row["disposition"], row["recordType"], row["version"]) ==
                (entry["candidateClass"], entry["representation"], original["recordType"], version),
                "Record type, disposition or version mismatch")
        require(row["fieldStates"] == {k: x["state"] for k, x in entry["epistemicFields"].items()},
                "Epistemic state mismatch")
        record[key] = entity("record", key, version, select(row, "candidateClass", "disposition", "recordType",
                             "fieldStates") | select(entry, "authorityCategory", "normativeForce", "reviewStatus",
                                                     "verificationStatus", "jurisdiction") |
                             {"evidence": {k: select(x, "class", "state") for k, x in row["evidence"].items()}})
        require([(r["sourceId"], r["passageId"]) for r in row["sourceLinks"]] ==
                [(r["sourceId"], r["passageId"]) for r in original["sourceReferences"]], "Citation mismatch")
        for citation in row["sourceLinks"]:
            cap = capture[citation["sourceId"]]
            require(cap[1] == citation["version"], "Source version mismatch")
            passage_key = f'{citation["sourceId"]}:{citation["passageId"]}'
            passage = entity("passage", passage_key, cap[1], select(citation, "passageId"))
            if passage not in contained:
                link("contains", passage_key, cap, passage)
                contained.add(passage)
            link("cites", citation["sourceLinkId"], record[key], passage)
        for kind, key_field, targets in (("finding", "findings", finding), ("hold", "held", hold),
                                         ("issue", "issues", issue)):
            for target in row[key_field]:
                link(kind, f"{key}:{target}", record[key], targets[target])
        require(row["isoReferences"] == [x["stableId"] for x in entry["isoReferenceAttachments"]], "ISO list mismatch")
        for item in entry["isoReferenceAttachments"]:
            ref = item["originalReference"]
            require(ref["referenceOnly"] is True and ref["standardTextIncluded"] is False
                    and item["approvalState"] == "NOT_APPROVED", "Unpermitted ISO material")
            pointer = entity("iso", item["stableId"], item["versionId"],
                             select(ref, "edition", "clause") | {"referenceOnly": True})
            link("iso", item["stableId"], record[key], pointer)
            link("iso_source", item["stableId"], pointer, capture[ref["sourceId"]])
    edges = unique(mapping["edges"], "id")
    originals = {(r["id"], e["type"], e["targetId"]) for r in raw.values() for e in r["relationships"]}
    require({(e["subject"], e["predicate"], e["object"]) for e in edges.values()} == originals, "Undirected or altered edge")
    for key, edge in edges.items():
        require(edge["endpointVersions"] == [version, version] and
                edge["status"] == "PRESERVED_REGISTER_EDGE_PENDING_INDEPENDENT_REVIEW", "Invalid edge scope")
        relationship = entity("relationship", key, version, select(edge, "predicate", "status"))
        link("edge_subject", key, relationship, record[edge["subject"]])
        link("edge_object", key, relationship, record[edge["object"]])
    counts = Counter(key[0] for key in entities)
    require(all(counts[k] == v for k, v in EXPECTED.items()) and
            sum(k[0] == "cites" for k in links) == 91 and
            Counter(records[k]["disposition"] for k in records) ==
            {"QUARANTINED_DRAFT_MAPPING": 53, "REFERENCE_ONLY": 20}, "Unexpected expected coverage")
    return {"revision": "3a.2", "inputManifest": PIN,
            "entities": [entities[k] for k in sorted(entities)], "links": [links[k] for k in sorted(links)]}


def docker(*args, data=None, succeeds=True):
    result = subprocess.run(["docker", *args], input=data, capture_output=True, timeout=120)
    require((result.returncode == 0) is succeeds, f"Unexpected Docker result for {args[0]}")
    return (result.stdout if succeeds else result.stderr).decode("utf-8").strip()


def isolated():
    obj = json.loads(docker("inspect", CONTAINER))[0]
    require(obj["Config"]["Labels"].get("org.exportready.scope") == "isolated-draft-3b"
            and obj["HostConfig"]["NetworkMode"] == "none"
            and not obj["HostConfig"]["PortBindings"]
            and not obj["HostConfig"]["Binds"]
            and obj["State"]["Running"], "Unexpected database container boundary")
    retained = json.loads(docker("inspect", RETAINED))[0]
    require(obj["Id"] != retained["Id"] and not
            ({m["Source"] for m in obj["Mounts"]} & {m["Source"] for m in retained["Mounts"]}),
            "Database volumes overlap")


def sql(role, statement, succeeds=True):
    user = {"postgres": "postgres", "draft_importer": "nobody", "draft_auditor": "daemon"}[role]
    return docker("exec", "-i", "--user", user, CONTAINER, "psql", "-XqAt", "-v", "ON_ERROR_STOP=1",
                  "-v", "VERBOSITY=sqlstate", "-U", role, "-d", DB, data=statement.encode(), succeeds=succeeds)


def snapshot():
    # Use the retained container's own environment without printing its configuration.
    header = 'psql -XqAt -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
    cmd = header + """ <<'SQL'
select json_build_object(
 'tables',(select count(*) from pg_tables where schemaname='kb'),
 'triggers',(select count(*) from pg_trigger t join pg_class c on c.oid=t.tgrelid
             join pg_namespace n on n.oid=c.relnamespace where n.nspname='kb' and not t.tgisinternal),
 'readerCanSelect',has_table_privilege('exportready_kb_reader','kb.sources','SELECT'),
 'readerCanInsert',has_table_privilege('exportready_kb_reader','kb.sources','INSERT'),
 'migration',(select sha256 from kb_meta.migrations where name='001_kb_foundation.sql'),
 'readerPrivileged',(select rolsuper or rolcreatedb or rolcreaterole or rolbypassrls
                     from pg_roles where rolname='exportready_kb_reader'),
 'syntheticGuardCount',(select count(*) from pg_constraint c join pg_namespace n on n.oid=c.connamespace
                        where n.nspname='kb' and c.contype='c'
                          and pg_get_constraintdef(c.oid) like '%is_synthetic%'));
SQL
"""
    result = json.loads(docker("exec", "-i", RETAINED, "sh", "-es", data=cmd.encode()))
    require(result["tables"] == 12 and result["triggers"] == 24 and result["readerCanSelect"]
            and not result["readerCanInsert"] and not result["readerPrivileged"] and result["syntheticGuardCount"] > 0,
            "Retained database safeguards differ")
    migration = (HERE.parents[1] / "backend/migrations/001_kb_foundation.sql").read_bytes()
    require(result["migration"] in {digest(migration), digest(migration.replace(b"\r\n", b"\n"))},
            "Retained migration checksum differs")
    dump = docker("exec", "-i", RETAINED, "sh", "-es", data=(
        'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --schema=kb --schema=kb_meta\n').encode())
    result["logicalDumpSha256"] = digest("\n".join(
        line for line in dump.splitlines() if not line.startswith(("\\restrict ", "\\unrestrict "))).encode())
    return result


def payload_sql(value, predecessor=None):
    require(predecessor is None or re.fullmatch(r"[0-9a-f]{64}", predecessor), "Invalid predecessor")
    previous = "NULL" if predecessor is None else f"'{predecessor}'"
    return f"SELECT draft_quarantine.import_bundle(convert_from(decode('{value.hex()}','hex'),'UTF8'),{previous});"


def migration_text(raw, expected=None):
    normalized = raw.replace(b"\r\n", b"\n")
    require(b"\r" not in normalized and normalized.endswith(b"COMMIT;\n"), "Invalid migration file boundary")
    if expected is not None:
        require(expected in (digest(raw), digest(normalized), digest(normalized.replace(b"\n", b"\r\n"))),
                "Isolated migration checksum differs")
    return normalized.decode("utf-8").removesuffix("COMMIT;\n"), digest(normalized)


def configure(value=None):
    image = docker("inspect", "--format", "{{.Image}}", RETAINED)
    require(re.fullmatch(r"sha256:[a-f0-9]{64}", image), "Missing retained image identity")
    # Trust applies solely to the private Unix socket in this no-network local test container.
    containers = docker("ps", "-a", "--format", "{{.Names}}").splitlines()
    if CONTAINER not in containers:
        docker("run", "-d", "--pull=never", "--network", "none", "--name", CONTAINER,
               "--label", "org.exportready.scope=isolated-draft-3b", "-e", f"POSTGRES_DB={DB}",
               "-e", "POSTGRES_HOST_AUTH_METHOD=trust", image, "-c", "listen_addresses=")
    isolated()
    for _ in range(40):
        result = subprocess.run(["docker", "exec", CONTAINER, "pg_isready", "-q", "-U", "postgres", "-d", DB],
                                capture_output=True, timeout=10)
        # Initialization starts a temporary server. Wait for PID 1 to be the final postgres process.
        if result.returncode == 0 and "postgres" == docker("exec", CONTAINER, "cat", "/proc/1/comm"):
            break
        time.sleep(1)
    else:
        raise ValueError("Isolated PostgreSQL did not become ready")
    applied = {}
    if sql("postgres", "SELECT to_regnamespace('draft_quarantine');"):
        applied = dict(line.split("|") for line in sql("draft_auditor",
                       "SELECT name,checksum FROM draft_quarantine.migration;").splitlines())
    for path in sorted(HERE.glob("[0-9][0-9][0-9]_*.sql")):
        migration, sha = migration_text(path.read_bytes(), applied.get(path.name))
        if path.name not in applied:
            sql("postgres", migration +
                f"INSERT INTO draft_quarantine.migration VALUES ('{path.name}','{sha}');\nCOMMIT;")
    # Install socket peer authentication for the isolated container only.
    docker("exec", "-i", "--user", "postgres", CONTAINER, "sh", "-es", data=b"""cat > "$PGDATA/pg_ident.conf" <<'EOF'
draft_local nobody draft_importer
draft_local daemon draft_auditor
EOF
cat > "$PGDATA/pg_hba.conf" <<'EOF'
local all postgres peer
local exportready_draft_3b draft_importer,draft_auditor peer map=draft_local
local all all reject
EOF
pg_ctl -D "$PGDATA" reload >/dev/null
""")
    for _ in range(20):
        if subprocess.run(["docker", "exec", "--user", "nobody", CONTAINER, "psql", "-XAt",
                           "-U", "draft_importer", "-d", DB, "-c", "select 1"],
                          capture_output=True, timeout=10).returncode == 0:
            break
        time.sleep(.2)
    else:
        raise ValueError("Isolated role authentication not ready")
    if value is not None:
        admit(value)


def admit(value):
    sql("postgres", f"INSERT INTO draft_quarantine.admission VALUES ('{digest(value)}') ON CONFLICT DO NOTHING;")


def report(value):
    result = {}
    result["counts"] = sql("draft_auditor", "SELECT kind,count(*) FROM draft_quarantine.entity GROUP BY kind ORDER BY kind;")
    result["dispositions"] = sql("draft_auditor", "SELECT metadata->>'disposition',count(*) FROM draft_quarantine.entity WHERE kind='record' GROUP BY 1 ORDER BY 1;")
    result["passages"] = sql("draft_auditor", "SELECT count(*) FROM draft_quarantine.link WHERE kind='cites';")
    result["approvedOrExecutable"] = sql("draft_auditor", "SELECT count(*) FROM draft_quarantine.entity WHERE approved OR executable;")
    result["releaseDigest"] = sql("draft_auditor", "SELECT digest FROM draft_quarantine.release;")
    result["linkCounts"] = sql("draft_auditor", "SELECT kind,count(*) FROM draft_quarantine.link GROUP BY kind ORDER BY kind;")
    result["applicationRoleAbsent"] = sql("draft_auditor", "SELECT NOT EXISTS (SELECT FROM pg_roles WHERE rolname='exportready_kb_reader');") == "t"
    def counts(lines):
        return {key: int(value) for key, value in (line.split("|") for line in lines.splitlines())}
    expected = json.loads(value)
    require(result["releaseDigest"] == digest(value) and result["passages"] == "91" and
            result["approvedOrExecutable"] == "0" and
            result["dispositions"] == "QUARANTINED_DRAFT_MAPPING|53\nREFERENCE_ONLY|20" and
            result["applicationRoleAbsent"] and
            all(counts(result[field]) == Counter(x["kind"] for x in expected[key])
                for field, key in (("counts", "entities"), ("linkCounts", "links"))), "Database count mismatch")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("mode", choices=("validate", "dry-run", "import", "isolated-gate"))
    args = parser.parse_args()
    bundle = metadata(args.input.resolve())
    value = canonical(bundle)
    output = {"status": "VALIDATED", "mode": args.mode, "manifestSha256": PIN,
              "bundleSha256": digest(value), "entities": dict(Counter(x["kind"] for x in bundle["entities"])),
              "links": dict(Counter(x["kind"] for x in bundle["links"]))}
    if args.mode == "isolated-gate":
        before = snapshot()
        configure(value)
    if args.mode in {"import", "isolated-gate"}:
        isolated()
        output["status"] = sql("draft_importer", payload_sql(value))
        output["database"] = report(value)
    if args.mode == "isolated-gate":
        output["confirmedReplay"] = sql("draft_importer", payload_sql(value))
        after = snapshot()
        require(before == after, "Retained database changed")
        output["retained"] = {"before": before, "after": after, "unchanged": True}
        output["status"] = "PASS_ISOLATED_DRAFT_METADATA"
        output["migrations"] = sql("draft_auditor", "SELECT name,checksum FROM draft_quarantine.migration ORDER BY name;")
    print(json.dumps(output, sort_keys=True, indent=2))


if __name__ == "__main__":
    main()
