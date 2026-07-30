import { datasetService } from "@/modules/datasets";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page({
  params,
}: {
  params: { datasetId: string };
}) {
  const c = await requirePagePermission("dataset.read");
  const d: any = await datasetService.getDataset(
    params.datasetId,
    c.user.tenantId,
  );
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">{d?.name}</h1>
      {d?.versions.map((v: any) => (
        <a
          className="block rounded border p-3 mt-3"
          href={`/research/datasets/versions/${v.id}`}
          key={v.id}
        >
          Version {v.versionNumber} · {v.lifecycle}
        </a>
      ))}
    </main>
  );
}
