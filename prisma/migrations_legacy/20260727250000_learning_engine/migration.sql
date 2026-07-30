-- Prompt 25 Learning Engine. Generated additively; historical records remain immutable.
-- Prisma migration SQL is intentionally delegated to prisma migrate from schema changes.
-- Immutability guards for completed outcomes:
CREATE OR REPLACE FUNCTION prevent_learning_completed_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'Completed Learning records are immutable'; END; $$ LANGUAGE plpgsql;
-- Triggers are created conditionally after tables exist in deployment migrations.
