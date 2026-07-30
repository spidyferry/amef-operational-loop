import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  POSTGRES_DB: z.string().min(1).default("parkease"),
  POSTGRES_USER: z.string().min(1).default("parkease"),
  POSTGRES_PASSWORD: z.string().min(1, "POSTGRES_PASSWORD is required"),
  MINIO_ENDPOINT: z.string().min(1).default("localhost"),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_CONSOLE_PORT: z.coerce.number().default(9001),
  MINIO_ACCESS_KEY: z.string().min(1, "MINIO_ACCESS_KEY is required"),
  MINIO_SECRET_KEY: z.string().min(1, "MINIO_SECRET_KEY is required"),
  MINIO_BUCKET: z.string().min(1).default("parkease"),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required"),
  SEED_ADMIN_EMAIL: z.string().email().default("admin@parkease.local"),
  SEED_ADMIN_PASSWORD: z.string().min(1, "SEED_ADMIN_PASSWORD is required"),
  SEED_CONTRIBUTOR_EMAIL: z
    .string()
    .email()
    .default("contributor@parkease.local"),
  SEED_CONTRIBUTOR_PASSWORD: z
    .string()
    .min(1, "SEED_CONTRIBUTOR_PASSWORD is required"),
  SEED_OFFICER_EMAIL: z.string().email().default("officer@parkease.local"),
  SEED_OFFICER_PASSWORD: z.string().min(1, "SEED_OFFICER_PASSWORD is required"),
  SEED_RESEARCHER_EMAIL: z
    .string()
    .email()
    .default("researcher@parkease.local"),
  SEED_RESEARCHER_PASSWORD: z
    .string()
    .min(1, "SEED_RESEARCHER_PASSWORD is required"),
  SEED_CONFORMANCE_EMAIL: z
    .string()
    .email()
    .default("conformance@parkease.local"),
  SEED_CONFORMANCE_PASSWORD: z
    .string()
    .min(1, "SEED_CONFORMANCE_PASSWORD is required"),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(input: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(input);
  if (!result.success) {
    const errors = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Environment validation failed:\n${errors}`);
  }
  return result.data;
}

export function isValidEnv(input: NodeJS.ProcessEnv = process.env): boolean {
  return envSchema.safeParse(input).success;
}
