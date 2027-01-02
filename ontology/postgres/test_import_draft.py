"""Synthetic integrity tests for the offline adapter."""

import json
from pathlib import Path
import tempfile
import unittest

from import_draft import canonical, digest, migration_text, payload_sql, project, read_checked, unique


class DraftImportTests(unittest.TestCase):
    def test_migration_line_endings_preserve_historical_checksums(self):
        lf = b"BEGIN;\nSELECT 1;\nCOMMIT;\n"
        crlf = lf.replace(b"\n", b"\r\n")
        self.assertEqual(migration_text(lf), migration_text(crlf))
        for historical in (digest(lf), digest(crlf)):
            self.assertEqual(migration_text(lf, historical), migration_text(crlf, historical))
        with self.assertRaises(ValueError):
            migration_text(lf, digest(b"edited"))
        with self.assertRaises(ValueError):
            migration_text(b"BEGIN;\nSELECT 1;")

    def test_canonical_digest_ignores_object_key_order(self):
        a = canonical({"revision": "synthetic", "counts": [2, 5]})
        b = canonical({"counts": [2, 5], "revision": "synthetic"})
        self.assertEqual(digest(a), digest(b))
        self.assertNotEqual(digest(a), digest(canonical({"counts": [5, 2], "revision": "synthetic"})))

    def test_input_hash_and_manifest_path(self):
        with tempfile.TemporaryDirectory() as temporary:
            directory = Path(temporary)
            raw = b'{"synthetic":true}'
            (directory / "fixture.json").write_bytes(raw)
            self.assertEqual(read_checked(directory, "fixture.json", digest(raw)), {"synthetic": True})
            (directory / "fixture.json").write_bytes(b"{}")
            with self.assertRaisesRegex(ValueError, "Input hash mismatch"):
                read_checked(directory, "fixture.json", digest(raw))
            with self.assertRaisesRegex(ValueError, "escapes"):
                read_checked(directory, "../fixture.json", digest(raw))

    def test_sql_carries_data_as_hex_and_rejects_non_digest_predecessor(self):
        raw = canonical({"marker": "'; SELECT 2; --"})
        self.assertIn(raw.hex(), payload_sql(raw))
        self.assertNotIn("SELECT 2", payload_sql(raw))
        with self.assertRaises(ValueError):
            payload_sql(raw, "not a digest")

    def test_duplicate_identity_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            unique([{"id": "synthetic"}, {"id": "synthetic"}], "id")

    def test_record_inventory_mismatch_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Record inventory"):
            project({"records": {"synthetic": {}}}, {}, {}, {"records": []}, {"records": []}, {})

    def test_approval_private_and_reference_only_promotion_are_rejected(self):
        row = {
            "recordId": "synthetic", "assertedInOwl": False, "isExecutable": False,
            "publicationAllowed": False, "approvedRetrievalAllowed": False, "assessmentAllowed": False,
            "dataBoundary": "PUBLIC_KNOWLEDGE_DRAFT", "candidateClass": "ContextRecord",
            "workflowStatus": "DRAFT", "regulatoryApprovalStatus": "NOT_APPROVED",
            "reviewStatus": "PENDING_INDEPENDENT_REVIEW", "representation": "REFERENCE_ONLY",
        }
        raw = row | {"id": "synthetic", "recordType": "CONTEXTUAL_INFORMATION"}
        provenance = {"sources": [], "findings": []}
        uncertainty = {"holds": [], "issues": []}
        for change, message in [
            ({"isExecutable": True}, "execution"),
            ({"tenantBinding": "synthetic-tenant"}, "boundary"),
            ({"regulatoryApprovalStatus": "APPROVED"}, "boundary"),
            ({}, "disposition"),
        ]:
            with self.subTest(change=change), self.assertRaisesRegex(ValueError, message):
                project({"records": {"synthetic": {
                    "candidateClass": "ContextRecord", "disposition": "QUARANTINED_DRAFT_MAPPING",
                    "recordType": "CONTEXTUAL_INFORMATION", "version": "test",
                }}}, provenance, uncertainty, {"records": [row | change]},
                    {"records": [raw], "releaseId": "test"}, {"findingCoverage": []})


if __name__ == "__main__":
    unittest.main()
