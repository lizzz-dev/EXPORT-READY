"""Run the Sprint 2B synthetic semantic gate and write evidence outside Git."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

from build import (BASE, CATALOG, GRAPH, OWL, RDF, RDFS, ROOT, TERM, admit_synthetic, iri, literal,
                   outputs, read, schema, synth_id, synthetic_rows, turtle)


TOOLS = Path("D:/DevData/semantic-tooling/bin")


def need(condition, message):
    if not condition:
        raise ValueError(message)


def write(path, content):
    path.write_text(content, encoding="utf-8", newline="\n")


def digest_file(path):
    return sha256(path.read_bytes()).hexdigest()


def run(evidence, label, tool, *args, fails=False):
    command = [str(TOOLS / (tool + ".cmd")), *map(str, args)]
    need(all(re.fullmatch(r"[-a-zA-Z0-9 _./:=\\]+", value) for value in command), "Unsafe wrapper argument")
    result = subprocess.run(command, cwd=evidence, capture_output=True, encoding="utf-8",
                            errors="replace", timeout=120)
    write(evidence / f"{label}.json", json.dumps({
        "command": command, "cwd": str(evidence), "exit": result.returncode,
        "stdout": result.stdout, "stderr": result.stderr,
    }, ensure_ascii=False, indent=2) + "\n")
    need((result.returncode != 0) == fails, f"Unexpected wrapper result: {label}")
    return result.stdout + "\n" + result.stderr


def query(evidence, label, data, file):
    result = json.loads(run(evidence, label, "sparql", f"--data={data}", f"--query={file.as_posix()}",
                            "--results=JSON").strip())
    if "boolean" in result:
        return result["boolean"]
    keys = result["head"]["vars"]
    return [[row.get(key, {}).get("value") for key in keys] for row in result["results"]["bindings"]]


def negative_graph(triples, fixture):
    subject = synth_id(fixture["subject"])
    key = fixture["predicate"]
    predicate = RDF + "type" if key == "@type" else TERM + key
    result = [triple for triple in triples if fixture.get("append") or triple[:2] != (subject, predicate)]
    for value in fixture["values"]:
        obj = (iri(synth_id(value[1:])) if value.startswith("@") else
               iri(TERM + value[1:]) if value.startswith("#") else
               literal(value, "http://www.w3.org/2001/XMLSchema#" + fixture.get("datatype", "string")))
        result.append((subject, predicate, obj))
    return result


def must_reject(catalog, rows, reason, partition="synthetic"):
    try:
        admit_synthetic(catalog, rows, partition)
    except ValueError as exc:
        need(str(exc).startswith(reason), f"Unexpected partition error: {exc}")
        return str(exc)
    raise ValueError(f"Adapter accepted a rejected case: {reason}")


def adapter_checks(catalog, records):
    outcomes = {}
    for kind in ("BuyerConditionRecord", "ApplicabilityDecision", "ConfidentialEvidenceRecord"):
        rows = deepcopy(records)
        rows.append({"id": "private-canary", "class": kind, "origin": "synthetic", "boundary": "SYNTHETIC_TEST"})
        outcomes[kind] = must_reject(catalog, rows, "Tenant-bound node")
    for scope in ("quarantine", "approved", "schema"):
        outcomes[scope] = must_reject(catalog, records, "Only the synthetic projection", scope)
    for field, value, reason in (
        ("origin", "quarantine", "Foreign partition"),
        ("origin", "tenant", "Foreign partition"),
        ("boundary", "PUBLIC_KNOWLEDGE_APPROVED", "Foreign partition"),
        ("tenantBinding", "SYNTHETIC-tenant", "Tenant-bound node"),
    ):
        rows = deepcopy(records)
        rows[0][field] = value
        outcomes[f"{field}={value}"] = must_reject(catalog, rows, reason)
    for predicate, endpoint, reason in (
        ("citesPassage", "passage", "Invalid object domain"),
        ("hasSourceLink", "document", "Unresolved or incompatible endpoint"),
        ("hasSourceLink", "excluded-canary", "Unresolved or incompatible endpoint"),
        ("hasTranslation", "passage", "Unresolved or incompatible endpoint"),
    ):
        rows = deepcopy(records)
        rows[0]["links"][predicate] = [endpoint]
        outcomes[f"{predicate}/{endpoint}"] = must_reject(catalog, rows, reason)
    return outcomes


def accepted_traceability(path):
    receipt = read(path / "validation.json")
    need(receipt["mappingVersion"] == "2a.2" and receipt["assertionEligibilityFromThisRelease"] is False,
         "Unexpected research release or eligibility")
    for name, value in receipt["outputHashes"].items():
        need(Path(name).name == name and digest_file(path / name) == value, f"Accepted output mismatch: {name}")
    return {
        "manifestSha256": digest_file(path / "validation.json"),
        "verifiedOutputHashes": receipt["outputHashes"],
        "assertionEligibilityFromThisRelease": False,
        "counts": {k: receipt[k] for k in (
            "records", "originalRecordPassageReferences", "findings", "sources", "heldFields", "openQuestions",
            "overlapPairs", "isoReferenceAttachments", "isoReferenceBearingRecords",
            "proposedCitationAdditions", "auditTopics", "firmListingCategories")},
    }


def validate(evidence, research):
    need(evidence.parent == ROOT.parent.parent and evidence.name.startswith("exportready-ontology-sprint-2b-"),
         "Evidence directory must be a new versioned workspace sibling outside Git")
    evidence.mkdir()
    traceability = accepted_traceability(research)
    catalog = read(CATALOG)
    generated = outputs(catalog)
    for name, content in generated.items():
        need((ROOT / name).read_text(encoding="utf-8") == content, f"Stale generated file: {name}")
    records = synthetic_rows()
    assertions = admit_synthetic(catalog, records)
    adapter = adapter_checks(catalog, records)
    tbox = schema(catalog)
    need(all(predicate != OWL + "imports" for _, predicate, _ in tbox + assertions), "Unexpected import")
    need(all(not subject.startswith(BASE + "version:") for subject, _, _ in tbox), "Assertion in schema")
    write(evidence / "synthetic-with-schema.ttl", turtle(tbox + assertions))
    write(evidence / "synthetic.trig", f"<{GRAPH}synthetic> {{\n" + turtle(assertions) + "}\n")
    write(evidence / "shapes-all.ttl", generated["shapes-domains.ttl"] + (ROOT / "shapes.ttl").read_text(encoding="utf-8"))

    tools = {
        "java": run(evidence, "tool-java", "java", "-version").strip(),
        "robot": run(evidence, "tool-robot", "robot", "--version").strip(),
        "jena": run(evidence, "tool-jena", "jena_version").strip(),
    }
    run(evidence, "rdf-syntax", "riot", "--validate", ROOT / "schema.ttl", ROOT / "schema.owl",
        "synthetic-with-schema.ttl", "synthetic.trig", "shapes-all.ttl")
    for name in ("schema.ttl", "schema.owl"):
        run(evidence, "profile-" + name, "robot", "validate-profile", "--profile", "RL", "--input", ROOT / name)
    run(evidence, "profile-synthetic", "robot", "validate-profile", "--profile", "RL", "--input",
        "synthetic-with-schema.ttl")
    canonical = []
    for name in ("schema.ttl", "schema.owl"):
        run(evidence, "serialize-" + name, "riot", "--output=NTRIPLES", ROOT / name)
        canonical.append(sorted(read(evidence / f"serialize-{name}.json")["stdout"].splitlines()))
    need(canonical[0] == canonical[1], "Schema Turtle/RDF/XML graph mismatch")
    run(evidence, "hermit-schema", "robot", "reason", "--reasoner", "hermit", "--equivalent-classes-allowed",
        "none", "--input", ROOT / "schema.owl", "--output", "reasoned-schema.ttl")
    run(evidence, "hermit-synthetic", "robot", "reason", "--reasoner", "hermit", "--equivalent-classes-allowed",
        "none", "--axiom-generators", "SubClass ClassAssertion PropertyAssertion", "--include-indirect", "true",
        "--input", "synthetic-with-schema.ttl", "--output", "reasoned-synthetic.ttl")
    sentinel = BASE + "probe:Unsatisfiable"
    impossible = [(sentinel, RDF + "type", iri(OWL + "Class")),
                  (sentinel, RDFS + "subClassOf", iri(OWL + "Nothing"))]
    write(evidence / "inconsistent.ttl", turtle(tbox + impossible + [
        (BASE + "probe:impossible-individual", RDF + "type", iri(sentinel)),
    ]))
    need("inconsisten" in run(evidence, "hermit-inconsistent", "robot", "reason", "--reasoner", "hermit",
                              "--input", "inconsistent.ttl", "--output", "rejected-inconsistent.ttl",
                              fails=True).lower(), "Wrong inconsistency diagnostic")
    write(evidence / "unsatisfiable.ttl", turtle(tbox + impossible))
    need("unsatisfiable" in run(evidence, "hermit-unsatisfiable", "robot", "reason", "--reasoner", "hermit",
                                "--input", "unsatisfiable.ttl", "--output", "rejected-unsatisfiable.ttl",
                                fails=True).lower(), "Wrong unsatisfiability diagnostic")
    write(evidence / "disjoint-evidence.ttl", turtle(tbox + assertions + [
        (synth_id("guidance"), RDF + "type", iri(TERM + "LegalEvidenceExpectation")),
    ]))
    need("inconsisten" in run(evidence, "hermit-disjoint-evidence", "robot", "reason", "--reasoner", "hermit",
                             "--input", "disjoint-evidence.ttl", "--output", "rejected-disjoint.ttl",
                             fails=True).lower(), "Evidence disjointness did not reject the combined type")
    for name, expected in (("synthetic-with-schema.ttl", False), ("reasoned-synthetic.ttl", True)):
        need(query(evidence, "inference-" + name, name, ROOT / "queries/inferred.rq") is expected,
             "Structural inference result differs")

    def shacl(label, data, expected):
        result = run(evidence, "shacl-" + label, "shacl", "validate", "--shapes", "shapes-all.ttl",
                     "--data", data, fails=not expected)
        matches = re.findall(r"sh:conforms\s+(true|false)", result)
        need(matches == [str(expected).lower()], f"Unexpected SHACL report: {label}")
        return {"conforms": expected, "focusNodesReported": len(re.findall(r"sh:focusNode\b", result))}

    def negative(fixture):
        name = fixture["id"]
        filename = f"negative-{name}.ttl"
        write(evidence / filename, turtle(negative_graph(tbox + assertions, fixture)))
        result = shacl(name, filename, False)
        focus = fixture.get("focus", fixture["subject"])
        need(re.search(rf"sh:focusNode\s+<{re.escape(synth_id(focus))}>",
                       read(evidence / f"shacl-{name}.json")["stdout"]),
             f"Negative fixture did not flag the expected node: {name}")
        return name, result

    def competency(item):
        id, expected = item
        actual = query(evidence, id, "synthetic.trig", ROOT / f"queries/{id}.rq")
        need(actual == expected, f"{id}: expected {expected!r}, got {actual!r}")
        return id, {"expected": expected, "actual": actual,
                    "scope": "approved (empty)" if id == "CQ-012" else "synthetic assertions"}

    positive = shacl("positive", "synthetic-with-schema.ttl", True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        structural = dict(pool.map(negative, read(ROOT / "fixtures/negative.json")))
        questions = dict(pool.map(competency, read(ROOT / "fixtures/expected-cq.json").items()))

    probes = inference_and_isolation(evidence)
    need(traceability == accepted_traceability(research), "Accepted release changed during validation")
    summary = {
        "status": "PASS_SYNTHETIC_ONLY", "tools": tools, "acceptedExternalTraceability": traceability,
        "schema": {"classes": len(catalog["classes"]), "objectProperties": len(catalog["objectProperties"]),
                   "datatypeProperties": len(catalog["datatypeProperties"]), "triples": len(canonical[0]),
                   "imports": 0, "formatsEquivalent": True, "namedClassesUnsatisfiable": 0,
                   "inconsistencyCanaryRejected": True, "unsatisfiableClassCanaryRejected": True},
        "synthetic": {"nodes": len(records), "assertedTriples": len(assertions), "inferredInverseAndSuperclass": True},
        "shacl": {"positive": positive, "negative": structural},
        "competency": questions, "partitionAdapterRejections": adapter, "prohibitedAndIsolation": probes,
        "hardeningChecks": hardening_controls(evidence, questions),
        "repositoryInputHashes": {p.relative_to(ROOT.parent).as_posix(): digest_file(p)
                                  for p in sorted([CATALOG, *ROOT.rglob("*.py"), *ROOT.rglob("*.json"),
                                                   *ROOT.rglob("*.rq"), *ROOT.rglob("*.ttl"), ROOT / "schema.owl"])},
        "evidenceHashes": {p.name: digest_file(p) for p in sorted(evidence.iterdir()) if p.is_file()},
    }
    write(evidence / "validation.json", json.dumps(summary, ensure_ascii=False, indent=2) + "\n")


def inference_and_isolation(evidence):
    prohibited = ROOT / "queries/prohibited.rq"
    for dataset in ("synthetic-with-schema.ttl", "reasoned-synthetic.ttl"):
        need(query(evidence, "prohibited-" + dataset, dataset, prohibited) == [], "Prohibited assertion observed")
    attack = (evidence / "reasoned-synthetic.ttl").read_text(encoding="utf-8") + """
@prefix er: <urn:exportready:ontology:term:> .
@prefix t: <urn:exportready:ontology:probe:> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
t:decision a er:ApplicabilityDecision, er:TenantBoundRecord .
t:evidence a er:LegalEvidenceExpectation, er:GuidanceEvidenceExpectation .
t:listing a er:FirmListingObservation ; er:approvalState "APPROVED" .
t:alias owl:sameAs t:other .
t:issue a er:OpenIssue ; er:epistemicState "NOT_APPLICABLE" .
t:date er:dateDimension "REGULATORY_EFFECTIVENESS" ; er:dateLexicalValue "2000-01-01" .
t:rev er:edgeSubject t:b ; er:edgeObject t:a .
t:original er:edgeSubject t:a ; er:edgeObject t:b .
<urn:exportready:ontology:graph:approved> { t:leak a er:ContextRecord . }
"""
    write(evidence / "prohibited-canaries.trig", attack)
    found = query(evidence, "prohibited-canaries", "prohibited-canaries.trig", prohibited)
    need(found == [[f"PI-{i:03}"] for i in range(1, 11)], "Prohibited query did not detect all canaries")
    decoys = "".join(
        f"<{GRAPH}{scope}> {{ <{BASE}probe:canary> <{TERM}stableId> \"SYNTHETIC-{scope}\" . }}\n"
        for scope in ("quarantine", "private"))
    write(evidence / "isolation.trig", (evidence / "synthetic.trig").read_text(encoding="utf-8") + decoys)
    need(query(evidence, "isolation-approved", "isolation.trig", ROOT / "queries/CQ-012.rq") is False,
         "Approved graph leaked")
    write(evidence / "default-graph.rq", "ASK { ?s ?p ?o }\n")
    need(query(evidence, "isolation-default", "isolation.trig", evidence / "default-graph.rq") is False,
         "Named graph leaked through default graph")
    write(evidence / "canary-visible.rq", f"SELECT ?id WHERE {{ GRAPH ?g {{ <{BASE}probe:canary> <{TERM}stableId> ?id }} }} ORDER BY ?id\n")
    need(query(evidence, "isolation-canary-control", "isolation.trig", evidence / "canary-visible.rq") ==
         [["SYNTHETIC-private"], ["SYNTHETIC-quarantine"]], "Isolation canaries are missing")
    return {key[0]: {"asserted": False, "reasoned": False, "syntheticCanaryDetected": True} for key in found}


def hardening_controls(evidence, questions):
    reasoned = (evidence / "reasoned-synthetic.ttl").read_text(encoding="utf-8")
    prefix = f"@prefix er: <{TERM}> .\n@prefix t: <{BASE}probe:> .\n"
    controls = {
        "PI-008-reverse": ("PI-008", """
t:e1 er:edgeSubject t:a ; er:edgeObject t:b .
t:e2 er:edgeSubject t:b ; er:edgeObject t:a ."""),
        "PI-008-transitive": ("PI-008", """
t:e1 er:edgeSubject t:a ; er:edgeObject t:b .
t:e2 er:edgeSubject t:b ; er:edgeObject t:c .
t:e3 er:edgeSubject t:a ; er:edgeObject t:c ."""),
        "PI-009-classification": ("PI-009", 't:x a er:CandidateClassification ; er:approvalState "APPROVED" .'),
        "PI-009-record": ("PI-009", 't:x a er:GuidanceRecord ; er:approvalState "APPROVED" .'),
        "PI-010-buyer": ("PI-010", "t:x a er:BuyerConditionRecord ."),
        "PI-010-decision": ("PI-010", "t:x a er:ApplicabilityDecision ."),
        "PI-010-evidence": ("PI-010", "t:x a er:ConfidentialEvidenceRecord ."),
    }
    results = {}
    for label, (expected, fragment) in controls.items():
        name = label + ".ttl"
        write(evidence / name, reasoned + prefix + fragment + "\n")
        actual = query(evidence, label, name, ROOT / "queries/prohibited.rq")
        expected_rows = [["PI-002"], [expected]] if label == "PI-010-decision" else [[expected]]
        need(actual == expected_rows, f"Unexpected independent control result: {label}: {actual}")
        results[label] = actual
    run(evidence, "reasoned-ntriples", "riot", "--output=NTRIPLES", "reasoned-synthetic.ttl")
    triples = read(evidence / "reasoned-ntriples.json")["stdout"]
    write(evidence / "reasoned.trig", f"<{GRAPH}synthetic> {{\n" + triples + "\n}\n")
    actual = query(evidence, "CQ-014-reasoned", "reasoned.trig", ROOT / "queries/CQ-014.rq")
    need(actual is False, "Reasoned CQ-014 failed")
    results["CQ-014-reasoned"] = actual
    current = (evidence / "synthetic.trig").read_text(encoding="utf-8")
    proposal = prefix + f"""
<{GRAPH}quarantine> {{
 <{synth_id('guide')}> er:hasSourceLink t:proposal .
 t:proposal er:citesPassage t:new-passage .
 t:new-passage er:locator "SYNTHETIC proposed section" .
 t:capture er:containsPassage t:new-passage ; er:versionId "v2" ;
           er:versionOfDocument <{synth_id('document')}> .
 <{synth_id('document')}> er:stableId "SYNTHETIC-document" .
}}
"""
    write(evidence / "citation-proposal.trig", current + proposal)
    cq = ROOT / "queries/CQ-001.rq"
    actual = query(evidence, "CQ-001-with-proposal", "citation-proposal.trig", cq)
    need(actual == questions["CQ-001"]["actual"], "Proposal leaked into current citation query")
    results["CQ-001-with-proposal"] = actual
    alternative = evidence / "proposal-control.rq"
    write(alternative, cq.read_text(encoding="utf-8").replace("GRAPH g:synthetic", "GRAPH g:quarantine"))
    observed = query(evidence, "CQ-001-proposal-control", "citation-proposal.trig", alternative)
    need(observed == [["SYNTHETIC-document", "v2", "SYNTHETIC proposed section"]], "Missing proposal control")
    results["CQ-001-proposal-control"] = observed
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("evidence", type=Path)
    parser.add_argument("accepted_release", type=Path)
    args = parser.parse_args()
    validate(args.evidence.resolve(), args.accepted_release.resolve())
