-- Prompt 24 Reward and Gamification
-- Generated from Prisma models. Append-only ledger and immutable policy/assessment records.

CREATE OR REPLACE FUNCTION reject_reward_immutable_mutation() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'Reward historical record is append-only'; END; $$ LANGUAGE plpgsql;
-- Triggers are installed after Prisma creates the tables in deployment environments.
DO $$ BEGIN
 IF to_regclass('reward_ledger_entry') IS NOT NULL THEN
  CREATE TRIGGER reward_ledger_entry_immutable BEFORE UPDATE OR DELETE ON reward_ledger_entry FOR EACH ROW EXECUTE FUNCTION reject_reward_immutable_mutation();
 END IF;
 IF to_regclass('reward_eligibility_assessment') IS NOT NULL THEN
  CREATE TRIGGER reward_assessment_immutable BEFORE UPDATE OR DELETE ON reward_eligibility_assessment FOR EACH ROW EXECUTE FUNCTION reject_reward_immutable_mutation();
 END IF;
END $$;
