import { prisma } from "@/server/db";
import { requireAuthenticatedPage } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const u = await requireAuthenticatedPage();
  const rows = await prisma.observation.findMany({
    where: { tenantId: u.user.tenantId, observationMode: "MODEL_INFERENCE" },
    include: {
      claims: true,
      qualificationRecords: { include: { evidence: true } },
    },
    orderBy: { recordedTime: "desc" },
    take: 100,
  });
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Model-Inference Observations</h1>
      {rows.map((o) => (
        <article className="rounded border p-4" key={o.id}>
          <b>{o.id.slice(0, 8)}</b>
          <div>Represented: {o.representedTime.toISOString()}</div>
          <div>Inference recorded: {o.recordedTime.toISOString()}</div>
          <div>Claims: {o.claims.length}</div>
          <div>
            Evidence links:{" "}
            {o.qualificationRecords.reduce(
              (n, q) => n + (q.evidence ? 1 : 0),
              0,
            )}
          </div>
        </article>
      ))}
    </main>
  );
}
