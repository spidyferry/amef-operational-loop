import { Client as MinioClient } from "minio";
import { parseEnv } from "@/server/env";

let cachedClient: MinioClient | null = null;

export function getMinioClient(): MinioClient {
  if (cachedClient) return cachedClient;

  const env = parseEnv();
  cachedClient = new MinioClient({
    endPoint: env.MINIO_ENDPOINT,
    port: env.MINIO_PORT,
    useSSL: false,
    accessKey: env.MINIO_ACCESS_KEY,
    secretKey: env.MINIO_SECRET_KEY,
  });

  return cachedClient;
}

export async function checkMinioHealth(): Promise<boolean> {
  try {
    const env = parseEnv();
    const client = getMinioClient();
    await client.bucketExists(env.MINIO_BUCKET);
    return true;
  } catch {
    return false;
  }
}
