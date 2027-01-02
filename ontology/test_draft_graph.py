"""Synthetic regression fixtures for the Sprint 3A offline draft adapter."""

from copy import deepcopy
import unittest

from build import CATALOG, TERM, XSD, read, turtle
from draft_graph import FLAGS, capture_iri, checked_record, indexed, integrate, legacy_capture_iri, resource


class DraftProjection(unittest.TestCase):
    def setUp(self):
        self.catalog = read(CATALOG)
        self.release = "synthetic-v1"
        self.raw = dict(id="example", recordType="CONTEXTUAL_INFORMATION", workflowStatus="DRAFT",
                        regulatoryApprovalStatus="NOT_APPROVED", reviewStatus="PENDING_INDEPENDENT_REVIEW",
                        authorityCategory="SYNTHETIC", normativeForce="NONBINDING", jurisdiction=["TEST"],
                        supportingFindingIds=[], relationships=[], title="Synthetic context example",
                        **{k: False for k in FLAGS})
        self.ref = dict(sourceId="doc", passageId="p1", section="VALUE_MUST_NOT_LEAK")
        self.raw["sourceReferences"] = [self.ref]
        self.row = self.raw | dict(
            recordId="example", recordVersion=self.release, candidateClass="ContextRecord",
            representation="REFERENCE_ONLY", dataBoundary="PUBLIC_KNOWLEDGE_DRAFT",
            verificationStatus="SYNTHETIC", englishMasterLabel="Synthetic context example",
            regulatoryAuthority="Synthetic Authority",
            sourceReferences=[self.ref | {"sourceRegistryVersion": self.release}],
            sourceLinks=[dict(recordId="example", recordVersion=self.release, stableId="link",
                              versionId="v1", citesPassage=self.ref | {"documentVersionId": f"source-version:doc:{self.release}"})],
            explicitQuestionIds=[], findingLinkedQuestionIds=[], overlapPairIds=[], heldFields=[],
            epistemicFields={"exceptions": {"state": "UNRESOLVED", "reason": "Synthetic unresolved", "value": "VALUE_MUST_NOT_LEAK"}},
            evidenceMappings={}, isoReferenceAttachments=[], proposedCitationIds=[])
        self.sources = [dict(
            sourceId="doc", registryVersion=self.release, versionId=self.release,
            documentVersionId=f"source-version:doc:{self.release}", documentVersionClass="DocumentVersion",
            permittedUse="reference only", verificationStatus="TEXT_INSPECTED",
            publisher="Synthetic Publisher",
            canonicalUrl={"state": "KNOWN", "value": "https://example.org/doc"},
            temporal=[{
                "stableId": f"date:doc:{dim}",
                "dateDimension": dim,
                "epistemicState": "KNOWN" if dim == "SOURCE_RETRIEVAL" else "UNKNOWN",
                "temporalBasis": "Synthetic date",
                "dateLexicalValue": "2026-12-13" if dim == "SOURCE_RETRIEVAL" else None,
                "datePrecision": "day" if dim == "SOURCE_RETRIEVAL" else None,
                "stateReason": None if dim == "SOURCE_RETRIEVAL" else "Synthetic unknown",
            } for dim in ("GUIDANCE_REVISION", "PAGE_PUBLICATION", "LIST_ENTRY_PUBLICATION",
                          "REGULATORY_EFFECTIVENESS", "SOURCE_RETRIEVAL")],
            passages=[dict(passageId="p1", locator=self.ref["section"], stableId="passage",
                           documentVersionId=f"source-version:doc:{self.release}")])]

    def make_mapped_fixture(self):
        release = self.release
        raw_ob = dict(
            id="ob1", recordType="BINDING_OBLIGATION", workflowStatus="DRAFT",
            regulatoryApprovalStatus="NOT_APPROVED", reviewStatus="PENDING_INDEPENDENT_REVIEW",
            authorityCategory="BINDING_REGULATION", normativeForce="BINDING_IF_APPLICABLE",
            jurisdiction=["US"], supportingFindingIds=["F-1"],
            relationships=[{"type": "DEPENDS_ON", "targetId": "crit1"}],
            title="Synthetic obligation label", sourceReferences=[dict(sourceId="doc", passageId="p1", section="21 CFR 1.1")],
            **{k: False for k in FLAGS},
        )
        raw_cr = dict(
            id="crit1", recordType="CLASSIFICATION_CRITERION", workflowStatus="DRAFT",
            regulatoryApprovalStatus="NOT_APPROVED", reviewStatus="PENDING_INDEPENDENT_REVIEW",
            authorityCategory="BINDING_REGULATION", normativeForce="BINDING_IF_APPLICABLE",
            jurisdiction=["US"], supportingFindingIds=["F-1"], relationships=[],
            title="Synthetic criterion label", sourceReferences=[dict(sourceId="doc", passageId="p1", section="21 CFR 1.1")],
            **{k: False for k in FLAGS},
        )
        base_ef = {
            "productApplicability": {"state": "UNRESOLVED", "reason": "SKU unconfirmed", "value": None},
            "applicabilityConditions": {"state": "KNOWN", "reason": "Draft condition", "value": ["SECRET_CONDITION_PROSE"]},
            "enforcementConditions": {"state": "NOT_APPLICABLE", "reason": "None", "value": None},
            "exceptions": {"state": "UNRESOLVED", "reason": "Pending review", "value": None},
            "legallyRequiredEvidence": {"state": "KNOWN", "reason": "Draft legal evidence", "value": ["SECRET_EVIDENCE_PROSE"]},
            "suggestedSupportingEvidence": {"state": "KNOWN", "reason": "Reviewer note", "value": ["SECRET_SUGGESTION"]},
        }
        row_ob = raw_ob | dict(
            recordId="ob1", recordVersion=release, candidateClass="ObligationCandidate",
            representation="QUARANTINED_DRAFT_MAPPING", dataBoundary="PUBLIC_KNOWLEDGE_DRAFT",
            verificationStatus="SOURCE_TEXT_INSPECTED_DRAFT", englishMasterLabel="Synthetic obligation label",
            regulatoryAuthority="US Food and Drug Administration",
            sourceReferences=[dict(sourceId="doc", passageId="p1", section="21 CFR 1.1", sourceRegistryVersion=release)],
            sourceLinks=[dict(recordId="ob1", recordVersion=release, stableId="source-link:ob1:doc:p1", versionId="2a.2",
                              citesPassage=dict(sourceId="doc", passageId="p1", section="21 CFR 1.1",
                                                documentVersionId=f"source-version:doc:{release}"))],
            explicitQuestionIds=["Q-1"], findingLinkedQuestionIds=[], overlapPairIds=[],
            heldFields=[{"stableId": "held:F-1:topic"}],
            epistemicFields=base_ef,
            evidenceMappings={
                "legallyRequiredEvidence": {"candidateClass": "LegalEvidenceExpectation", "state": "KNOWN"},
                "guidanceRequestedEvidence": {"candidateClass": "GuidanceEvidenceExpectation", "state": "UNKNOWN"},
                "suggestedSupportingEvidence": {"candidateClass": "SuggestedEvidenceExpectation", "state": "KNOWN"},
            },
            isoReferenceAttachments=[{
                "stableId": "iso-att:ob1:1", "versionId": "2a.2",
                "documentVersionId": f"source-version:doc:{release}", "isoSourceSection": "21 CFR 1.1",
                "approvalState": "NOT_APPROVED", "reviewStatus": "PENDING_INDEPENDENT_REVIEW",
                "originalReference": {"sourceId": "doc", "section": "21 CFR 1.1", "edition": "ISO 13485:2016",
                                      "clause": "4.2.3", "referenceOnly": True, "standardTextIncluded": False},
                "pointer": {"stableId": "iso-ptr:4.2.3", "versionId": "2a.2", "isoEdition": "ISO 13485:2016", "isoClause": "4.2.3"},
            }],
            proposedCitationIds=[],
        )
        cr_ef = deepcopy(base_ef) | {
            "legallyRequiredEvidence": {"state": "NOT_APPLICABLE", "reason": "Criterion record", "value": None},
        }
        row_cr = raw_cr | dict(
            recordId="crit1", recordVersion=release, candidateClass="ClassificationCriterionRecord",
            representation="QUARANTINED_DRAFT_MAPPING", dataBoundary="PUBLIC_KNOWLEDGE_DRAFT",
            verificationStatus="SOURCE_TEXT_INSPECTED_DRAFT", englishMasterLabel="Synthetic criterion label",
            regulatoryAuthority="US Food and Drug Administration",
            sourceReferences=[dict(sourceId="doc", passageId="p1", section="21 CFR 1.1", sourceRegistryVersion=release)],
            sourceLinks=[dict(recordId="crit1", recordVersion=release, stableId="source-link:crit1:doc:p1", versionId="2a.2",
                              citesPassage=dict(sourceId="doc", passageId="p1", section="21 CFR 1.1",
                                                documentVersionId=f"source-version:doc:{release}"))],
            explicitQuestionIds=["Q-1"], findingLinkedQuestionIds=[], overlapPairIds=[], heldFields=[],
            epistemicFields=cr_ef,
            evidenceMappings={
                "legallyRequiredEvidence": {"candidateClass": "LegalEvidenceExpectation", "state": "NOT_APPLICABLE"},
                "guidanceRequestedEvidence": {"candidateClass": "GuidanceEvidenceExpectation", "state": "UNKNOWN"},
                "suggestedSupportingEvidence": {"candidateClass": "SuggestedEvidenceExpectation", "state": "KNOWN"},
            },
            isoReferenceAttachments=[], proposedCitationIds=[],
        )
        sources = deepcopy(self.sources)
        sources[0]["passages"][0]["locator"] = "21 CFR 1.1"
        findings = [{"stableId": "F-1", "overlayReleaseId": "overlay-v1", "coveredRecordIds": ["ob1", "crit1"]}]
        holds = {
            "holds": [{"stableId": "held:F-1:topic", "findingId": "F-1", "field": "topic",
                       "disposition": "QUALIFIED_REWRITE_REQUIRED", "adoptionAllowed": False,
                       "reason": "Held topic pending review"}],
            "issueIndex": [{"stableId": "Q-1", "kind": "QUESTION"}],
            "issues": {"openQuestions": [{"questionId": "Q-1", "question": "Open question rationale"}],
                       "preservedUnresolvedPairs": []},
        }
        edges = {"registerEdges": [{
            "id": "ob1__DEPENDS_ON__crit1", "subject": "ob1", "object": "crit1", "predicate": "DEPENDS_ON",
            "endpointVersions": [release, release], "status": "PRESERVED_REGISTER_EDGE_PENDING_INDEPENDENT_REVIEW",
            "mappingVersion": "2a.2", "qualification": "Context only", "materializePredicate": False,
            "symmetry": False, "transitivity": False,
        }]}
        return integrate(
            {"partition": "QUARANTINE", "baseRelease": release, "records": [row_ob, row_cr]},
            {"releaseId": release, "records": [raw_ob, raw_cr]},
            sources, findings, holds, edges, self.catalog,
        )

    def execute_projection(self):
        return integrate({"partition": "QUARANTINE", "baseRelease": self.release, "records": [self.row]},
                         {"releaseId": self.release, "records": [self.raw]}, self.sources, [],
                         {"holds": [], "issueIndex": []}, {"registerEdges": []}, self.catalog)

    def test_reference_only_has_no_owl_assertions_and_discards_values(self):
        triples, notes, *_ = self.execute_projection()
        self.assertFalse(triples)
        self.assertNotIn("VALUE_MUST_NOT_LEAK", turtle(notes))
        self.assertEqual(self.execute_projection(), self.execute_projection())

    def test_capture_iri_removes_duplicated_release_suffix(self):
        v2_iri = capture_iri(self.sources[0], self.release)
        v1_iri = legacy_capture_iri(self.sources[0], self.release)
        self.assertEqual(v2_iri, f"urn:exportready:ontology:version:source-version:doc:{self.release}")
        self.assertNotEqual(v2_iri, v1_iri)
        self.assertIn(f"{self.release}:{self.release}", v1_iri.replace("%3A", ":"))
        self.assertEqual(v2_iri.count(self.release), 1)

    def test_enriched_mapped_projection_materializes_metadata_without_prose(self):
        triples, notes, reports, edges, counts, extras = self.make_mapped_fixture()
        self.assertEqual(counts["QUARANTINED_DRAFT_MAPPING"], 2)
        ttl_text = turtle(triples)
        for secret in ("SECRET_CONDITION_PROSE", "SECRET_EVIDENCE_PROSE", "SECRET_SUGGESTION"):
            self.assertNotIn(secret, ttl_text)
        predicates = {p for _, p, _ in triples}
        for required_term in (
            "englishMasterLabel", "locator", "permittedUse", "issuedBy", "hasTemporalValue",
            "derivedFromFinding", "hasOpenIssue", "hasHeldBoundary", "hasISOReference",
            "identifiesISOClause", "referencesDocument", "predicateKey", "edgeSubject",
            "edgeObject", "hasCondition", "hasException", "hasApplicabilityCriterion",
            "hasEvidenceExpectation",
        ):
            self.assertIn(TERM + required_term, predicates)
        self.assertNotIn(TERM + "DEPENDS_ON", predicates)
        self.assertNotIn(TERM + "statementText", predicates)
        self.assertIn(f"<urn:exportready:ontology:version:source-version:doc:{self.release}>", ttl_text)
        self.assertIn("21 CFR 1.1", ttl_text)
        self.assertEqual(edges[0]["predicate"], "DEPENDS_ON")
        self.assertIn("fieldCoverage", extras)

    def test_rejects_wrong_status_private_and_promotion(self):
        for changes in ({"regulatoryApprovalStatus": "APPROVED"}, {"isExecutable": True},
                        {"dataBoundary": "TENANT_PRIVATE"}, {"tenantBinding": "tenant"},
                        {"candidateClass": "BuyerConditionRecord"},
                        {"representation": "QUARANTINED_DRAFT_MAPPING"}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                checked_record(self.row | changes, self.raw, self.catalog)

    def test_rejects_missing_required_and_duplicate_ids(self):
        row = deepcopy(self.row)
        del row["reviewStatus"]
        with self.assertRaises(KeyError):
            checked_record(row, self.raw, self.catalog)
        with self.assertRaises(ValueError):
            indexed([self.row, self.row], "recordId")

    def test_rejects_missing_rights_and_wrong_capture(self):
        self.sources[0]["permittedUse"] = ""
        with self.assertRaisesRegex(ValueError, "source policy"):
            self.execute_projection()
        self.sources[0]["permittedUse"] = "reference only"
        self.row["sourceLinks"][0]["citesPassage"]["documentVersionId"] = "other"
        with self.assertRaisesRegex(ValueError, "provenance"):
            self.execute_projection()

    def test_rejects_unresolved_hold_reference_and_reversed_edge(self):
        self.row["heldFields"] = [{"stableId": "not-in-register"}]
        with self.assertRaisesRegex(ValueError, "Dangling"):
            self.execute_projection()
        self.row["heldFields"] = []
        self.raw["relationships"] = [{"type": "RELATED_TO", "targetId": "other"}]
        with self.assertRaisesRegex(ValueError, "Directed"):
            self.execute_projection()


if __name__ == "__main__":
    unittest.main()
