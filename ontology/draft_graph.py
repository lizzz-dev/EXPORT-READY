"""Build a pinned, offline semantic metadata projection of the accepted public draft register."""

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import quote, urlparse

from build import BASE, RDF, ROOT, TERM, XSD, ancestry, iri, keyed, literal, turtle
from validate import query, run, write

META = BASE + "draft:"
GRAPH = BASE + "graph:quarantine"
FLAGS = ("assertedInOwl", "assessmentAllowed", "approvedRetrievalAllowed", "isExecutable", "publicationAllowed")
MAPPING = "exportready-ontology-sprint-2a/release-2a.2"
QUALITY_GATE_2A = "exportready-ontology-sprint-2a/quality-gate-2a.2.json"
GATE = "exportready-ontology-sprint-2b-2b.2-final"
REGISTER = "exportready-requirements-sprint-1d/regulatory-requirements.json"
KB_MIGRATION = "Export-Ready/backend/migrations/001_kb_foundation.sql"
TEMPORAL_DIMENSIONS = (
    "GUIDANCE_REVISION",
    "PAGE_PUBLICATION",
    "LIST_ENTRY_PUBLICATION",
    "REGULATORY_EFFECTIVENESS",
    "SOURCE_RETRIEVAL",
)
ALLOWED_PREDICATES = ("EXCEPTION_TO", "RELATED_TO", "EVIDENCE_FOR", "DEPENDS_ON")
HELD_TITLE_FIELDS = frozenset({"title", "english_master_label", "englishMasterLabel", "label"})
PINS = {
    MAPPING + "/validation.json": "baa5cd90837706c9baac367be3077f6c0e450b45c72e175faf4c5ce20eb9276b",
    QUALITY_GATE_2A: "cff4ae8b174f80017760b772b546aae89d2c8f6441a8d980f34096b66eaeed42",
    GATE + "/validation.json": "bea02bdb1bcd22e507864d50eb944aede8eeabe58b6efb42f00461cebe7d930f",
    GATE + "/package-manifest.json": "f64ae6d316471271564e4f203bfe439f317ebc52fa9b966e1a41e5f4264fa216",
}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(raw):
    return sha256(raw).hexdigest()


def indexed(items, key):
    return keyed([row | {"id": row[key]} for row in items])


def checked_record(row, raw, catalog):
    require(all(row[k] is False for k in FLAGS), "Draft authorization flags changed")
    require(all(raw[k] is False for k in FLAGS if k != "assertedInOwl"), "Register authorization flags changed")
    for key in ("workflowStatus", "regulatoryApprovalStatus", "reviewStatus", "recordType",
                "authorityCategory", "normativeForce", "jurisdiction", "supportingFindingIds"):
        require(row[key] == raw[key], f"Register mismatch: {key}")
    require((row["workflowStatus"], row["regulatoryApprovalStatus"], row["reviewStatus"]) ==
            ("DRAFT", "NOT_APPROVED", "PENDING_INDEPENDENT_REVIEW"), "Ineligible review state")
    require(row["dataBoundary"] == "PUBLIC_KNOWLEDGE_DRAFT" and row.get("tenantBinding") is None,
            "Private or unknown record boundary")
    cls = row["candidateClass"]
    require(catalog["sprint1dRecordTypes"][row["recordType"]] == cls, "Record class mismatch")
    lineage = ancestry(keyed(catalog["classes"]), cls)
    require("TenantBoundRecord" not in lineage and "RegulatoryKnowledgeRecord" in lineage, "Private or invalid class")
    expected = "REFERENCE_ONLY" if cls in {"ContextRecord", "EngineeringRecommendation"} else "QUARANTINED_DRAFT_MAPPING"
    require(row["representation"] == expected, "Invalid disposition or reference-only promotion")
    require(row["recordId"] == raw["id"], "Record identity mismatch")
    return expected


def resource(family, *keys):
    require(all(isinstance(k, str) and k and len(k) <= 512 for k in keys), "Invalid identity")
    return BASE + "id:" + family + ":" + ":".join(quote(k, safe="") for k in keys)


def versioned_resource(family, stable_key, version_key):
    require(all(isinstance(k, str) and k and len(k) <= 512 for k in (stable_key, version_key)), "Invalid version identity")
    return BASE + "version:" + family + ":" + quote(stable_key, safe="") + ":" + quote(version_key, safe="")


def capture_iri(source, release):
    sid = source["sourceId"]
    dvid = source["documentVersionId"]
    require(source["registryVersion"] == release and source["versionId"] == release, "Source release mismatch")
    expected_dvid = f"source-version:{sid}:{release}"
    require(dvid == expected_dvid, f"Unexpected documentVersionId format: {dvid}")
    canonical = versioned_resource("source-version", sid, release)
    require(canonical.count(quote(release, safe="")) == 1, "Duplicated release suffix in capture IRI")
    return canonical


def legacy_capture_iri(source, release):
    return resource("capture", source["documentVersionId"], release)


def is_valid_uri(value):
    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def issue_metadata(issues_payload):
    metadata = {}
    for q in issues_payload.get("openQuestions", []):
        reason = q["question"].strip()
        require(bool(reason), f"Missing open-question reason: {q['questionId']}")
        metadata[q["questionId"]] = {"kind": "QUESTION", "state": "UNRESOLVED", "reason": reason}
    for pair in issues_payload.get("preservedUnresolvedPairs", []):
        confirmed = [s.strip() for s in pair.get("confirmedIssues", []) if s and s.strip()]
        reason = "; ".join(confirmed)
        require(bool(reason), f"Missing overlap-pair reason: {pair['pairId']}")
        metadata[pair["pairId"]] = {"kind": "OVERLAP_PAIR", "state": "UNRESOLVED", "reason": reason}
    return metadata


def integrate(mapping, register, sources, findings, holds, relationships, catalog):
    raw = indexed(register["records"], "id")
    records = indexed(mapping["records"], "recordId")
    release = mapping["baseRelease"]
    classes = keyed(catalog["classes"])
    relation_specs = keyed(catalog["recordRelationshipKinds"])
    require(mapping["partition"] == "QUARANTINE" and release == register["releaseId"], "Wrong release or partition")
    require(records.keys() == raw.keys(), "Record inventory mismatch")
    docs = indexed(sources, "sourceId")
    finding_index = indexed(findings, "stableId")
    hold_index = indexed(holds["holds"], "stableId")
    issues = indexed(holds["issueIndex"], "stableId")
    issue_reasons = issue_metadata(holds.get("issues", {}))
    edge_index = keyed(relationships["registerEdges"])
    triples, annotations = set(), set()
    declarations, reports = {}, {}

    def declare_subject(subject, stable_key, cls, version=None):
        existing = declarations.setdefault(subject, cls)
        require(existing == cls, f"Identity collision for {subject}: {existing} vs {cls}")
        triples.add((subject, RDF + "type", iri(TERM + cls)))
        triples.add((subject, TERM + "stableId", literal(stable_key)))
        if version and "VersionedEntity" in ancestry(classes, cls):
            triples.add((subject, TERM + "versionId", literal(version)))
        return subject

    def node(family, key, cls, version=None):
        subject = (versioned_resource(family, key, version)
                   if version and "VersionedEntity" in ancestry(classes, cls) and family not in {"record", "source-link"}
                   else resource(family, key, *([version] if version else [])))
        return declare_subject(subject, key, cls, version)

    def prop(s, p, value, datatype=XSD + "string"):
        triples.add((s, TERM + p, literal(value, datatype)))

    def ref(s, p, o):
        triples.add((s, TERM + p, iri(o)))

    def note(s, p, value):
        annotations.add((s, META + p, literal(value)))

    live = {}
    doc_views = {}
    authorities = {}
    temporals_by_doc = set()
    materialized_sources = set()
    materialized_passages = set()
    materialized_findings = set()
    materialized_holds = set()
    materialized_issues = set()
    materialized_iso_pointers = set()
    wrapper_counts = Counter()

    def ensure_authority(name, role_tag):
        auth_subject = resource("authority", name)
        declare_subject(auth_subject, name, "RegulatoryAuthority")
        authorities.setdefault(name, set()).add(role_tag)
        note(auth_subject, "authorityRole", role_tag)
        return auth_subject

    def ensure_document_and_capture(sid, record_authority):
        source = docs[sid]
        require(source["documentVersionClass"] in {"DocumentVersion", "ImportAlertVersion"}
                and bool(source["permittedUse"]) and source["permittedUse"] != "UNKNOWN",
                f"Unknown source policy: {sid}")
        require(source["verificationStatus"] in {"TEXT_INSPECTED", "TEXT_INSPECTED_CURRENCY_LIMITED"},
                f"Ineligible mapped-record source verification status: {sid}/{source['verificationStatus']}")
        url_obj = source.get("canonicalUrl", {})
        require(url_obj.get("state") == "KNOWN" and is_valid_uri(url_obj.get("value", "")),
                f"Ineligible or missing source URI: {sid}")
        publisher = source.get("publisher", "").strip()
        require(bool(publisher), f"Missing publisher for source {sid}")
        doc = node("document", sid, "RegulatoryDocument")
        prop(doc, "sourceUri", url_obj["value"], XSD + "anyURI")
        role_tag = "PUBLISHER_AND_REGULATORY_AUTHORITY" if publisher == record_authority else "PUBLISHER"
        auth = ensure_authority(publisher, role_tag)
        ref(doc, "issuedBy", auth)

        view_iri = capture_iri(source, release)
        view = declare_subject(view_iri, source["documentVersionId"], source["documentVersionClass"], release)
        prop(view, "permittedUse", source["permittedUse"])
        ref(view, "versionOfDocument", doc)
        note(view, "sourceUse", "METADATA_ONLY")
        note(view, "verificationStatus", source["verificationStatus"])
        doc_views[source["documentVersionId"]] = view
        materialized_sources.add(sid)

        if sid not in temporals_by_doc:
            seen_dims = set()
            for trow in source.get("temporal", []):
                dim = trow["dateDimension"]
                require(dim in TEMPORAL_DIMENSIONS, f"Unsupported dateDimension: {dim}")
                seen_dims.add(dim)
                st = trow["epistemicState"]
                require(st in {"KNOWN", "UNKNOWN", "UNRESOLVED", "NOT_APPLICABLE"}, f"Invalid temporal state: {st}")
                require(bool(trow.get("temporalBasis")), f"Missing temporalBasis: {sid}/{dim}")
                t_node = node("temporal", trow["stableId"], "TemporalValue")
                ref(view, "hasTemporalValue", t_node)
                prop(t_node, "dateDimension", dim)
                prop(t_node, "temporalBasis", trow["temporalBasis"])
                prop(t_node, "epistemicState", st)
                if st == "KNOWN":
                    prec = trow["datePrecision"]
                    val = trow["dateLexicalValue"]
                    require(prec == "day" and date.fromisoformat(val).isoformat() == val,
                            f"Invalid known temporal value: {sid}/{dim}")
                    prop(t_node, "dateLexicalValue", val)
                    prop(t_node, "datePrecision", prec)
                else:
                    require(trow.get("dateLexicalValue") is None and trow.get("datePrecision") is None,
                            f"Fabricated unknown temporal value: {sid}/{dim}")
                    require(bool(trow.get("stateReason")), f"Missing temporal stateReason: {sid}/{dim}")
                    prop(t_node, "stateReason", trow["stateReason"])
            require(seen_dims == set(TEMPORAL_DIMENSIONS), f"Incomplete temporal dimensions for {sid}")
            temporals_by_doc.add(sid)
        return doc, view, source

    for key, row in sorted(records.items()):
        disposition = checked_record(row, raw[key], catalog)
        require(row["recordVersion"] == release, "Record version mismatch")
        resolved = []
        original = raw[key]["sourceReferences"]
        require(row["sourceReferences"] == [x | {"sourceRegistryVersion": release} for x in original]
                and len(row["sourceLinks"]) == len(original) and original, "Original reference mismatch")

        held_ids = {h["stableId"] for h in row["heldFields"]}
        require(held_ids <= hold_index.keys(), "Dangling held field reference")
        require(all(hold_index[h]["adoptionAllowed"] is False and bool(hold_index[h]["reason"]) for h in held_ids),
                "Held value adoption")
        held_field_names = {hold_index[h]["field"] for h in held_ids}

        subject = resource("record", key, release)
        note(subject, "disposition", disposition)
        note(subject, "recordType", row["recordType"])
        note(subject, "workflow", "DRAFT")
        note(subject, "approval", "NOT_APPROVED")
        note(subject, "execution", "DISABLED")
        note(subject, "regulatoryAuthority", row["regulatoryAuthority"])

        if disposition != "REFERENCE_ONLY":
            live[key] = node("record", key, row["candidateClass"], release)
            label = row.get("englishMasterLabel", "")
            require(isinstance(label, str) and bool(label.strip()) and label == raw[key]["title"],
                    f"Ineligible or mismatched englishMasterLabel: {key}")
            require(not (HELD_TITLE_FIELDS & held_field_names), f"Title/label held on {key}")
            prop(subject, "englishMasterLabel", label)

            for p, field in {"workflowState": "workflowStatus", "approvalState": "regulatoryApprovalStatus",
                             "reviewState": "reviewStatus", "authorityCategory": "authorityCategory",
                             "normativeForce": "normativeForce", "verificationState": "verificationStatus"}.items():
                prop(subject, p, row[field])
            for jurisdiction in row["jurisdiction"]:
                prop(subject, "jurisdictionCode", jurisdiction)

        for link, original_ref in zip(row["sourceLinks"], original, strict=True):
            sid, pid = original_ref["sourceId"], original_ref["passageId"]
            source = docs[sid]
            passage = indexed(source["passages"], "passageId")[pid]
            cited = link["citesPassage"]
            require(link["recordId"] == key and link["recordVersion"] == release and
                    all(cited[k] == v for k, v in original_ref.items()) and
                    passage["locator"] == original_ref["section"] and
                    cited["documentVersionId"] == source["documentVersionId"] == passage["documentVersionId"],
                    "Invalid reified provenance")
            require(source["registryVersion"] == release and source["documentVersionClass"] in
                    {"DocumentVersion", "ImportAlertVersion"} and bool(source["permittedUse"]), "Unknown source policy")
            is_mapped = key in live
            resolved.append({"sourceId": sid, "passageId": pid, "version": source["documentVersionId"],
                             "sourceLinkId": link["stableId"],
                             "projection": "ENRICHED_DRAFT_METADATA" if is_mapped else "REFERENCE_ONLY_SIDECAR"})
            if is_mapped:
                _, view, _ = ensure_document_and_capture(sid, row["regulatoryAuthority"])
                loc = node("passage", passage["stableId"], "SourcePassage", release)
                prop(loc, "locator", passage["locator"])
                materialized_passages.add(passage["stableId"])
                pointer = node("source-link", link["stableId"], "SourceLink", link["versionId"])
                ref(subject, "hasSourceLink", pointer)
                ref(pointer, "citesPassage", loc)
                ref(view, "containsPassage", loc)

        dependencies = set(row["explicitQuestionIds"] + row["findingLinkedQuestionIds"] + row["overlapPairIds"])
        require(dependencies <= issues.keys() and set(row["supportingFindingIds"]) <= finding_index.keys(),
                "Dangling provenance")

        if key in live:
            for fid in row["supportingFindingIds"]:
                f_node = node("finding", fid, "ResearchFinding")
                note(f_node, "overlayReleaseId", finding_index[fid]["overlayReleaseId"])
                ref(subject, "derivedFromFinding", f_node)
                materialized_findings.add(fid)

            for iid in sorted(dependencies):
                info = issue_reasons.get(iid) or {
                    "kind": issues[iid]["kind"],
                    "state": "UNRESOLVED",
                    "reason": f"Unresolved sprint issue ({issues[iid]['kind']})",
                }
                i_node = node("issue", iid, "OpenIssue")
                prop(i_node, "epistemicState", info["state"])
                prop(i_node, "stateReason", info["reason"])
                note(i_node, "issueKind", info["kind"])
                ref(subject, "hasOpenIssue", i_node)
                materialized_issues.add(iid)

            for hid in sorted(held_ids):
                hold_row = hold_index[hid]
                h_node = node("held-field", hid, "HeldFieldBoundary")
                prop(h_node, "epistemicState", "UNRESOLVED")
                prop(h_node, "stateReason", hold_row["reason"])
                note(h_node, "heldFinding", hold_row["findingId"])
                note(h_node, "heldField", hold_row["field"])
                note(h_node, "heldDisposition", hold_row["disposition"])
                ref(subject, "hasHeldBoundary", h_node)
                materialized_holds.add(hid)

            # Materialize eligible typed metadata wrappers (prose values strictly omitted).
            ef = row["epistemicFields"]
            pa = ef["productApplicability"]
            pa_node = node("criterion", f"criterion:{key}:productApplicability", "ApplicabilityCriterion")
            prop(pa_node, "epistemicState", pa["state"])
            prop(pa_node, "stateReason", pa["reason"])
            ref(subject, "hasApplicabilityCriterion", pa_node)
            wrapper_counts[("ApplicabilityCriterion", pa["state"])] += 1

            ac = ef["applicabilityConditions"]
            ac_node = node("condition", f"condition:{key}:applicabilityConditions", "Condition")
            prop(ac_node, "epistemicState", ac["state"])
            prop(ac_node, "stateReason", ac["reason"])
            note(ac_node, "conditionKind", "applicabilityConditions")
            ref(subject, "hasCondition", ac_node)
            wrapper_counts[("Condition", ac["state"])] += 1

            ec = ef["enforcementConditions"]
            if ec["state"] != "NOT_APPLICABLE":
                ec_node = node("condition", f"condition:{key}:enforcementConditions", "Condition")
                prop(ec_node, "epistemicState", ec["state"])
                prop(ec_node, "stateReason", ec["reason"])
                note(ec_node, "conditionKind", "enforcementConditions")
                ref(subject, "hasCondition", ec_node)
                wrapper_counts[("Condition", ec["state"])] += 1

            exc = ef["exceptions"]
            exc_node = node("exception", f"exception:{key}:exceptions", "Exception")
            prop(exc_node, "epistemicState", exc["state"])
            prop(exc_node, "stateReason", exc["reason"])
            ref(subject, "hasException", exc_node)
            wrapper_counts[("Exception", exc["state"])] += 1

            ev_map = row["evidenceMappings"]
            le = ev_map["legallyRequiredEvidence"]
            if le["state"] != "NOT_APPLICABLE":
                direct_le_holds = sorted(
                    hid for hid in held_ids
                    if hold_index[hid]["field"] == "legally_required_evidence" and key in hold_index[hid]["recordIds"]
                )
                le_reason = ef["legallyRequiredEvidence"]["reason"]
                if direct_le_holds:
                    le_reason += " Active held-field boundaries preserved (adoptionAllowed=false): " + ", ".join(direct_le_holds)
                le_node = node("evidence", f"evidence:{key}:legallyRequiredEvidence", "LegalEvidenceExpectation")
                prop(le_node, "epistemicState", le["state"])
                prop(le_node, "stateReason", le_reason)
                ref(subject, "hasEvidenceExpectation", le_node)
                wrapper_counts[("LegalEvidenceExpectation", le["state"])] += 1

            ge = ev_map["guidanceRequestedEvidence"]
            if ge["state"] == "KNOWN" or row["candidateClass"] in {"GuidanceRecord", "EnforcementConditionRecord"}:
                ge_reason = (
                    f"Source-cited guidance-requested evidence candidate (topicProposal={str(bool(ge.get('topicProposal'))).lower()}); "
                    "prose description held external pending independent review."
                    if ge["state"] == "KNOWN"
                    else "No guidance-requested evidence expectation identified in the Sprint 2A.2 traceability mapping."
                )
                ge_node = node("evidence", f"evidence:{key}:guidanceRequestedEvidence", "GuidanceEvidenceExpectation")
                prop(ge_node, "epistemicState", ge["state"])
                prop(ge_node, "stateReason", ge_reason)
                ref(subject, "hasEvidenceExpectation", ge_node)
                wrapper_counts[("GuidanceEvidenceExpectation", ge["state"])] += 1

            se = ev_map["suggestedSupportingEvidence"]
            se_reason = (se["qualification"] if se["state"] == "UNRESOLVED" and se.get("qualification")
                         else ef["suggestedSupportingEvidence"]["reason"])
            se_node = node("evidence", f"evidence:{key}:suggestedSupportingEvidence", "SuggestedEvidenceExpectation")
            prop(se_node, "epistemicState", se["state"])
            prop(se_node, "stateReason", se_reason)
            ref(subject, "hasEvidenceExpectation", se_node)
            wrapper_counts[("SuggestedEvidenceExpectation", se["state"])] += 1

        states = {}
        for field, value in row["epistemicFields"].items():
            state = value["state"]
            require(state in {"KNOWN", "UNKNOWN", "UNRESOLVED", "NOT_APPLICABLE"}, "Invalid uncertainty state")
            states[field] = state
            note(subject, "fieldState", f"{field}={state}")
        expectations = {field: {"class": value["candidateClass"], "state": value["state"]}
                        for field, value in row["evidenceMappings"].items()}

        attachments = [x["stableId"] for x in row["isoReferenceAttachments"]]
        for att in row["isoReferenceAttachments"]:
            orig = att["originalReference"]
            require(orig["referenceOnly"] is True and orig["standardTextIncluded"] is False and
                    att["approvalState"] == "NOT_APPROVED" and
                    att["reviewStatus"] == "PENDING_INDEPENDENT_REVIEW" and
                    set(orig) <= {"sourceId", "section", "edition", "clause", "referenceOnly", "standardTextIncluded"},
                    f"ISO ineligible: {key}")
            if key in live:
                require(att["documentVersionId"] in doc_views and bool(att.get("isoSourceSection")),
                        f"Missing ISO supporting DocumentVersion or section on {key}")
                ptr_obj = att["pointer"]
                ptr_node = node("iso-pointer", ptr_obj["stableId"], "ISOClausePointer", ptr_obj["versionId"])
                if ptr_obj.get("isoEdition"):
                    prop(ptr_node, "isoEdition", ptr_obj["isoEdition"])
                if ptr_obj.get("isoClause"):
                    prop(ptr_node, "isoClause", ptr_obj["isoClause"])
                prop(ptr_node, "epistemicState", "UNRESOLVED")
                prop(ptr_node, "stateReason", "Reference-only ISO edition/clause locator; no protected standard text included.")
                materialized_iso_pointers.add(ptr_obj["stableId"])

                att_node = node("iso-attachment", att["stableId"], "ISOReferenceAttachment", att["versionId"])
                prop(att_node, "isoSourceSection", att["isoSourceSection"])
                prop(att_node, "epistemicState", "UNRESOLVED")
                prop(att_node, "stateReason", "Reference-only ISO pointer pending independent review; no standard text included.")
                note(att_node, "isoReferenceOnly", "true")
                note(att_node, "standardTextIncluded", "false")
                ref(att_node, "identifiesISOClause", ptr_node)
                ref(att_node, "referencesDocument", doc_views[att["documentVersionId"]])
                ref(subject, "hasISOReference", att_node)

        for field, expectation in expectations.items():
            note(subject, "evidenceReference", f"{field}={expectation['class']}:{expectation['state']}")

        reports[key] = {"version": release, "recordType": row["recordType"], "candidateClass": row["candidateClass"],
                        "disposition": disposition, "sourceLinks": resolved, "fieldStates": states,
                        "evidence": expectations, "findings": row["supportingFindingIds"], "held": sorted(held_ids),
                        "issues": sorted(dependencies), "isoReferences": attachments,
                        "proposedCitations": row["proposedCitationIds"],
                        "englishMasterLabelMaterialized": key in live,
                        "regulatoryAuthority": row["regulatoryAuthority"]}

    expected_edges = {(r["id"], e["type"], e["targetId"]) for r in raw.values() for e in r["relationships"]}
    require({(e["subject"], e["predicate"], e["object"]) for e in edge_index.values()} == expected_edges,
            "Directed register edges changed")
    edge_pairs = {(e["subject"], e["object"]) for e in edge_index.values()}
    for s_id, o_id in edge_pairs:
        require((o_id, s_id) not in edge_pairs, f"Reciprocal edge pair prohibited by PI-008: {s_id}/{o_id}")
        require(all((o_id, third) not in edge_pairs or (s_id, third) not in edge_pairs for _, third in edge_pairs),
                f"Transitive edge triangle prohibited by PI-008: {s_id}/{o_id}")

    edges = []
    for e in sorted(edge_index.values(), key=lambda e: e["id"]):
        require(all(e[k] is False for k in ("materializePredicate", "symmetry", "transitivity")) and
                e["endpointVersions"] == [release, release] and e["predicate"] in ALLOWED_PREDICATES,
                "Unsupported edge scope")
        require(e["subject"] in live and e["object"] in live and e["subject"] != e["object"],
                f"Edge endpoint missing from mapped records or self-loop: {e['id']}")
        rel_spec = relation_specs[e["predicate"]]
        require(rel_spec["domain"] in ancestry(classes, records[e["subject"]]["candidateClass"]) and
                rel_spec["range"] in ancestry(classes, records[e["object"]]["candidateClass"]),
                f"Edge endpoint class incompatibility: {e['id']}")
        e_node = node("edge", e["id"], "RelationshipAssertion", e["mappingVersion"])
        prop(e_node, "predicateKey", e["predicate"])
        prop(e_node, "epistemicState", "UNRESOLVED")
        prop(e_node, "stateReason", f"{e['qualification']} ({e['status']})")
        note(e_node, "materializePredicate", "false")
        ref(e_node, "edgeSubject", live[e["subject"]])
        ref(e_node, "edgeObject", live[e["object"]])
        edges.append({k: e[k] for k in ("id", "subject", "object", "predicate", "endpointVersions", "status")})

    counts = Counter(r["disposition"] for r in reports.values())
    identity_migration = {
        "captureIriContractFix": (
            "Removed duplicated release suffix on DocumentVersion/ImportAlertVersion IRIs and aligned immutable "
            "capture IRIs with CONTRACT.md version:<family>:<stableKey>:<versionKey>."
        ),
        "captures": [
            {
                "sourceId": s["sourceId"],
                "documentVersionId": s["documentVersionId"],
                "documentVersionClass": s["documentVersionClass"],
                "legacyV1CaptureIri": legacy_capture_iri(s, release),
                "v2CaptureIri": capture_iri(s, release),
                "inQuarantineGraph": s["sourceId"] in materialized_sources,
                "retentionStatus": "MATERIALIZED_IN_QUARANTINE" if s["sourceId"] in materialized_sources else "SIDECAR_ONLY",
            }
            for s in sorted(docs.values(), key=lambda x: x["sourceId"])
        ],
    }
    coverage_report = build_coverage_report(
        records, docs, findings, holds, issues, relationships,
        materialized_sources, materialized_passages, materialized_findings, materialized_holds,
        materialized_issues, materialized_iso_pointers, wrapper_counts,
    )
    return triples, annotations, reports, edges, counts, {"identityMigration": identity_migration, "fieldCoverage": coverage_report}


def build_coverage_report(
    records, docs, findings, holds, issues, relationships,
    materialized_sources, materialized_passages, materialized_findings, materialized_holds,
    materialized_issues, materialized_iso_pointers, wrapper_counts,
):
    ref_only_records = sorted(k for k, r in records.items() if r["representation"] == "REFERENCE_ONLY")
    mapped_records = sorted(k for k, r in records.items() if r["representation"] == "QUARANTINED_DRAFT_MAPPING")
    ref_only_sources = sorted(set(docs) - materialized_sources)
    ref_only_findings = sorted(f["stableId"] for f in findings if f["stableId"] not in materialized_findings and f["coveredRecordIds"])
    out_of_scope_findings = sorted(f["stableId"] for f in findings if not f["coveredRecordIds"])
    ref_only_holds = sorted(h["stableId"] for h in holds["holds"] if h["stableId"] not in materialized_holds)
    return {
        "summary": {
            "totalRecords": len(records),
            "materializedMappedRecords": len(mapped_records),
            "referenceOnlyRecords": len(ref_only_records),
            "totalSources": len(docs),
            "materializedSources": len(materialized_sources),
            "referenceOnlyOrUnlinkedSources": len(ref_only_sources),
            "totalFindings": len(findings),
            "materializedFindings": len(materialized_findings),
            "referenceOnlyFindings": len(ref_only_findings),
            "outOfScopeFindings": len(out_of_scope_findings),
            "totalHeldFields": len(holds["holds"]),
            "materializedHeldBoundaries": len(materialized_holds),
            "referenceOnlyHeldBoundaries": len(ref_only_holds),
            "totalOpenIssues": len(issues),
            "materializedOpenIssues": len(materialized_issues),
            "materializedIsoAttachments": sum(len(records[k]["isoReferenceAttachments"]) for k in mapped_records),
            "materializedUniqueIsoPointers": len(materialized_iso_pointers),
            "materializedRelationshipAssertions": len(relationships["registerEdges"]),
            "materializedTemporalValues": len(materialized_sources) * len(TEMPORAL_DIMENSIONS),
            "sidecarOnlyTemporalValues": len(ref_only_sources) * len(TEMPORAL_DIMENSIONS),
        },
        "materializedFields": {
            "englishMasterLabel": {"count": len(mapped_records), "scope": "53 mapped RegulatoryKnowledgeRecord instances"},
            "sourcePassageLocator": {"count": sum(len(records[k]["sourceLinks"]) for k in mapped_records),
                                     "uniquePassages": len(materialized_passages),
                                     "scope": "All SourcePassage nodes cited by mapped records"},
            "permittedUseAndSourceUri": {"count": len(materialized_sources), "scope": "18 RegulatoryDocument + 18 DocumentVersion/ImportAlertVersion"},
            "issuedByAuthority": {"count": len(materialized_sources), "scope": "Publisher/authority RegulatoryAuthority links without conflation"},
            "temporalValues": {"count": len(materialized_sources) * len(TEMPORAL_DIMENSIONS),
                               "known": sum(1 for sid in materialized_sources for t in docs[sid]["temporal"] if t["epistemicState"] == "KNOWN"),
                               "unknown": sum(1 for sid in materialized_sources for t in docs[sid]["temporal"] if t["epistemicState"] == "UNKNOWN"),
                               "notApplicable": sum(1 for sid in materialized_sources for t in docs[sid]["temporal"] if t["epistemicState"] == "NOT_APPLICABLE")},
            "wrapperEpistemicStates": {f"{cls}:{state}": count for (cls, state), count in sorted(wrapper_counts.items())},
        },
        "referenceOnlyExclusions": {
            "records": ref_only_records,
            "countOfReferenceOnlyCitations": sum(len(records[k]["sourceLinks"]) for k in ref_only_records),
            "sources": ref_only_sources,
            "findings": ref_only_findings,
            "outOfScopeFindings": out_of_scope_findings,
            "holds": ref_only_holds,
            "reason": "ContextRecord and EngineeringRecommendation items remain in d:* annotations and JSON sidecars without OWL knowledge assertions.",
        },
        "heldAndUnauthorizedContentExternal": {
            "heldPayloads": {"count": len(holds["holds"]), "adoptionAllowed": False,
                             "location": "exportready-research-sprint-1c-corrected / exportready-requirements-sprint-1d/held-field-review.json"},
            "protectedIsoText": {"count": 16, "standardTextIncluded": False,
                                 "reason": "Reference-only ISO 13485 edition/clause pointers pending PV-REG-004 rights verification."},
        },
        "justifiedContractOmissions": {
            "substantiveDraftProse": {
                "fields": ["statementText", "requiredAction.value", "responsibleActor.value",
                           "applicabilityConditions.value", "enforcementConditions.value", "exceptions.value",
                           "legallyRequiredEvidence.value", "guidanceRequestedEvidence.candidateDescription",
                           "suggestedSupportingEvidence.value"],
                "reason": "Retained at authoritative Sprint 1D register (sourceStatementPointer); SHACL enforces er:statementText maxCount 0.",
            },
            "notApplicableEnforcementConditions": {
                "count": sum(1 for k in mapped_records if records[k]["epistemicFields"]["enforcementConditions"]["state"] == "NOT_APPLICABLE"),
                "reason": "Non-enforcement records retain NOT_APPLICABLE status in d:fieldState and record-mapping.json.",
            },
            "notApplicableLegalEvidence": {
                "count": sum(1 for k in mapped_records if records[k]["evidenceMappings"]["legallyRequiredEvidence"]["state"] == "NOT_APPLICABLE"),
                "reason": "Guidance, ClassificationCriterion, EnforcementCondition and Exemption records cannot own LegalEvidenceExpectation per contract.",
            },
            "nonGuidanceDefaultUnknownEvidence": {
                "count": sum(1 for k in mapped_records if records[k]["evidenceMappings"]["guidanceRequestedEvidence"]["state"] != "KNOWN"
                             and records[k]["candidateClass"] not in {"GuidanceRecord", "EnforcementConditionRecord"}),
                "reason": "Non-guidance records without guidance-requested evidence keep default UNKNOWN marker in sidecar and d:evidenceReference.",
            },
            "translationsAndReviews": {
                "translationSlots": len(records) * 2,
                "reason": "NO_TRANSLATION_IN_THIS_RELEASE and humanReviewer is null (PV-REG-006 / PV-REG-007).",
            },
            "pendingProposalsAndDirectPredicates": {
                "proposedCitations": len(relationships.get("proposedCitationAdditions", [])),
                "auditTopics": len(relationships.get("proposedAuditTopics", {}).get("topics", [])),
                "firmObservations": int(bool(relationships.get("proposedFirmObservation"))),
                "directRelationPredicates": len(relationships["registerEdges"]),
                "reason": "Pending independent review (PV-S1D-001..004, PV-ONT-001, PV-ONT-004, PV-ONT-005); materializePredicate=false.",
            },
            "contentDigest": {
                "count": len(mapped_records),
                "reason": "Deferred until canonical PostgreSQL release payload hashing in approved promotion bridge (PV-REG-008).",
            },
        },
    }


def run_negative_shacl_suite(out, schema_text, base_triples):
    """Verify targeted negative SHACL mutations reject at expected focus nodes and constraints."""
    neg_dir = out / "negative-shacl"
    neg_dir.mkdir()
    triples = sorted(base_triples)
    record_uri = resource("record", "RR_US_AGENT_CONTACT", "sprint-1d-draft-register-20261213-v1")
    guidance_uri = resource("record", "RR_US_IA_AUDIT_PATH", "sprint-1d-draft-register-20261213-v1")
    passage_uri = next(s for s, p, _ in triples if p == TERM + "locator")
    capture_uri = next(s for s, p, o in triples if p == TERM + "containsPassage" and o == iri(passage_uri))
    link_uri = next(o[1] for s, p, o in triples if s == record_uri and p == TERM + "hasSourceLink")
    criterion_uri = next(o[1] for s, p, o in triples if s == record_uri and p == TERM + "hasApplicabilityCriterion")
    legal_uri = next(o[1] for s, p, o in triples if s == record_uri and p == TERM + "hasEvidenceExpectation"
                     and (o[1], RDF + "type", iri(TERM + "LegalEvidenceExpectation")) in triples)
    unknown_temporal_uri = next(s for s, p, o in triples if p == TERM + "epistemicState"
                                and o == literal("UNKNOWN")
                                and (s, RDF + "type", iri(TERM + "TemporalValue")) in triples)
    iso_ptr_uri = next(s for s, p, _ in triples if (s, RDF + "type", iri(TERM + "ISOClausePointer")) in triples)
    iso_att_uri = next(s for s, p, _ in triples if (s, RDF + "type", iri(TERM + "ISOReferenceAttachment")) in triples)
    issue_uri = next(s for s, p, _ in triples if (s, RDF + "type", iri(TERM + "OpenIssue")) in triples)
    hold_uri = next(s for s, p, _ in triples if (s, RDF + "type", iri(TERM + "HeldFieldBoundary")) in triples)
    edge_uri = next(s for s, p, _ in triples if (s, RDF + "type", iri(TERM + "RelationshipAssertion")) in triples)

    def mutate(drop=(), add=()):
        drop_set = set(drop)
        mutated = [t for t in triples if t not in drop_set and not any(len(d) == 2 and t[:2] == d for d in drop)]
        mutated.extend(add)
        return mutated

    cases = {
        "neg-missing-master-label": (record_uri, "englishMasterLabel", mutate(drop={(record_uri, TERM + "englishMasterLabel")})),
        "neg-missing-locator": (passage_uri, "locator", mutate(drop={(passage_uri, TERM + "locator")})),
        "neg-passage-version-id": (passage_uri, "versionId", mutate(add=[(passage_uri, TERM + "versionId", literal("bad-v"))])),
        "neg-missing-permitted-use": (capture_uri, "permittedUse", mutate(drop={(capture_uri, TERM + "permittedUse")})),
        "neg-orphan-source-link": (link_uri, "hasSourceLink", mutate(drop={(record_uri, TERM + "hasSourceLink", iri(link_uri))})),
        "neg-direct-record-citation": (record_uri, "citesPassage", mutate(add=[(record_uri, TERM + "citesPassage", iri(passage_uri))])),
        "neg-missing-state-reason": (criterion_uri, "criteriaShape", mutate(drop={(criterion_uri, TERM + "stateReason")})),
        "neg-unqualified-legal-evidence": (legal_uri, "hasEvidenceExpectation",
                                           mutate(drop={(record_uri, TERM + "hasEvidenceExpectation", iri(legal_uri))},
                                                  add=[(guidance_uri, TERM + "hasEvidenceExpectation", iri(legal_uri))])),
        "neg-dual-evidence-type": (legal_uri, "legalEvidenceShape",
                                   mutate(add=[(legal_uri, RDF + "type", iri(TERM + "GuidanceEvidenceExpectation"))])),
        "neg-fabricated-unknown-date": (unknown_temporal_uri, "temporalShape",
                                        mutate(add=[(unknown_temporal_uri, TERM + "dateLexicalValue", literal("2026-12-13"))])),
        "neg-iso-promoted-obligation": (iso_ptr_uri, "isoPointerShape",
                                        mutate(add=[(iso_ptr_uri, RDF + "type", iri(TERM + "ObligationCandidate"))])),
        "neg-missing-iso-pointer": (iso_att_uri, "identifiesISOClause", mutate(drop={(iso_att_uri, TERM + "identifiesISOClause")})),
        "neg-closed-open-issue": (issue_uri, "epistemicState",
                                  mutate(drop={(issue_uri, TERM + "epistemicState")},
                                         add=[(issue_uri, TERM + "epistemicState", literal("NOT_APPLICABLE"))])),
        "neg-released-held-boundary": (hold_uri, "epistemicState",
                                       mutate(drop={(hold_uri, TERM + "epistemicState")},
                                              add=[(hold_uri, TERM + "epistemicState", literal("KNOWN"))])),
        "neg-disallowed-predicate-key": (edge_uri, "predicateKey",
                                         mutate(drop={(edge_uri, TERM + "predicateKey")},
                                                add=[(edge_uri, TERM + "predicateKey", literal("SAME_AS"))])),
        "neg-self-loop-edge": (edge_uri, "self-reference",
                               mutate(drop={(edge_uri, TERM + "edgeSubject"), (edge_uri, TERM + "edgeObject")},
                                      add=[(edge_uri, TERM + "edgeObject", iri(record_uri)),
                                           (edge_uri, TERM + "edgeSubject", iri(record_uri))])),
        "neg-false-approval": (record_uri, "approvalState",
                               mutate(drop={(record_uri, TERM + "approvalState")},
                                      add=[(record_uri, TERM + "approvalState", literal("APPROVED"))])),
        "neg-statement-text-leak": (record_uri, "statementText",
                                    mutate(add=[(record_uri, TERM + "statementText", literal("LEAKED"))])),
        "neg-private-record-leak": (BASE + "probe:private-canary", "privateShape",
                                    mutate(add=[(BASE + "probe:private-canary", RDF + "type", iri(TERM + "BuyerConditionRecord"))])),
    }
    shapes_rel = "../draft-shapes.ttl"

    def run_case(item):
        label, (focus_uri, marker, mutated_triples) = item
        data_file = neg_dir / f"{label}.ttl"
        write(data_file, schema_text + "\n" + turtle(mutated_triples))
        report = run(neg_dir, label, "shacl", "validate", "--shapes", shapes_rel, "--data", f"{label}.ttl", fails=True)
        require(re.search(r"sh:conforms\s+false", report), f"Negative SHACL did not fail conformance: {label}")
        require(focus_uri in report and marker in report, f"Negative SHACL failed for unexpected reason ({label}): missing {focus_uri}/{marker}")
        return label, {"conforms": False, "expectedFocusNode": focus_uri, "expectedMarker": marker}

    with ThreadPoolExecutor(max_workers=4) as pool:
        return dict(pool.map(run_case, cases.items()))


def build(workspace, out):
    require(out.parent == workspace and out.name.startswith("exportready-ontology-sprint-3a-")
            and not out.exists(), "Output must be a fresh Sprint 3A workspace sibling")
    hashes = {}
    reconciliation = {"normalizedRepoHashes": {}, "rawRepoHashes": {}, "reconciledTransitions": []}

    def verified(name, expected, parse=False, normalized=False):
        path = (workspace / name).resolve()
        require(path.is_relative_to(workspace), "Escaping input path")
        value = path.read_bytes()
        hashed = value.replace(b"\r\n", b"\n") if normalized else value
        actual_norm = digest(hashed)
        actual_raw = digest(value)
        require(actual_norm == expected, f"Hash mismatch: {name} (expected {expected}, got {actual_norm})")
        hashes[name] = actual_norm if normalized else actual_raw
        if normalized:
            reconciliation["normalizedRepoHashes"][name] = actual_norm
            reconciliation["rawRepoHashes"][name] = actual_raw
        return json.loads(value) if parse else value

    mapping_pin, qg2a_pin, prev_validation, gate_pin = [verified(name, sha, True) for name, sha in PINS.items()]
    require(mapping_pin["assertionEligibilityFromThisRelease"] is False and gate_pin["revision"] == "2b.2",
            "Unexpected accepted release")
    require(qg2a_pin["byteIdenticalReplay"]["validation.json"] == PINS[MAPPING + "/validation.json"],
            "Sprint 2A quality-gate replay pin mismatch")
    require(gate_pin["files"]["validation.json"] == PINS[GATE + "/validation.json"],
            "Sprint 2B package-manifest validation pin mismatch")

    data = {name: verified(f"{MAPPING}/{name}", sha, name.endswith(".json"))
            for name, sha in mapping_pin["outputHashes"].items()}
    raw = None
    for name, sha in mapping_pin["inputHashes"].items():
        if not name.startswith("Export-Ready/"):
            value = verified(name, sha, name == REGISTER)
            if name == REGISTER:
                raw = value

    # Explicitly verify Export-Ready inputs across both Sprint 2A and Sprint 2B manifests and reconcile catalog.json evolution.
    verified(KB_MIGRATION, mapping_pin["inputHashes"][KB_MIGRATION], normalized=True)
    for rel_path, expected_sha in prev_validation["repositoryInputHashes"].items():
        verified(f"Export-Ready/{rel_path}", expected_sha, normalized=True)

    reconciliation["reconciledTransitions"].append({
        "artifact": "Export-Ready/docs/regulatory-ontology/catalog.json",
        "sprint2a2Sha256": mapping_pin["inputHashes"]["Export-Ready/docs/regulatory-ontology/catalog.json"],
        "sprint2b2Sha256Lf": prev_validation["repositoryInputHashes"]["docs/regulatory-ontology/catalog.json"],
        "explanation": "Intentional Sprint 2B alignment adding masterStableId and translatorId (45 -> 47 datatype properties) between 0431678 and fc462c2.",
    })
    reconciliation["reconciledTransitions"].append({
        "artifact": GATE + "/package-manifest.json",
        "selfEntrySha256": gate_pin["files"].get("package-manifest.json"),
        "actualFileSha256": PINS[GATE + "/package-manifest.json"],
        "explanation": "Sprint 2B package-manifest retained pre-write empty-file self-placeholder while all 159 sibling entries match; Sprint 3A v2 omits self-entries from manifest.json.",
    })

    schema = (workspace / "Export-Ready/ontology/schema.ttl").read_text(encoding="utf-8")
    shapes = (workspace / "Export-Ready/ontology/shapes-domains.ttl").read_text(encoding="utf-8")
    catalog = json.loads((workspace / "Export-Ready/docs/regulatory-ontology/catalog.json").read_text(encoding="utf-8"))
    require(raw is not None, "Pinned register missing")

    mapping, sources, findings, holds, relations = (data[k + ".json"] for k in
        ("traceability", "sources", "findings", "held-and-unresolved", "relationships"))
    triples, notes, records, edges, counts, extras = integrate(mapping, raw, sources, findings, holds, relations, catalog)
    require(counts == {"QUARANTINED_DRAFT_MAPPING": 53, "REFERENCE_ONLY": 20}, "Disposition counts differ")

    coverage = {
        "findings": len(findings), "records": len(records),
        "originalPassageReferences": sum(len(r["sourceLinks"]) for r in records.values()),
        "heldFields": len(holds["holds"]), "unresolvedQuestions": len(holds["issues"]["openQuestions"]),
        "overlapPairs": len(holds["issues"]["preservedUnresolvedPairs"]),
        "proposedCitations": len(relations["proposedCitationAdditions"]),
        "auditTopics": len(relations["proposedAuditTopics"]["topics"]),
        "firmObservations": int(bool(relations["proposedFirmObservation"])),
        "isoAttachments": sum(len(r["isoReferences"]) for r in records.values()),
        "sources": len(sources), "directedReferenceEdges": len(edges),
    }
    require(list(coverage.values()) == [42, 73, 91, 79, 11, 2, 4, 19, 1, 16, 31, 10], "Coverage differs")
    bundle = f"<{GRAPH}> {{\n{turtle(triples | notes)}}}\n"
    require((triples, notes, records, edges, counts, extras) ==
            integrate(mapping, raw, sources, findings, holds, relations, catalog), "Deterministic replay mismatch")

    def save(name, value):
        write(out / name, json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2) + "\n")

    out.mkdir()
    write(out / "quarantine.trig", bundle)
    write(out / "local-semantic-check.ttl", schema + "\n" + turtle(triples))
    write(out / "draft-shapes.ttl", shapes + "\n" + (ROOT / "draft-shapes.ttl").read_text(encoding="utf-8"))
    save("record-mapping.json", {
        "records": records, "edges": edges, "identityMigration": extras["identityMigration"],
        "excludedRecordCount": 0,
        "excludedContent": ["source and ISO text", "conditions, exceptions and evidence prose values",
                            "held values", "proposed citations, audit topics and firm observation",
                            "private data", "translations, reviews, approvals and execution"],
    })
    save("provenance.json", {
        "counts": coverage,
        "identityMigration": extras["identityMigration"],
        "sources": [
            {"sourceId": s["sourceId"], "version": s["documentVersionId"],
             "v2CaptureIri": capture_iri(s, mapping["baseRelease"]),
             "legacyV1CaptureIri": legacy_capture_iri(s, mapping["baseRelease"]),
             "publisher": s["publisher"], "permittedUse": s["permittedUse"],
             "verificationStatus": s["verificationStatus"], "canonicalUrl": s["canonicalUrl"],
             "temporal": [{k: t[k] for k in ("stableId", "dateDimension", "dateLexicalValue", "datePrecision", "epistemicState", "temporalBasis")}
                          for t in s["temporal"]]}
            for s in sources
        ],
        "findings": findings,
    })
    save("uncertainty.json", {
        "holds": [{k: h[k] for k in ("stableId", "findingId", "field", "disposition", "originalValueSha256", "adoptionAllowed")}
                  for h in holds["holds"]],
        "issues": holds["issueIndex"],
        "proposedCitations": [x["id"] for x in relations["proposedCitationAdditions"]],
        "auditTopics": [x["id"] for x in relations["proposedAuditTopics"]["topics"]],
        "firmObservationReference": relations["proposedFirmObservation"]["id"],
        "firmObservationDisposition": "SCOPED_REFERENCE_ONLY_IN_PINNED_2A_RELATIONSHIP_REGISTER",
    })
    save("field-coverage.json", extras["fieldCoverage"])

    run(out, "syntax", "riot", "--validate", "quarantine.trig", "local-semantic-check.ttl", "draft-shapes.ttl")
    profile = run(out, "profile", "robot", "validate-profile", "--profile", "RL", "--input", "local-semantic-check.ttl")
    require("closure in profile" in profile, "RL profile check did not pass")
    run(out, "reasoning", "robot", "reason", "--reasoner", "hermit",
        "--equivalent-classes-allowed", "none",
        "--axiom-generators", "SubClass ClassAssertion PropertyAssertion", "--include-indirect", "true",
        "--input", "local-semantic-check.ttl", "--output", "reasoned-metadata.ttl")

    for shacl_label, target_ttl in (("shacl-asserted", "local-semantic-check.ttl"),
                                    ("shacl-reasoned", "reasoned-metadata.ttl")):
        report = run(out, shacl_label, "shacl", "validate", "--shapes", "draft-shapes.ttl", "--data", target_ttl)
        require(re.search(r"sh:conforms\s+true", report), f"Metadata SHACL did not conform on {target_ttl}")

    negative_shacl = run_negative_shacl_suite(out, schema, triples)

    # Prohibited inference checks before and after HermiT reasoning (plus adversarial canary control).
    prohibited_rq = ROOT / "queries" / "prohibited.rq"
    for label, ttl_file in (("prohibited-asserted", "local-semantic-check.ttl"),
                            ("prohibited-reasoned", "reasoned-metadata.ttl")):
        require(query(out, label, ttl_file, prohibited_rq) == [], f"Prohibited assertion detected in {ttl_file}")

    # Confirm pre-reasoning asserted graph has zero materialized passageInVersion (54 MISSING_INVERSE),
    # while HermiT reasoned graph produces exact 54 MATCHED inverse pairs with zero mismatches.
    pre_inferred = query(out, "passage-before-reasoning", "local-semantic-check.ttl", ROOT / "queries/draft-passage-inferred.rq")
    require(pre_inferred == [["MISSING_INVERSE", "54"]], f"Unexpected pre-reasoning passage state: {pre_inferred}")
    post_inferred = query(out, "passage-after-reasoning", "reasoned-metadata.ttl", ROOT / "queries/draft-passage-inferred.rq")
    require(post_inferred == [["MATCHED", "54"]], f"Unexpected reasoned passage state: {post_inferred}")

    link_total = sum(1 for _, p, _ in triples if p == TERM + "hasSourceLink")
    unique_findings = len({o for _, p, o in triples if p == TERM + "derivedFromFinding"})
    expected_queries = {
        "draft-inventory": lambda actual: actual == [["QUARANTINED_DRAFT_MAPPING", "53"], ["REFERENCE_ONLY", "20"]],
        "draft-citations": lambda actual: actual == [[str(link_total)]],
        "draft-isolation": lambda actual: actual is False,
        "draft-retrieval": lambda actual: len(actual) == link_total and len({r[0] for r in actual}) == 53 and all(all(r) for r in actual),
        "draft-findings-provenance": lambda actual: len({r[1] for r in actual}) == unique_findings == 31 and len({r[0] for r in actual}) == 53,
        "draft-issues-holds": lambda actual: sum(1 for r in actual if r[0] == "OpenIssue") == 13 and sum(1 for r in actual if r[0] == "HeldFieldBoundary") == 69,
        "draft-conditions-evidence": lambda actual: actual == [
            ["ApplicabilityCriterion", "UNRESOLVED", "53"],
            ["Condition", "KNOWN", "33"],
            ["Condition", "UNRESOLVED", "26"],
            ["Exception", "KNOWN", "13"],
            ["Exception", "UNRESOLVED", "40"],
            ["GuidanceEvidenceExpectation", "KNOWN", "4"],
            ["GuidanceEvidenceExpectation", "UNKNOWN", "8"],
            ["LegalEvidenceExpectation", "KNOWN", "10"],
            ["LegalEvidenceExpectation", "UNKNOWN", "23"],
            ["SuggestedEvidenceExpectation", "KNOWN", "52"],
            ["SuggestedEvidenceExpectation", "UNRESOLVED", "1"],
        ],
        "draft-authority-temporal": lambda actual: len(actual) == 90 and sum(1 for r in actual if r[3] == "REGULATORY_EFFECTIVENESS" and r[5] is not None) == 0,
        "draft-iso-pointers": lambda actual: len(actual) == 16 and len({r[0] for r in actual}) == 12 and all(r[2] == "ISO 13485:2016" for r in actual),
        "draft-relationships": lambda actual: len(actual) == 10 and {r[1] for r in actual} == set(ALLOWED_PREDICATES),
        "draft-direct-predicate-leak": lambda actual: actual is False,
        "draft-reference-only-isolation": lambda actual: actual is False,
    }
    outcomes = {"draft-passage-inferred-before": pre_inferred, "draft-passage-inferred-after": post_inferred}
    for filename, validator_fn in expected_queries.items():
        actual = query(out, filename, "quarantine.trig", ROOT / "queries" / f"{filename}.rq")
        require(validator_fn(actual), f"Unexpected query result for {filename}: {actual}")
        outcomes[filename] = actual

    # Non-vacuity positive controls for isolation, direct-predicate leak, and reference-only leak.
    canary_dir = out / "canary-controls"
    canary_dir.mkdir()
    q_text = (out / "quarantine.trig").read_text(encoding="utf-8")
    write(canary_dir / "default-leak.trig", q_text + f'<{BASE}probe:canary> <{TERM}stableId> "CANARY" .\n')
    write(canary_dir / "approved-leak.trig", q_text + f'<{BASE}graph:approved> {{ <{BASE}probe:canary> <{TERM}stableId> "CANARY" . }}\n')
    write(canary_dir / "direct-pred-leak.trig", q_text + f'<{GRAPH}> {{ <{BASE}probe:a> <{TERM}DEPENDS_ON> <{BASE}probe:b> . }}\n')
    ref_canary_rec = next(k for k, r in records.items() if r["disposition"] == "REFERENCE_ONLY")
    write(canary_dir / "ref-only-leak.trig", q_text + f'<{GRAPH}> {{ <{resource("record", ref_canary_rec, mapping["baseRelease"])}> <{RDF}type> <{TERM}ContextRecord> . }}\n')
    canary_outcomes = {
        "default-leak": query(canary_dir, "canary-default", "default-leak.trig", ROOT / "queries/draft-isolation.rq"),
        "approved-leak": query(canary_dir, "canary-approved", "approved-leak.trig", ROOT / "queries/draft-isolation.rq"),
        "direct-pred-leak": query(canary_dir, "canary-direct-pred", "direct-pred-leak.trig", ROOT / "queries/draft-direct-predicate-leak.rq"),
        "ref-only-leak": query(canary_dir, "canary-ref-only", "ref-only-leak.trig", ROOT / "queries/draft-reference-only-isolation.rq"),
    }
    require(all(v is True for v in canary_outcomes.values()), f"Canary control failed: {canary_outcomes}")
    outcomes["canaryControls"] = canary_outcomes

    save("sparql-results.json", outcomes)
    for name in list(hashes):
        raw_val = (workspace / name).read_bytes()
        checked = digest(raw_val.replace(b"\r\n", b"\n")) if name in reconciliation["normalizedRepoHashes"] else digest(raw_val)
        require(checked == hashes[name], f"Input changed during build: {name}")

    save("validation.json", {
        "status": "PASS_OFFLINE_DRAFT_ENRICHED_METADATA",
        "revision": "3a.2",
        "counts": counts,
        "coverage": coverage,
        "fieldCoverageSummary": extras["fieldCoverage"]["summary"],
        "structurallyTypedRecords": 53,
        "normativeAssertions": 0,
        "assertedTriples": len(triples),
        "annotationTriples": len(notes),
        "defaultGraph": "EMPTY",
        "approvedGraph": "EMPTY",
        "inputHashes": hashes,
        "hashReconciliation": reconciliation,
        "deterministicReplay": True,
        "RDF": "PASS",
        "OWL2RL": "PASS",
        "HermiT": "PASS",
        "SHACLAsserted": "PASS",
        "SHACLReasoned": "PASS",
        "negativeShaclFixtures": negative_shacl,
        "prohibitedBeforeReasoning": [],
        "prohibitedAfterReasoning": [],
        "passageInverseAgreement": post_inferred,
        "historicalBaseline": {
            "v1Initial": "exportready-ontology-sprint-3a-v1 (HISTORICAL_FAILED_SHACL)",
            "v1Final": "exportready-ontology-sprint-3a-v1-final (SUPERSEDED_BY_V2_BASELINE)",
        },
    })
    write(out / "QUALITY_GATE.md",
          "# Sprint 3A v2 offline enriched metadata gate\n\n"
          "Technical gate passed for 53 structurally mapped draft records and 20 reference-only records.\n"
          "Materialized eligible non-held metadata: English master labels, passage locators, permitted-use rights, "
          "issuing authorities, 5-dimension TemporalValue entities (90), 31 ResearchFinding links, 13 OpenIssue nodes, "
          "69 HeldFieldBoundary metadata wrappers, 16 ISO reference attachments / 12 ISOClausePointers (0 ISO text), "
          "10 reified RelationshipAssertions (materializePredicate=false), and typed Condition/Exception/ApplicabilityCriterion/"
          "EvidenceExpectation wrappers.\n"
          "ROBOT OWL 2 RL, HermiT reasoning (with SubClass/ClassAssertion/PropertyAssertion generators and 54/54 "
          "passageInVersion inverse agreement), Jena SHACL (asserted, reasoned, and 19 targeted negative fixtures), "
          "and scoped SPARQL (+ prohibited-inference checks before/after reasoning and positive canary controls) passed.\n"
          "Prior `exportready-ontology-sprint-3a-v1` (historical failure) and `exportready-ontology-sprint-3a-v1-final` "
          "(superseded v1 baseline) remain untouched on disk.\n\n"
          "Replay from repository: `python -B ontology/draft_graph.py D:/fyp D:/fyp/exportready-ontology-sprint-3a-v2-replay`\n")

    manifest_entries = {}
    for p in sorted(out.rglob("*")):
        if p.is_file():
            manifest_entries[p.relative_to(out).as_posix()] = digest(p.read_bytes())
    require("manifest.json" not in manifest_entries and "manifest.sha256" not in manifest_entries,
            "Manifest must not contain self-referential hash entries")
    save("manifest.json", manifest_entries)
    write(out / "manifest.sha256", digest((out / "manifest.json").read_bytes()) + "  manifest.json\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.workspace.resolve(), args.output.resolve())
