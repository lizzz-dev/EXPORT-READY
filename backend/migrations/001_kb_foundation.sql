-- SYNTHETIC-ONLY foundation. No approval, publication or execution path exists.
CREATE SCHEMA kb;
REVOKE ALL ON SCHEMA kb FROM PUBLIC;

CREATE TABLE kb.sources (
  id uuid PRIMARY KEY,
  source_key text NOT NULL UNIQUE CHECK (source_key ~ '^SYNTHETIC_[A-Z0-9_]+$'),
  is_synthetic boolean NOT NULL CHECK (is_synthetic),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE kb.source_versions (
  id uuid PRIMARY KEY,
  source_id uuid NOT NULL REFERENCES kb.sources(id) ON DELETE RESTRICT,
  version_no integer NOT NULL CHECK (version_no > 0),
  predecessor_id uuid,
  predecessor_no integer GENERATED ALWAYS AS (version_no - 1) STORED,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 500),
  publisher text NOT NULL CHECK (length(publisher) BETWEEN 1 AND 300),
  original_url text NOT NULL CHECK (original_url ~ '^https://example[.]invalid/'),
  jurisdiction text NOT NULL CHECK (jurisdiction = 'SYNTHETIC'),
  authority_category text NOT NULL CHECK (authority_category = 'internal_project_evaluation_policy'),
  publisher_version text,
  publication_date date,
  effective_date date,
  unknown_dates_reason text NOT NULL CHECK (length(unknown_dates_reason) BETWEEN 1 AND 1000),
  retrieved_at timestamptz NOT NULL,
  last_verified_at timestamptz CHECK (last_verified_at IS NULL),
  review_status text NOT NULL DEFAULT 'unverified' CHECK (review_status IN ('unverified', 'rejected')),
  permitted_use text NOT NULL CHECK (permitted_use = 'synthetic_fixture_only'),
  snapshot_text text NOT NULL CHECK (length(snapshot_text) BETWEEN 1 AND 100000),
  snapshot_sha256 text NOT NULL CHECK (snapshot_sha256 = encode(sha256(convert_to(snapshot_text, 'UTF8')), 'hex')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (source_id, version_no),
  UNIQUE (id, source_id, version_no),
  CHECK ((version_no = 1 AND predecessor_id IS NULL) OR (version_no > 1 AND predecessor_id IS NOT NULL)),
  FOREIGN KEY (predecessor_id, source_id, predecessor_no)
    REFERENCES kb.source_versions(id, source_id, version_no) ON DELETE RESTRICT
);

CREATE TABLE kb.source_sections (
  id uuid PRIMARY KEY,
  source_version_id uuid NOT NULL REFERENCES kb.source_versions(id) ON DELETE RESTRICT,
  section_key text NOT NULL CHECK (length(section_key) BETWEEN 1 AND 200),
  heading_path text NOT NULL CHECK (length(heading_path) BETWEEN 1 AND 1000),
  locator text NOT NULL CHECK (length(locator) BETWEEN 1 AND 1000),
  page_no integer CHECK (page_no > 0),
  section_text text NOT NULL CHECK (length(section_text) BETWEEN 1 AND 20000),
  text_sha256 text NOT NULL CHECK (text_sha256 = encode(sha256(convert_to(section_text, 'UTF8')), 'hex')),
  UNIQUE (source_version_id, section_key)
);

CREATE TABLE kb.concepts (
  id uuid PRIMARY KEY,
  concept_key text NOT NULL UNIQUE CHECK (concept_key ~ '^SYNTHETIC_[A-Z0-9_]+$'),
  kind text NOT NULL CHECK (kind IN ('device_category', 'intended_use', 'classification', 'actor_role',
    'manufacturing_process', 'qms_concept', 'evidence_kind', 'iso_clause_reference', 'import_alert',
    'pathway', 'applicability_condition', 'guidance_step', 'knowledge_term')),
  is_synthetic boolean NOT NULL CHECK (is_synthetic),
  UNIQUE (id, kind)
);

CREATE TABLE kb.concept_versions (
  id uuid PRIMARY KEY,
  concept_id uuid NOT NULL,
  kind text NOT NULL,
  version_no integer NOT NULL CHECK (version_no > 0),
  predecessor_id uuid,
  predecessor_no integer GENERATED ALWAYS AS (version_no - 1) STORED,
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 300),
  definition text NOT NULL CHECK (length(definition) BETWEEN 1 AND 5000),
  source_section_id uuid NOT NULL REFERENCES kb.source_sections(id) ON DELETE RESTRICT,
  review_status text NOT NULL DEFAULT 'unreviewed' CHECK (review_status = 'unreviewed'),
  UNIQUE (concept_id, version_no), UNIQUE (id, concept_id, version_no), UNIQUE (id, kind),
  FOREIGN KEY (concept_id, kind) REFERENCES kb.concepts(id, kind) ON DELETE RESTRICT,
  CHECK ((version_no = 1 AND predecessor_id IS NULL) OR (version_no > 1 AND predecessor_id IS NOT NULL)),
  FOREIGN KEY (predecessor_id, concept_id, predecessor_no)
    REFERENCES kb.concept_versions(id, concept_id, version_no) ON DELETE RESTRICT
);

CREATE TABLE kb.predicate_versions (
  id uuid PRIMARY KEY,
  predicate_key text NOT NULL CHECK (predicate_key ~ '^[A-Z][A-Z0-9_]+$'),
  version_no integer NOT NULL CHECK (version_no > 0),
  domain_kind text NOT NULL,
  range_kind text NOT NULL,
  explanation text NOT NULL CHECK (length(explanation) BETWEEN 1 AND 2000),
  is_executable boolean NOT NULL DEFAULT false CHECK (NOT is_executable),
  UNIQUE (predicate_key, version_no), UNIQUE (id, domain_kind, range_kind)
);

CREATE TABLE kb.relationships (
  id uuid PRIMARY KEY,
  relationship_key text NOT NULL UNIQUE CHECK (relationship_key ~ '^SYNTHETIC_[A-Z0-9_]+$'),
  is_synthetic boolean NOT NULL CHECK (is_synthetic)
);

CREATE TABLE kb.relationship_versions (
  id uuid PRIMARY KEY,
  relationship_id uuid NOT NULL REFERENCES kb.relationships(id) ON DELETE RESTRICT,
  version_no integer NOT NULL CHECK (version_no > 0),
  predecessor_id uuid,
  predecessor_no integer GENERATED ALWAYS AS (version_no - 1) STORED,
  subject_version_id uuid NOT NULL,
  subject_kind text NOT NULL,
  object_version_id uuid NOT NULL,
  object_kind text NOT NULL,
  predicate_version_id uuid NOT NULL,
  source_section_id uuid NOT NULL REFERENCES kb.source_sections(id) ON DELETE RESTRICT,
  rationale text NOT NULL CHECK (length(rationale) BETWEEN 1 AND 2000),
  applicability_notes text NOT NULL CHECK (length(applicability_notes) BETWEEN 1 AND 2000),
  review_status text NOT NULL DEFAULT 'unreviewed' CHECK (review_status = 'unreviewed'),
  UNIQUE (relationship_id, version_no), UNIQUE (id, relationship_id, version_no),
  CHECK (subject_version_id <> object_version_id),
  CHECK ((version_no = 1 AND predecessor_id IS NULL) OR (version_no > 1 AND predecessor_id IS NOT NULL)),
  FOREIGN KEY (predecessor_id, relationship_id, predecessor_no)
    REFERENCES kb.relationship_versions(id, relationship_id, version_no) ON DELETE RESTRICT,
  FOREIGN KEY (subject_version_id, subject_kind) REFERENCES kb.concept_versions(id, kind) ON DELETE RESTRICT,
  FOREIGN KEY (object_version_id, object_kind) REFERENCES kb.concept_versions(id, kind) ON DELETE RESTRICT,
  FOREIGN KEY (predicate_version_id, subject_kind, object_kind)
    REFERENCES kb.predicate_versions(id, domain_kind, range_kind) ON DELETE RESTRICT
);

CREATE TABLE kb.draft_rules (
  id uuid PRIMARY KEY,
  rule_key text NOT NULL UNIQUE CHECK (rule_key ~ '^SYNTHETIC_[A-Z0-9_]+$'),
  is_synthetic boolean NOT NULL CHECK (is_synthetic)
);

CREATE TABLE kb.draft_rule_versions (
  id uuid PRIMARY KEY,
  rule_id uuid NOT NULL REFERENCES kb.draft_rules(id) ON DELETE RESTRICT,
  version_no integer NOT NULL CHECK (version_no > 0),
  predecessor_id uuid,
  predecessor_no integer GENERATED ALWAYS AS (version_no - 1) STORED,
  interpretation text NOT NULL CHECK (length(interpretation) BETWEEN 1 AND 5000),
  applicability_notes text NOT NULL CHECK (length(applicability_notes) BETWEEN 1 AND 2000),
  evidence_notes text NOT NULL CHECK (length(evidence_notes) BETWEEN 1 AND 2000),
  uncertainty text NOT NULL CHECK (length(uncertainty) BETWEEN 1 AND 2000),
  author_ref text NOT NULL CHECK (author_ref ~ '^SYNTHETIC_'),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status = 'draft'),
  is_executable boolean NOT NULL DEFAULT false CHECK (NOT is_executable),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (rule_id, version_no), UNIQUE (id, rule_id, version_no),
  CHECK ((version_no = 1 AND predecessor_id IS NULL) OR (version_no > 1 AND predecessor_id IS NOT NULL)),
  FOREIGN KEY (predecessor_id, rule_id, predecessor_no)
    REFERENCES kb.draft_rule_versions(id, rule_id, version_no) ON DELETE RESTRICT
);

CREATE TABLE kb.rule_source_links (
  rule_version_id uuid NOT NULL REFERENCES kb.draft_rule_versions(id) ON DELETE RESTRICT,
  source_section_id uuid NOT NULL REFERENCES kb.source_sections(id) ON DELETE RESTRICT,
  supported_claim text NOT NULL CHECK (length(supported_claim) BETWEEN 1 AND 2000),
  PRIMARY KEY (rule_version_id, source_section_id)
);

CREATE TABLE kb.rule_review_events (
  id uuid PRIMARY KEY,
  rule_version_id uuid NOT NULL REFERENCES kb.draft_rule_versions(id) ON DELETE RESTRICT,
  review_status text NOT NULL CHECK (review_status IN ('draft', 'in_review', 'changes_requested', 'rejected')),
  actor_ref text NOT NULL CHECK (actor_ref ~ '^SYNTHETIC_'),
  rationale text NOT NULL CHECK (length(rationale) BETWEEN 1 AND 2000),
  recorded_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Stronger than the eventual published-version minimum: all captured payloads
-- are append-only. Corrections insert successors; review events append separately.
CREATE FUNCTION kb.reject_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'KB records are append-only' USING ERRCODE = '55000';
END;
$$;

DO $$
DECLARE table_name text;
BEGIN
  FOR table_name IN SELECT tablename FROM pg_tables WHERE schemaname = 'kb' LOOP
    EXECUTE format('CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON kb.%I FOR EACH ROW EXECUTE FUNCTION kb.reject_mutation()', table_name);
    EXECUTE format('CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON kb.%I FOR EACH STATEMENT EXECUTE FUNCTION kb.reject_mutation()', table_name);
  END LOOP;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'exportready_kb_reader') THEN
    CREATE ROLE exportready_kb_reader NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END;
$$;
REVOKE ALL ON ALL TABLES IN SCHEMA kb FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA kb FROM PUBLIC;
GRANT USAGE ON SCHEMA kb TO exportready_kb_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA kb TO exportready_kb_reader;

CREATE INDEX source_sections_version_idx ON kb.source_sections(source_version_id);
CREATE INDEX relationships_source_idx ON kb.relationship_versions(source_section_id);
CREATE INDEX rule_links_section_idx ON kb.rule_source_links(source_section_id);
