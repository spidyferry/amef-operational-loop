import { artifactService } from "@/modules/artifacts/application/artifact-service";
import { requireAuthenticatedPage } from "@/modules/identity/application/page-guard";
export default async function Page({
  params,
}: {
  params: { artifactId: string };
}) {
  const u = await requireAuthenticatedPage();
  const a = await artifactService.get(params.artifactId, u.user.tenantId);
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Artifact {a.id.slice(0, 8)}</h1>
      <p>
        Privacy: {a.privacyClass}; retention: {a.retentionStatus}
      </p>
      {a.versions.map((v) => (
        <section className="rounded border p-4" key={v.id}>
          <b>Version {v.versionNumber}</b>
          <div>
            {v.mediaType} · {v.sizeBytes.toString()} bytes
          </div>
          <div>Capture: {v.captureTime.toISOString()}</div>
          <div>
            Corrected capture: {v.correctedCaptureTime?.toISOString() ?? "none"}
          </div>
          <div>
            Hash: <code>{v.contentHash}</code>
          </div>
          <div>Availability: {v.availability}</div>
        </section>
      ))}
    </main>
  );
}
