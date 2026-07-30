import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const MIGRATION_DIR = join(
  __dirname,
  "..",
  "..",
  "prisma",
  "migrations",
  "20260726000000_domain_foundation",
);
const SCHEMA_PATH = join(__dirname, "..", "..", "prisma", "schema.prisma");

describe("Migration and schema validation", () => {
  it("migration file exists", () => {
    expect(existsSync(join(MIGRATION_DIR, "migration.sql"))).toBe(true);
  });

  it("migration creates all required tables", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    const requiredTables = [
      "tenant",
      "user",
      "role",
      "permission",
      "user_role",
      "role_permission",
      "facility",
      "parking_zone",
      "zone_version",
      "zone_capacity_version",
      "operational_mode_record",
      "producer",
      "producer_registration",
      "producer_credential_reference",
      "producer_scope",
      "artifact",
      "artifact_version",
      "artifact_storage_reference",
      "artifact_transformation",
      "configuration_item",
      "configuration_version",
      "configuration_approval",
      "configuration_activation",
      "configuration_bundle",
      "configuration_bundle_entry",
      "audit_event",
      "system_metadata",
      "migration_marker",
      "outbox_event",
      "outbox_delivery_attempt",
      "idempotency_record",
    ];
    for (const table of requiredTables) {
      expect(sql, `Migration should create table: ${table}`).toContain(
        `"${table}"`,
      );
    }
  });

  it("migration includes positive capacity CHECK constraint", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).toContain("zone_capacity_version_capacity_positive");
    expect(sql).toContain('CHECK ("capacity" > 0)');
  });

  it("migration includes operational mode CHECK constraint", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).toContain("operational_mode_record_mode_valid");
    expect(sql).toContain("OPEN");
    expect(sql).toContain("CLOSED");
    expect(sql).toContain("RESTRICTED");
    expect(sql).toContain("MAINTENANCE");
    expect(sql).toContain("UNKNOWN_OPERATIONAL_MODE");
  });

  it("migration includes producer type CHECK constraint", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).toContain("producer_producer_type_valid");
    expect(sql).toContain("HUMAN_CROWD");
    expect(sql).toContain("PARKING_OFFICER");
    expect(sql).toContain("MODEL_DEPLOYMENT");
  });

  it("migration includes configuration status CHECK constraint", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).toContain("configuration_version_status_valid");
    expect(sql).toContain("APPROVED");
    expect(sql).toContain("ACTIVE");
    expect(sql).toContain("SUPERSEDED");
  });

  it("migration includes non-negative artifact size CHECK constraint", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).toContain("artifact_version_size_bytes_non_negative");
  });

  it("migration does not contain S5", () => {
    const sql = readFileSync(join(MIGRATION_DIR, "migration.sql"), "utf-8");
    expect(sql).not.toMatch(/\bS5\b/);
  });

  it("schema uses UUID for all IDs", () => {
    const schema = readFileSync(SCHEMA_PATH, "utf-8");
    expect(schema).toContain("@db.Uuid");
  });

  it("schema uses timestamptz for temporal fields", () => {
    const schema = readFileSync(SCHEMA_PATH, "utf-8");
    expect(schema).toContain("@db.Timestamptz(3)");
  });
});
