import { describe, it, expect } from "vitest";

/**
 * Integration test for MinIO connectivity.
 *
 * This test requires a running MinIO instance.
 * Run via Docker:
 *   docker compose up -d minio minio-init
 *   docker compose exec app npx vitest run --dir tests/integration
 *
 * Or locally with MINIO_* env vars set in .env
 */

const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT;

describe("MinIO integration", () => {
  it.skipIf(!MINIO_ENDPOINT)(
    "can connect to MinIO and check bucket",
    async () => {
      const { Client: MinioClient } = await import("minio");
      const env = {
        MINIO_ENDPOINT: process.env.MINIO_ENDPOINT || "localhost",
        MINIO_PORT: Number(process.env.MINIO_PORT) || 9000,
        MINIO_ACCESS_KEY: process.env.MINIO_ACCESS_KEY || "",
        MINIO_SECRET_KEY: process.env.MINIO_SECRET_KEY || "",
        MINIO_BUCKET: process.env.MINIO_BUCKET || "parkease",
      };

      const client = new MinioClient({
        endPoint: env.MINIO_ENDPOINT,
        port: env.MINIO_PORT,
        useSSL: false,
        accessKey: env.MINIO_ACCESS_KEY,
        secretKey: env.MINIO_SECRET_KEY,
      });

      const exists = await client.bucketExists(env.MINIO_BUCKET);
      expect(exists).toBe(true);
    },
  );
});
