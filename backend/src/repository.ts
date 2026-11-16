import type { Pool, QueryResultRow } from 'pg';

// Constant query shapes only; all caller values use PostgreSQL bind parameters.
const sources = `SELECT s.id, s.source_key, s.is_synthetic, v.id AS source_version_id,
  v.version_no, v.title, v.publisher, v.original_url, v.jurisdiction, v.authority_category,
  v.review_status, v.permitted_use, v.retrieved_at, v.publication_date, v.effective_date,
  v.unknown_dates_reason, v.last_verified_at, v.snapshot_sha256
  FROM kb.sources s JOIN LATERAL (
    SELECT * FROM kb.source_versions WHERE source_id = s.id ORDER BY version_no DESC LIMIT 1
  ) v ON true`;

const relationships = `SELECT r.id, r.relationship_key, r.is_synthetic,
  v.id AS relationship_version_id, v.version_no, p.predicate_key, p.id AS predicate_version_id,
  v.subject_version_id, sv.label AS subject_label, v.subject_kind,
  v.object_version_id, ov.label AS object_label, v.object_kind, v.rationale,
  v.applicability_notes, v.review_status, sec.id AS source_section_id,
  sec.section_key, sec.heading_path, sec.locator, sec.text_sha256,
  src.id AS source_version_id, src.version_no AS source_version_no, src.original_url,
  src.source_id, src.authority_category, src.review_status AS source_review_status
  FROM kb.relationships r JOIN kb.relationship_versions v ON v.relationship_id = r.id
  JOIN kb.predicate_versions p ON p.id = v.predicate_version_id
  JOIN kb.concept_versions sv ON sv.id = v.subject_version_id
  JOIN kb.concept_versions ov ON ov.id = v.object_version_id
  JOIN kb.source_sections sec ON sec.id = v.source_section_id
  JOIN kb.source_versions src ON src.id = sec.source_version_id`;

export type Page = { limit: number; offset: number };
export class KnowledgeRepository {
  constructor(private readonly pool: Pool) {}

  async healthy(): Promise<void> { await this.pool.query('SELECT 1'); }

  async sources(page: Page): Promise<QueryResultRow[]> {
    return (await this.pool.query(`${sources} ORDER BY s.id LIMIT $1 OFFSET $2`, [page.limit, page.offset])).rows;
  }

  async source(id: string): Promise<QueryResultRow | undefined> {
    return (await this.pool.query(`${sources} WHERE s.id = $1`, [id])).rows[0];
  }

  async sections(sourceId: string, page: Page): Promise<QueryResultRow[]> {
    return (await this.pool.query(`SELECT sec.id, sec.source_version_id, v.version_no,
      sec.section_key, sec.heading_path, sec.locator, sec.page_no, sec.section_text, sec.text_sha256,
      v.original_url, v.review_status, v.authority_category, v.snapshot_sha256
      FROM kb.source_sections sec JOIN kb.source_versions v ON v.id = sec.source_version_id
      WHERE v.source_id = $1 ORDER BY v.version_no, sec.section_key LIMIT $2 OFFSET $3`,
    [sourceId, page.limit, page.offset])).rows;
  }

  async concepts(page: Page): Promise<QueryResultRow[]> {
    return (await this.pool.query(`SELECT c.id, c.concept_key, c.kind, c.is_synthetic,
      v.id AS concept_version_id, v.version_no, v.label, v.definition, v.review_status,
      v.source_section_id FROM kb.concepts c JOIN kb.concept_versions v ON v.concept_id = c.id
      ORDER BY c.id, v.version_no LIMIT $1 OFFSET $2`, [page.limit, page.offset])).rows;
  }

  async relationships(page: Page): Promise<QueryResultRow[]> {
    return (await this.pool.query(`${relationships} ORDER BY r.id, v.version_no LIMIT $1 OFFSET $2`,
      [page.limit, page.offset])).rows;
  }

  async ontology(sourceId: string, page: Page): Promise<QueryResultRow[]> {
    return (await this.pool.query(`${relationships} WHERE src.source_id = $1
      ORDER BY src.version_no, r.id, v.version_no LIMIT $2 OFFSET $3`,
    [sourceId, page.limit, page.offset])).rows;
  }
}
