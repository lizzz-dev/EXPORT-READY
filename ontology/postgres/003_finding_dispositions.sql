-- Preserve finding-specific dispositions separately from record publication state.
BEGIN;
ALTER TABLE draft_quarantine.entity
    DROP CONSTRAINT entity_check,
    ADD CONSTRAINT entity_disposition_check CHECK (CASE
        WHEN kind = 'record' THEN
            coalesce(metadata->>'disposition' IN ('QUARANTINED_DRAFT_MAPPING','REFERENCE_ONLY')
                AND metadata->>'reviewStatus' = 'PENDING_INDEPENDENT_REVIEW', false)
        WHEN kind = 'finding' THEN coalesce(length(metadata->>'disposition') BETWEEN 1 AND 100, false)
        ELSE NOT metadata ? 'disposition' OR kind = 'hold'
    END);
COMMIT;
