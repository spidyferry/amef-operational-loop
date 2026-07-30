-- Prompt 23 quarantine workflow. Prisma schema is authoritative for tables/enums.
-- Immutable initial snapshots and historical resolutions.
CREATE OR REPLACE FUNCTION reject_quarantine_snapshot_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'Quarantine initial snapshots are immutable'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER quarantine_snapshot_immutable BEFORE UPDATE OR DELETE ON quarantine_case_snapshot
FOR EACH ROW EXECUTE FUNCTION reject_quarantine_snapshot_mutation();
CREATE OR REPLACE FUNCTION reject_quarantine_resolution_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'Quarantine resolutions are immutable'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER quarantine_resolution_immutable BEFORE UPDATE OR DELETE ON quarantine_resolution
FOR EACH ROW EXECUTE FUNCTION reject_quarantine_resolution_mutation();
CREATE UNIQUE INDEX quarantine_active_equivalent_case
ON quarantine_case(tenant_id,deduplication_key)
WHERE status IN ('OPEN','TRIAGED','UNDER_REVIEW','AWAITING_VALIDATION','AWAITING_MAINTENANCE','AWAITING_NEW_EVIDENCE');
