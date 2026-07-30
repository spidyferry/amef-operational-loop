import { z } from "zod";
const output = z.object({
  modelVersion: z.string(),
  occupiedCount: z.number().nonnegative(),
  modelConfidence: z.number().min(0).max(1),
  vehicleCounts: z.record(z.number().nonnegative()).optional(),
});
export interface CvAdapter {
  infer(input: {
    artifactId: string;
    downloadUrl: string;
    idempotencyKey: string;
  }): Promise<z.infer<typeof output>>;
}
export class RestCvAdapter implements CvAdapter {
  private failures = 0;
  private openUntil = 0;
  constructor(
    private endpoint: string,
    private timeoutMs = 5000,
    private authHeader?: string,
  ) {}
  async infer(input: any) {
    if (Date.now() < this.openUntil) throw new Error("CV_ADAPTER_CIRCUIT_OPEN");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const r = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(this.authHeader ? { authorization: this.authHeader } : {}),
        },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
      if (!r.ok) throw new Error(`CV adapter HTTP ${r.status}`);
      this.failures = 0;
      return output.parse(await r.json());
    } catch (e) {
      this.failures++;
      if (this.failures >= 3) this.openUntil = Date.now() + 30000;
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }
}
