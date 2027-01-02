-- PostgreSQL ARE bounds cannot exceed 255. Keep length and grammar separate.
BEGIN;
ALTER TABLE draft_quarantine.entity
    DROP CONSTRAINT entity_stable_id_check,
    DROP CONSTRAINT entity_version_id_check,
    ADD CONSTRAINT entity_stable_id_check CHECK (length(stable_id) BETWEEN 1 AND 512 AND stable_id ~ '^[A-Za-z0-9_.:%-]+$'),
    ADD CONSTRAINT entity_version_id_check CHECK (length(version_id) BETWEEN 1 AND 512 AND version_id ~ '^[A-Za-z0-9_.:%-]+$');
ALTER TABLE draft_quarantine.link
    DROP CONSTRAINT link_stable_id_check,
    ADD CONSTRAINT link_stable_id_check CHECK (length(stable_id) BETWEEN 1 AND 512 AND stable_id ~ '^[A-Za-z0-9_.:%-]+$');
COMMIT;
