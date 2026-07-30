import { datasetService } from "@/modules/datasets";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const c = await requirePagePermission("dataset.read");
  const xs = await datasetService.listDatasets(c.user.tenantId);
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Datasets</h1>
      <div className="mt-4 space-y-3">
        {xs.map((d: any) => (
          <a
            className="block rounded border p-3"
            href={`/research/datasets/${d.id}`}
            key={d.id}
          >
            <b>{d.name}</b> · {d.purpose}
          </a>
        ))}
      </div>
    </main>
  );
}
