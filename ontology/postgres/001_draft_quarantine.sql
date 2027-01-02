-- Applied only inside the isolated Sprint 3B database.
BEGIN;
REVOKE CONNECT, TEMP ON DATABASE exportready_draft_3b FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE ROLE draft_importer LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
CREATE ROLE draft_auditor LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
GRANT CONNECT ON DATABASE exportready_draft_3b TO draft_importer, draft_auditor;
CREATE SCHEMA draft_quarantine;
REVOKE ALL ON SCHEMA draft_quarantine FROM PUBLIC;
GRANT USAGE ON SCHEMA draft_quarantine TO draft_importer, draft_auditor;

CREATE TABLE draft_quarantine.admission (
    digest text PRIMARY KEY CHECK (digest ~ '^[a-f0-9]{64}$')
);
CREATE TABLE draft_quarantine.migration (
    name text PRIMARY KEY,
    checksum text NOT NULL CHECK (checksum ~ '^[a-f0-9]{64}$')
);

CREATE TABLE draft_quarantine.release (
    digest text PRIMARY KEY CHECK (digest ~ '^[a-f0-9]{64}$'),
    revision text UNIQUE NOT NULL,
    input_manifest text NOT NULL CHECK (input_manifest ~ '^[a-f0-9]{64}$'),
    predecessor text UNIQUE REFERENCES draft_quarantine.release(digest),
    imported_at timestamptz NOT NULL DEFAULT transaction_timestamp()
);

CREATE TABLE draft_quarantine.entity (
    release_digest text NOT NULL REFERENCES draft_quarantine.release(digest),
    kind text NOT NULL CHECK (kind IN ('record','source','capture','passage','finding','hold','issue','iso','relationship')),
    stable_id text NOT NULL CHECK (stable_id ~ '^[A-Za-z0-9_.:%-]{1,512}$'),
    version_id text NOT NULL CHECK (version_id ~ '^[A-Za-z0-9_.:%-]{1,512}$'),
    metadata jsonb NOT NULL CHECK (jsonb_typeof(metadata) = 'object'),
    workflow text NOT NULL DEFAULT 'DRAFT' CHECK (workflow = 'DRAFT'),
    approved boolean NOT NULL DEFAULT false CHECK (NOT approved),
    executable boolean NOT NULL DEFAULT false CHECK (NOT executable),
    content_digest text NOT NULL CHECK (content_digest ~ '^[a-f0-9]{64}$'),
    PRIMARY KEY (release_digest, kind, stable_id, version_id),
    CHECK (CASE WHEN kind = 'record' THEN
        metadata ? 'disposition' AND metadata->>'disposition' IN ('QUARANTINED_DRAFT_MAPPING','REFERENCE_ONLY')
        AND metadata->>'reviewStatus' = 'PENDING_INDEPENDENT_REVIEW'
        ELSE NOT metadata ? 'disposition' OR kind = 'hold' END)
);

CREATE TABLE draft_quarantine.link (
    release_digest text NOT NULL,
    kind text NOT NULL,
    stable_id text NOT NULL CHECK (stable_id ~ '^[A-Za-z0-9_.:%-]{1,512}$'),
    subject_kind text NOT NULL,
    subject_id text NOT NULL,
    subject_version text NOT NULL,
    object_kind text NOT NULL,
    object_id text NOT NULL,
    object_version text NOT NULL,
    PRIMARY KEY (release_digest, kind, stable_id),
    FOREIGN KEY (release_digest, subject_kind, subject_id, subject_version)
        REFERENCES draft_quarantine.entity(release_digest, kind, stable_id, version_id),
    FOREIGN KEY (release_digest, object_kind, object_id, object_version)
        REFERENCES draft_quarantine.entity(release_digest, kind, stable_id, version_id),
    CHECK ((kind, subject_kind, object_kind) IN (
        ('source_version','source','capture'), ('contains','capture','passage'),
        ('cites','record','passage'), ('finding','record','finding'), ('hold','record','hold'),
        ('issue','record','issue'), ('iso','record','iso'), ('iso_source','iso','capture'),
        ('edge_subject','relationship','record'), ('edge_object','relationship','record'),
        ('hold_finding','hold','finding'), ('issue_finding','issue','finding')))
);

CREATE FUNCTION draft_quarantine.import_bundle(payload text, expected_head text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
    bundle jsonb := payload::jsonb;
    checksum text := encode(sha256(convert_to(payload, 'UTF8')), 'hex');
    head text;
BEGIN
    IF NOT EXISTS (SELECT FROM draft_quarantine.admission WHERE digest = checksum) THEN
        RAISE EXCEPTION 'Draft bundle is not admitted' USING ERRCODE = '42501';
    END IF;
    PERFORM pg_advisory_xact_lock(38427155);
    IF EXISTS (SELECT FROM draft_quarantine.release WHERE digest = checksum) THEN
        RETURN 'UNCHANGED';
    END IF;
    SELECT r.digest INTO head FROM draft_quarantine.release r
        WHERE NOT EXISTS (SELECT FROM draft_quarantine.release child WHERE child.predecessor = r.digest);
    IF head IS DISTINCT FROM expected_head THEN
        RAISE EXCEPTION 'Draft release predecessor mismatch' USING ERRCODE = '40001';
    END IF;
    INSERT INTO draft_quarantine.release VALUES
        (checksum, bundle->>'revision', bundle->>'inputManifest', head, DEFAULT);
    INSERT INTO draft_quarantine.entity (release_digest, kind, stable_id, version_id, metadata, content_digest)
        SELECT checksum, e.kind, e.stable_id, e.version_id, e.metadata,
               encode(sha256(convert_to(e.metadata::text, 'UTF8')), 'hex')
        FROM jsonb_to_recordset(bundle->'entities')
            AS e(kind text, stable_id text, version_id text, metadata jsonb);
    IF NOT FOUND THEN RAISE EXCEPTION 'Empty release'; END IF;
    IF EXISTS (
        SELECT FROM draft_quarantine.entity current
        JOIN draft_quarantine.entity previous USING (kind, stable_id, version_id)
        WHERE current.release_digest = checksum AND previous.release_digest <> checksum
          AND previous.content_digest <> current.content_digest
    ) THEN RAISE EXCEPTION 'Draft entity version collision' USING ERRCODE = '23505'; END IF;
    INSERT INTO draft_quarantine.link
        SELECT checksum, l.kind, l.stable_id, l.subject_kind, l.subject_id, l.subject_version,
               l.object_kind, l.object_id, l.object_version
        FROM jsonb_to_recordset(bundle->'links') AS l(kind text, stable_id text, subject_kind text,
            subject_id text, subject_version text, object_kind text, object_id text, object_version text);
    RETURN 'IMPORTED';
END;
$$;
REVOKE ALL ON FUNCTION draft_quarantine.import_bundle(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION draft_quarantine.import_bundle(text,text) TO draft_importer;
GRANT SELECT ON draft_quarantine.release, draft_quarantine.entity,
    draft_quarantine.link, draft_quarantine.migration TO draft_auditor;
COMMIT;
