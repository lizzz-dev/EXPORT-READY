import type { Pool } from 'pg';
import { hash } from './migrations.js';

export const fixtureId = (n: number): string => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const fixture = {
  source: fixtureId(1), sourceVersion: fixtureId(2), section: fixtureId(3),
  product: fixtureId(4), classification: fixtureId(5), productVersion: fixtureId(6),
  classificationVersion: fixtureId(7), predicate: fixtureId(8), relationship: fixtureId(9),
  relationshipVersion: fixtureId(10), rule: fixtureId(11), ruleVersion: fixtureId(12),
  review: fixtureId(13), evidence: fixtureId(14), evidenceVersion: fixtureId(15),
  text: 'SYNTHETIC test passage. A fictional product has a fictional category. This is not FDA guidance or a legal requirement.',
};

export async function seedSynthetic(pool: Pool): Promise<void> {
  const client = await pool.connect();
  const insert = (sql: string, values: unknown[]) => client.query(sql, values);
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(187301, 2)');
    await insert(`INSERT INTO kb.sources(id, source_key, is_synthetic)
      VALUES ($1, 'SYNTHETIC_SOURCE', true) ON CONFLICT DO NOTHING`, [fixture.source]);
    await insert(`INSERT INTO kb.source_versions(id, source_id, version_no, title, publisher, original_url,
      jurisdiction, authority_category, unknown_dates_reason, retrieved_at, permitted_use, snapshot_text, snapshot_sha256)
      VALUES ($1, $2, 1, 'SYNTHETIC source for software tests', 'SYNTHETIC ExportReady fixture',
      'https://example.invalid/exportready/synthetic', 'SYNTHETIC', 'internal_project_evaluation_policy',
      'Synthetic fixture has no legal publication or effective date', '2026-11-15T00:00:00Z',
      'synthetic_fixture_only', $3, $4) ON CONFLICT DO NOTHING`,
    [fixture.sourceVersion, fixture.source, fixture.text, hash(fixture.text)]);
    await insert(`INSERT INTO kb.source_sections(id, source_version_id, section_key, heading_path, locator, section_text, text_sha256)
      VALUES ($1, $2, 'SYNTHETIC_SECTION_1', 'Synthetic / Example', 'paragraph 1', $3, $4) ON CONFLICT DO NOTHING`,
    [fixture.section, fixture.sourceVersion, fixture.text, hash(fixture.text)]);
    for (const [id, key, kind, versionId, label] of [
      [fixture.product, 'SYNTHETIC_PRODUCT', 'device_category', fixture.productVersion, 'SYNTHETIC product'],
      [fixture.classification, 'SYNTHETIC_CLASS', 'classification', fixture.classificationVersion, 'SYNTHETIC classification'],
      [fixture.evidence, 'SYNTHETIC_EVIDENCE', 'evidence_kind', fixture.evidenceVersion, 'SYNTHETIC document kind'],
    ]) {
      await insert(`INSERT INTO kb.concepts(id, concept_key, kind, is_synthetic)
        VALUES ($1, $2, $3, true) ON CONFLICT DO NOTHING`, [id, key, kind]);
      await insert(`INSERT INTO kb.concept_versions(id, concept_id, kind, version_no, label, definition, source_section_id)
        VALUES ($1, $2, $3, 1, $4, 'SYNTHETIC definition with no legal applicability', $5) ON CONFLICT DO NOTHING`,
      [versionId, id, kind, label, fixture.section]);
    }
    await insert(`INSERT INTO kb.predicate_versions(id, predicate_key, version_no, domain_kind, range_kind, explanation)
      VALUES ($1, 'PRODUCT_HAS_CLASSIFICATION', 1, 'device_category', 'classification',
      'SYNTHETIC symbolic association only; no legal inference') ON CONFLICT DO NOTHING`, [fixture.predicate]);
    await insert(`INSERT INTO kb.relationships(id, relationship_key, is_synthetic)
      VALUES ($1, 'SYNTHETIC_PRODUCT_CLASS', true) ON CONFLICT DO NOTHING`, [fixture.relationship]);
    await insert(`INSERT INTO kb.relationship_versions(id, relationship_id, version_no, subject_version_id,
      subject_kind, object_version_id, object_kind, predicate_version_id, source_section_id, rationale, applicability_notes)
      VALUES ($1, $2, 1, $3, 'device_category', $4, 'classification', $5, $6,
      'SYNTHETIC source-to-ontology traversal', 'Unreviewed synthetic example, not product applicability') ON CONFLICT DO NOTHING`,
    [fixture.relationshipVersion, fixture.relationship, fixture.productVersion, fixture.classificationVersion,
      fixture.predicate, fixture.section]);
    await insert(`INSERT INTO kb.draft_rules(id, rule_key, is_synthetic)
      VALUES ($1, 'SYNTHETIC_RULE', true) ON CONFLICT DO NOTHING`, [fixture.rule]);
    await insert(`INSERT INTO kb.draft_rule_versions(id, rule_id, version_no, interpretation,
      applicability_notes, evidence_notes, uncertainty, author_ref)
      VALUES ($1, $2, 1, 'SYNTHETIC pretend document check; not an FDA obligation',
      'No real product applicability', 'SYNTHETIC document placeholder',
      'No regulatory validation; must never execute', 'SYNTHETIC_AUTHOR') ON CONFLICT DO NOTHING`,
    [fixture.ruleVersion, fixture.rule]);
    await insert(`INSERT INTO kb.rule_source_links(rule_version_id, source_section_id, supported_claim)
      VALUES ($1, $2, 'SYNTHETIC test mapping only') ON CONFLICT DO NOTHING`, [fixture.ruleVersion, fixture.section]);
    await insert(`INSERT INTO kb.rule_review_events(id, rule_version_id, review_status, actor_ref, rationale)
      VALUES ($1, $2, 'draft', 'SYNTHETIC_AUTHOR', 'Software fixture; not reviewed or approved') ON CONFLICT DO NOTHING`,
    [fixture.review, fixture.ruleVersion]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK'); throw error;
  } finally { client.release(); }
}
