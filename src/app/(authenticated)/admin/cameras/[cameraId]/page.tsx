import { notFound } from "next/navigation";
import { cameraService } from "@/modules/cameras/application/camera-service";
import { requireAuthenticatedPage } from "@/modules/identity/application/page-guard";
export default async function Page({
  params,
}: {
  params: { cameraId: string };
}) {
  const u = await requireAuthenticatedPage();
  const c = await cameraService.get(params.cameraId, u.user.tenantId);
  if (!c) notFound();
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">{c.name}</h1>
      <dl className="grid gap-2">
        <div>
          <dt>Facility</dt>
          <dd>{c.facility.name}</dd>
        </div>
        <div>
          <dt>Privacy</dt>
          <dd>{c.privacyClassification}</dd>
        </div>
        <div>
          <dt>Active version</dt>
          <dd>{c.activeVersion?.versionNumber ?? "Not activated"}</dd>
        </div>
      </dl>
      <h2 className="text-xl font-semibold">Zone assignments</h2>
      {c.assignments.map((a) => (
        <div key={a.id}>
          {a.zone.name} · coverage {a.coverageFraction?.toString() ?? "unknown"}
        </div>
      ))}
      <h2 className="text-xl font-semibold">Health and clock</h2>
      {c.healthRecords.map((h) => (
        <div key={h.id}>
          {h.status} · {h.clockStatus} · drift {h.measuredDriftMs ?? "n/a"} ms
        </div>
      ))}
    </main>
  );
}
