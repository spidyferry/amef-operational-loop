import crypto from "node:crypto";
const secretKeys =
  /password|secret|token|api[-_]?key|authorization|cookie|precise.*location/i;
export function redact(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(redact);
  if (input && typeof input === "object")
    return Object.fromEntries(
      Object.entries(input as Record<string, unknown>).map(([k, v]) => [
        k,
        secretKeys.test(k) ? "[REDACTED]" : redact(v),
      ]),
    );
  return input;
}
export function logJson(entry: Record<string, unknown>) {
  process.stdout.write(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      service: process.env.SERVICE_NAME ?? "parkease",
      environment: process.env.NODE_ENV ?? "development",
      ...(redact(entry) as Record<string, unknown>),
    }) + "\n",
  );
}
const counters = new Map<string, number>();
export function metricInc(name: string, n = 1) {
  counters.set(name, (counters.get(name) ?? 0) + n);
}
export function prometheus() {
  return (
    [...counters].map(([k, v]) => `# TYPE ${k} counter\n${k} ${v}`).join("\n") +
    "\n"
  );
}
export function hash(value: unknown) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex");
}
