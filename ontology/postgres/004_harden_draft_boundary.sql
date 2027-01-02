BEGIN;
CREATE UNIQUE INDEX release_single_root ON draft_quarantine.release ((true)) WHERE predecessor IS NULL;

CREATE FUNCTION draft_quarantine.exact_keys(value jsonb, keys text[]) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = pg_catalog AS $$
    SELECT CASE WHEN jsonb_typeof(value) = 'object' THEN
        value ?& keys AND (value - keys) = '{}'::jsonb ELSE false END
$$;

CREATE FUNCTION draft_quarantine.validate_bundle(bundle jsonb) RETURNS void
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
    row jsonb;
    m jsonb;
    child jsonb;
    k text;
    field text;
    expected_class text;
    keys text[];
BEGIN
    IF NOT draft_quarantine.exact_keys(bundle, ARRAY['revision','inputManifest','entities','links'])
        OR jsonb_typeof(bundle->'revision') <> 'string'
        OR NOT coalesce(bundle->>'revision' ~ '^[A-Za-z0-9_.-]{1,100}$', false)
        OR jsonb_typeof(bundle->'inputManifest') <> 'string'
        OR NOT coalesce(bundle->>'inputManifest' ~ '^[a-f0-9]{64}$', false)
        OR jsonb_typeof(bundle->'entities') <> 'array' OR jsonb_typeof(bundle->'links') <> 'array'
    THEN RAISE EXCEPTION 'Invalid draft envelope' USING ERRCODE = '22023'; END IF;
    FOR row IN SELECT value FROM jsonb_array_elements(bundle->'entities') LOOP
        IF NOT draft_quarantine.exact_keys(row, ARRAY['kind','stable_id','version_id','metadata'])
        THEN RAISE EXCEPTION 'Invalid draft entity envelope' USING ERRCODE = '22023'; END IF;
        FOREACH field IN ARRAY ARRAY['kind','stable_id','version_id'] LOOP
            IF jsonb_typeof(row->field) <> 'string' OR row->>field !~ '^[A-Za-z0-9_.:%-]+$'
                OR length(row->>field) > 512
            THEN RAISE EXCEPTION 'Invalid draft identity' USING ERRCODE = '22023'; END IF;
        END LOOP;
        k := row->>'kind';
        m := row->'metadata';
        keys := CASE k
            WHEN 'record' THEN ARRAY['candidateClass','disposition','recordType','fieldStates','authorityCategory',
                                    'normativeForce','reviewStatus','verificationStatus','jurisdiction','evidence']
            WHEN 'source' THEN ARRAY['permittedUse','verificationStatus']
            WHEN 'capture' THEN ARRAY['captureIri','temporal']
            WHEN 'passage' THEN ARRAY['passageId']
            WHEN 'finding' THEN ARRAY['disposition']
            WHEN 'hold' THEN ARRAY['field','disposition','originalValueSha256']
            WHEN 'issue' THEN ARRAY['kind','epistemicState']
            WHEN 'iso' THEN ARRAY['edition','clause','referenceOnly']
            WHEN 'relationship' THEN ARRAY['predicate','status'] END;
        IF keys IS NULL OR NOT draft_quarantine.exact_keys(m,keys)
        THEN RAISE EXCEPTION 'Invalid draft metadata fields' USING ERRCODE = '22023'; END IF;
        FOREACH field IN ARRAY keys LOOP
            IF field NOT IN ('fieldStates','jurisdiction','evidence','temporal','referenceOnly') AND
                (jsonb_typeof(m->field) <> 'string' OR length(m->>field) NOT BETWEEN 1 AND 512)
            THEN RAISE EXCEPTION 'Invalid draft metadata scalar' USING ERRCODE = '22023'; END IF;
        END LOOP;
        IF k = 'record' THEN
            expected_class := CASE m->>'recordType'
                WHEN 'ADVISORY_GUIDANCE' THEN 'GuidanceRecord'
                WHEN 'BINDING_OBLIGATION' THEN 'ObligationCandidate'
                WHEN 'CLASSIFICATION_CRITERION' THEN 'ClassificationCriterionRecord'
                WHEN 'CONDITIONAL_OBLIGATION' THEN 'ConditionalObligationCandidate'
                WHEN 'CONTEXTUAL_INFORMATION' THEN 'ContextRecord'
                WHEN 'ENFORCEMENT_CONDITION' THEN 'EnforcementConditionRecord'
                WHEN 'ENGINEERING_RECOMMENDATION' THEN 'EngineeringRecommendation'
                WHEN 'EVIDENCE_REQUIREMENT' THEN 'EvidenceRequirementRecord'
                WHEN 'EXEMPTION' THEN 'ExemptionRecord' END;
            IF expected_class IS DISTINCT FROM m->>'candidateClass'
                OR (m->>'disposition') <> (CASE WHEN expected_class IN ('ContextRecord','EngineeringRecommendation')
                     THEN 'REFERENCE_ONLY' ELSE 'QUARANTINED_DRAFT_MAPPING' END)
                OR m->>'reviewStatus' <> 'PENDING_INDEPENDENT_REVIEW'
                OR m->>'authorityCategory' NOT IN ('BINDING_REGULATION','IMPORT_ALERT_GUIDANCE',
                    'OFFICIAL_CLASSIFICATION_DATABASE','OFFICIAL_GUIDANCE','OFFICIAL_PROCESS_INFORMATION','PROJECT_POLICY')
                OR m->>'normativeForce' NOT IN ('BINDING_IF_APPLICABLE','NONBINDING','PROJECT_POLICY',
                    'SOURCE_DERIVED_CRITERION','UNRESOLVED')
                OR m->>'verificationStatus' NOT IN ('PARTIAL_SOURCE_SUPPORT','PROJECT_CONTEXT_ONLY',
                    'SOURCE_TEXT_INSPECTED_DRAFT','UNRESOLVED_SOURCE_SUPPORT')
                OR jsonb_typeof(m->'jurisdiction') <> 'array'
                OR NOT draft_quarantine.exact_keys(m->'fieldStates', ARRAY['applicabilityConditions',
                    'enforcementConditions','exceptions','legallyRequiredEvidence','productApplicability',
                    'requiredAction','responsibleActor','suggestedSupportingEvidence'])
                OR NOT draft_quarantine.exact_keys(m->'evidence', ARRAY['guidanceRequestedEvidence',
                    'legallyRequiredEvidence','suggestedSupportingEvidence'])
            THEN RAISE EXCEPTION 'Ineligible draft record' USING ERRCODE = '22023'; END IF;
            IF jsonb_array_length(m->'jurisdiction') NOT BETWEEN 1 AND 2 OR EXISTS (
                SELECT FROM jsonb_array_elements(m->'jurisdiction') j WHERE j NOT IN ('"US"','"PK"')
            ) THEN RAISE EXCEPTION 'Invalid jurisdiction' USING ERRCODE = '22023'; END IF;
            IF EXISTS (SELECT FROM jsonb_each(m->'fieldStates') f WHERE f.value NOT IN
                       ('"KNOWN"','"UNKNOWN"','"UNRESOLVED"','"NOT_APPLICABLE"'))
            THEN RAISE EXCEPTION 'Invalid epistemic state' USING ERRCODE = '22023'; END IF;
            FOR field, child IN SELECT key,value FROM jsonb_each(m->'evidence') LOOP
                IF NOT draft_quarantine.exact_keys(child, ARRAY['class','state'])
                    OR child->>'class' IS DISTINCT FROM (CASE field WHEN 'guidanceRequestedEvidence' THEN
                       'GuidanceEvidenceExpectation' WHEN 'legallyRequiredEvidence' THEN 'LegalEvidenceExpectation'
                       ELSE 'SuggestedEvidenceExpectation' END)
                    OR child->'state' NOT IN ('"KNOWN"','"UNKNOWN"','"UNRESOLVED"','"NOT_APPLICABLE"')
                THEN RAISE EXCEPTION 'Invalid evidence metadata' USING ERRCODE = '22023'; END IF;
            END LOOP;
        ELSIF k = 'capture' THEN
            IF m->>'captureIri' !~ '^urn:exportready:ontology:version:[A-Za-z0-9_.:%-]+$'
                OR jsonb_typeof(m->'temporal') <> 'array'
            THEN RAISE EXCEPTION 'Invalid capture metadata' USING ERRCODE = '22023'; END IF;
            IF jsonb_array_length(m->'temporal') <> 5 OR (
                SELECT count(DISTINCT t->>'dateDimension') FROM jsonb_array_elements(m->'temporal') t
            ) <> 5 THEN RAISE EXCEPTION 'Incomplete temporal metadata' USING ERRCODE = '22023'; END IF;
            FOR child IN SELECT value FROM jsonb_array_elements(m->'temporal') LOOP
                IF NOT draft_quarantine.exact_keys(child,ARRAY['stableId','dateDimension','dateLexicalValue',
                       'datePrecision','epistemicState'])
                    OR jsonb_typeof(child->'stableId') <> 'string'
                    OR child->>'stableId' !~ '^[A-Za-z0-9_.:%-]+$'
                    OR child->'dateDimension' NOT IN ('"GUIDANCE_REVISION"','"PAGE_PUBLICATION"',
                        '"LIST_ENTRY_PUBLICATION"','"REGULATORY_EFFECTIVENESS"','"SOURCE_RETRIEVAL"')
                    OR child->'epistemicState' NOT IN ('"KNOWN"','"UNKNOWN"','"UNRESOLVED"','"NOT_APPLICABLE"')
                    OR (CASE WHEN child->>'epistemicState' = 'KNOWN' THEN
                         child->'datePrecision' <> '"day"' OR NOT coalesce(child->>'dateLexicalValue' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$',false)
                       ELSE child->'dateLexicalValue' <> 'null' OR child->'datePrecision' <> 'null' END)
                THEN RAISE EXCEPTION 'Invalid temporal field' USING ERRCODE = '22023'; END IF;
                IF child->>'epistemicState' = 'KNOWN' THEN PERFORM (child->>'dateLexicalValue')::date; END IF;
            END LOOP;
        ELSIF k = 'source' AND (m->>'permittedUse' NOT IN (
            'Owner-authorized project methodology and synthetic software validation receipts; never independent regulatory or translation approval. No private factory data or protected standard text.',
            'Short attributed public-source excerpts and independent draft summaries only; no protected ISO/ASTM text, no approved training or translation rights.')
            OR m->>'verificationStatus' NOT IN ('INACCESSIBLE','LOCATOR_ONLY','PROJECT_REFERENCE','TEXT_INSPECTED',
                'TEXT_INSPECTED_CURRENCY_LIMITED'))
            OR k = 'finding' AND m->>'disposition' NOT IN ('CONTEXT_ONLY','MAPPED','OUT_OF_SCOPE','UNRESOLVED')
            OR k = 'hold' AND (m->>'field' !~ '^[a-z_]{1,80}$' OR m->>'originalValueSha256' !~ '^[a-f0-9]{64}$'
                OR m->>'disposition' NOT IN ('CONTEXT_ONLY','QUALIFIED_REWRITE_REQUIRED','REDUNDANT',
                                             'SUPPORTED_DRAFT_RESTORATION','UNRESOLVED'))
            OR k = 'issue' AND (m->>'kind' NOT IN ('OVERLAP_PAIR','QUESTION') OR m->>'epistemicState' <> 'UNRESOLVED')
            OR k = 'iso' AND (m->'referenceOnly' <> 'true' OR m->>'edition' !~ '^ISO [0-9]+:[0-9]{4}$'
                              OR m->>'clause' !~ '^[0-9]+(\.[0-9]+)*$')
            OR k = 'relationship' AND (m->>'predicate' NOT IN ('DEPENDS_ON','EVIDENCE_FOR','EXCEPTION_TO','RELATED_TO')
                 OR m->>'status' <> 'PRESERVED_REGISTER_EDGE_PENDING_INDEPENDENT_REVIEW')
            OR k = 'passage' AND m->>'passageId' !~ '^[A-Za-z0-9_.:%-]+$'
        THEN RAISE EXCEPTION 'Ineligible draft metadata' USING ERRCODE = '22023'; END IF;
    END LOOP;
    FOR row IN SELECT value FROM jsonb_array_elements(bundle->'links') LOOP
        keys := ARRAY['kind','stable_id','subject_kind','subject_id','subject_version',
                      'object_kind','object_id','object_version'];
        IF NOT draft_quarantine.exact_keys(row,keys)
        THEN RAISE EXCEPTION 'Invalid draft link envelope' USING ERRCODE = '22023'; END IF;
        FOREACH field IN ARRAY keys LOOP
            IF jsonb_typeof(row->field) <> 'string' OR row->>field !~ '^[A-Za-z0-9_.:%-]+$'
                OR length(row->>field) > 512
            THEN RAISE EXCEPTION 'Invalid draft link value' USING ERRCODE = '22023'; END IF;
        END LOOP;
    END LOOP;
END;
$$;

ALTER FUNCTION draft_quarantine.import_bundle(text,text) RENAME TO import_validated_bundle;
REVOKE EXECUTE ON FUNCTION draft_quarantine.import_validated_bundle(text,text) FROM draft_importer;
CREATE FUNCTION draft_quarantine.import_bundle(payload text, expected_head text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
    checksum text := encode(sha256(convert_to(payload,'UTF8')), 'hex');
    bundle jsonb;
    result text;
BEGIN
    IF current_setting('transaction_isolation') <> 'read committed'
    THEN RAISE EXCEPTION 'Draft import supports READ COMMITTED only' USING ERRCODE = '0A000'; END IF;
    IF NOT EXISTS (SELECT FROM draft_quarantine.admission WHERE digest = checksum)
    THEN RAISE EXCEPTION 'Draft bundle is not admitted' USING ERRCODE = '42501'; END IF;
    IF NOT coalesce(payload IS JSON OBJECT WITH UNIQUE KEYS, false)
    THEN RAISE EXCEPTION 'Invalid or duplicate JSON keys' USING ERRCODE = '22023'; END IF;
    bundle := payload::jsonb;
    PERFORM draft_quarantine.validate_bundle(bundle);
    result := draft_quarantine.import_validated_bundle(payload, expected_head);
    IF EXISTS (
        SELECT FROM draft_quarantine.entity e
        CROSS JOIN (VALUES ('record','cites','subject',1,NULL::int),
            ('record','finding','subject',1,NULL), ('passage','contains','object',1,1),
            ('capture','source_version','object',1,1), ('source','source_version','subject',1,NULL),
            ('hold','hold_finding','subject',1,1), ('issue','issue_finding','subject',1,NULL),
            ('iso','iso','object',1,1), ('iso','iso_source','subject',1,1),
            ('relationship','edge_subject','subject',1,1), ('relationship','edge_object','subject',1,1)
        ) AS rule(entity_kind,link_kind,side,minimum,maximum)
        CROSS JOIN LATERAL (
            SELECT count(*) AS n FROM draft_quarantine.link l
            WHERE l.release_digest = checksum AND l.kind = rule.link_kind
            AND ((rule.side = 'subject' AND (l.subject_kind,l.subject_id,l.subject_version) = (e.kind,e.stable_id,e.version_id))
              OR (rule.side = 'object' AND (l.object_kind,l.object_id,l.object_version) = (e.kind,e.stable_id,e.version_id)))
        ) counts
        WHERE e.release_digest = checksum AND e.kind = rule.entity_kind
          AND (counts.n < rule.minimum OR counts.n > rule.maximum)
    ) THEN RAISE EXCEPTION 'Incomplete draft references' USING ERRCODE = '22023'; END IF;
    IF bundle->>'revision' = '3a.2' AND (
        (SELECT count(*) FROM draft_quarantine.entity WHERE release_digest = checksum) <> 367
        OR (SELECT count(*) FROM draft_quarantine.link WHERE release_digest = checksum) <> 1094
    ) THEN RAISE EXCEPTION 'Incomplete accepted release' USING ERRCODE = '22023'; END IF;
    RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION draft_quarantine.import_bundle(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION draft_quarantine.import_bundle(text,text) TO draft_importer;
REVOKE ALL ON FUNCTION draft_quarantine.validate_bundle(jsonb), draft_quarantine.exact_keys(jsonb,text[]) FROM PUBLIC;

CREATE FUNCTION draft_quarantine.reject_mutation() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
    RAISE EXCEPTION 'Quarantine history is append-only' USING ERRCODE = '55000';
END;
$$;
DO $$
DECLARE t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['release','entity','link','admission','migration'] LOOP
        EXECUTE format('CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON draft_quarantine.%I FOR EACH ROW EXECUTE FUNCTION draft_quarantine.reject_mutation()',t);
        EXECUTE format('CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON draft_quarantine.%I FOR EACH STATEMENT EXECUTE FUNCTION draft_quarantine.reject_mutation()',t);
    END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION draft_quarantine.reject_mutation() FROM PUBLIC;
REVOKE CONNECT, TEMP ON DATABASE postgres, template0, template1 FROM PUBLIC;
COMMIT;
