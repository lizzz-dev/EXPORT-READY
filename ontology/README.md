# Sprint 2B ontology and semantic gate

The schema uses `urn:exportready:ontology:schema` and version IRI `urn:exportready:ontology:release:2b.2`. `schema.ttl` is the canonical serialization. `schema.owl` is an equivalent RDF/XML serialization for Protégé. Both come from the [catalog](../docs/regulatory-ontology/catalog.json). The schema declares 54 classes, 31 object properties, 47 datatype properties, one passage inverse pair and one evidence-category disjointness axiom. Constraints on counts, state transitions and authorization live outside OWL.

See the [validation status](STATUS.md) for executed results, competency outcomes, evidence paths and remaining review gates.

| Path | Purpose |
| --- | --- |
| [build.py](build.py) | Deterministic standard-library generation of the two schema serializations, domain/range shapes and synthetic assertion fixture |
| [schema.ttl](schema.ttl) and [schema.owl](schema.owl) | Versioned schema with zero imports or individual assertions |
| [shapes-domains.ttl](shapes-domains.ttl) and [shapes.ttl](shapes.ttl) | Asserted-type checking and structural constraints for the synthetic gate |
| [fixtures/synthetic.json](fixtures/synthetic.json) and [fixtures/synthetic.ttl](fixtures/synthetic.ttl) | Fictional source, versioned knowledge, evidence, observation, issues and translation/review inputs |
| [fixtures/negative.json](fixtures/negative.json) | Reproducible invalid data modifications with expected rejection focus |
| [fixtures/expected-cq.json](fixtures/expected-cq.json) and [queries](queries) | Expected results, 16 executable competency queries, inference and prohibited-inference probes |
| [validate.py](validate.py) | Runs the installed semantic tools and saves commands, outputs and integrity evidence outside the repository |

The catalog's PROV-O mappings are projection guidance. The schema declares its SKOS definition annotation property locally and imports no external ontologies. It uses OWL domain and range semantics and a single structural inverse. The generated SHACL shapes check explicit RDF types through the subclass graph before reasoning. The synthetic review fixture links its review to the exact translation version/digest and links its translation to the exact English master stable ID/version/digest. The author ID is distinct from the synthetic language reviewer ID.

## Run the local gate

Use the installed D1 wrappers and Python standard library. To activate the toolchain in a scoped Windows PowerShell session, run the first line from a shell and the remaining commands in the opened session. The execution policy affects that process only.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -NoExit -Command ". 'D:/DevData/semantic-tooling/bin/env.ps1'"
Set-Location D:/fyp/Export-Ready
python -B ontology/build.py --check
python -B ontology/validate.py D:/fyp/exportready-ontology-sprint-2b-2b.2-replay D:/fyp/exportready-ontology-sprint-2a/release-2a.2
```

Use `python -B ontology/build.py` to regenerate the tracked files after a reviewed catalog or synthetic input change. The validation output must be a new sibling directory of the repository. The runner calls the existing scoped wrappers directly and passes relative data and shape paths to Jena SHACL. HermiT provides an OWL consistency, coherence and inference cross-check. ROBOT's OWL API profile report is the separate OWL 2 RL check.

## Open the ontology in Protégé 5.6.9

```powershell
Set-Location D:/fyp/Export-Ready
& D:/DevData/semantic-tooling/bin/protege.cmd D:/fyp/Export-Ready/ontology/schema.owl
```

In **Active Ontology**, check the ontology IRI, `2b.2` version IRI and empty imports list. In **Entities**, expand `TranslatableVersion` and `EvidenceExpectation`, then inspect the passage inverse pair in **Object properties**. Open the external `synthetic-with-schema.ttl` from a completed validation run as a separate local document. Start HermiT from **Reasoner** to inspect inferred types. For offline review, disconnect networking or use an OS-level network restriction. Protégé plugins can check for updates independently of ontology imports. The CLI gate uses local paths, an empty import closure and fixed queries with no federated services.

Validate the asserted data first. Each passage requires one owner through the inverse SHACL path over asserted `containsPassage`. If a `passageInVersion` assertion is present, it must agree with that owner. HermiT can then derive the inverse for inspection. Reasoned output is a separate test artifact and creates no eligible publication or retrieval data.

## Graph and approval boundary

The schema ships as its own artifact. The local adapter accepts only the bundled synthetic assertion partition with recognized types, matching provenance, no tenant binding and admitted reference targets. Quarantined research remains in the immutable external Sprint 2A mapping bundle. The approved view contains no assertions and the adapter has no admission route for it. The named-graph isolation tests add synthetic quarantine and private canaries to an adversarial fixture, then verify approved and default scopes remain empty. An unrestricted graph scan is used only as a test control. Application-level authorization, canonical tenant classification, publication, legal criteria and knowledge release approval remain separate gates.
