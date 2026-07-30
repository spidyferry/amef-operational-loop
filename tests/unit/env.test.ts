import { describe, it, expect } from "vitest";
import { parseEnv, isValidEnv } from "@/server/env";

const validEnv: Record<string, string> = {
  NODE_ENV: "development",
  APP_URL: "http://localhost:3000",
  PORT: "3000",
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
  POSTGRES_DB: "parkease",
  POSTGRES_USER: "parkease",
  POSTGRES_PASSWORD: "test_password",
  MINIO_ENDPOINT: "localhost",
  MINIO_PORT: "9000",
  MINIO_CONSOLE_PORT: "9001",
  MINIO_ACCESS_KEY: "access_key",
  MINIO_SECRET_KEY: "secret_key",
  MINIO_BUCKET: "parkease",
  AUTH_SECRET: "test_secret",
  SEED_ADMIN_EMAIL: "admin@parkease.local",
  SEED_ADMIN_PASSWORD: "admin_password",
  SEED_CONTRIBUTOR_EMAIL: "contributor@parkease.local",
  SEED_CONTRIBUTOR_PASSWORD: "contributor_password",
  SEED_OFFICER_EMAIL: "officer@parkease.local",
  SEED_OFFICER_PASSWORD: "officer_password",
  SEED_RESEARCHER_EMAIL: "researcher@parkease.local",
  SEED_RESEARCHER_PASSWORD: "researcher_password",
  SEED_CONFORMANCE_EMAIL: "conformance@parkease.local",
  SEED_CONFORMANCE_PASSWORD: "conformance_password",
};

describe("parseEnv", () => {
  it("parses a valid environment", () => {
    const env = parseEnv(validEnv as NodeJS.ProcessEnv);
    expect(env.NODE_ENV).toBe("development");
    expect(env.PORT).toBe(3000);
    expect(env.MINIO_PORT).toBe(9000);
  });

  it("applies defaults for optional fields", () => {
    const minimal: Record<string, string> = { ...validEnv };
    delete minimal.NODE_ENV;
    delete minimal.APP_URL;
    delete minimal.PORT;
    const env = parseEnv(minimal as NodeJS.ProcessEnv);
    expect(env.NODE_ENV).toBe("development");
    expect(env.APP_URL).toBe("http://localhost:3000");
    expect(env.PORT).toBe(3000);
  });

  it("throws on missing required fields", () => {
    const invalid: Record<string, string> = { ...validEnv };
    delete invalid.DATABASE_URL;
    expect(() => parseEnv(invalid as NodeJS.ProcessEnv)).toThrow();
  });

  it("throws on invalid APP_URL", () => {
    const invalid: Record<string, string> = {
      ...validEnv,
      APP_URL: "not-a-url",
    };
    expect(() => parseEnv(invalid as NodeJS.ProcessEnv)).toThrow();
  });

  it("throws on invalid SEED_ADMIN_EMAIL", () => {
    const invalid: Record<string, string> = {
      ...validEnv,
      SEED_ADMIN_EMAIL: "not-an-email",
    };
    expect(() => parseEnv(invalid as NodeJS.ProcessEnv)).toThrow();
  });
});

describe("isValidEnv", () => {
  it("returns true for valid environment", () => {
    expect(isValidEnv(validEnv as NodeJS.ProcessEnv)).toBe(true);
  });

  it("returns false for invalid environment", () => {
    const invalid: Record<string, string> = { ...validEnv };
    delete invalid.AUTH_SECRET;
    expect(isValidEnv(invalid as NodeJS.ProcessEnv)).toBe(false);
  });
});
