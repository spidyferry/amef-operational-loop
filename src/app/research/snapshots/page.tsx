import { datasetService } from "@/modules/datasets";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const c = await requirePagePermission("dataset.read");
  const xs = await datasetService.listSnapshots(c.user.tenantId);
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Snapshots</h1>
      <p className="text-sm text-muted-foreground">
        Estimate labels are not Ground Truth. Safe Abstention has no Candidate
        State.
      </p>
      <div className="mt-4 space-y-3">
        {xs.map((s: any) => (
          <a
            className="block rounded border p-3"
            href={`/research/snapshots/${s.id}`}
            key={s.id}
          >
            <b>{s.type}</b> · {s.labelOrigin} · {s.qualityClass}
            <div>{s.candidateState ?? "No Candidate State"}</div>
          </a>
        ))}
      </div>
    </main>
  );
}
