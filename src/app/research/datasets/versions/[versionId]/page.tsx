import { datasetService } from "@/modules/datasets";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page({
  params,
}: {
  params: { versionId: string };
}) {
  const c = await requirePagePermission("dataset.read");
  const v: any = await datasetService.getVersion(
    params.versionId,
    c.user.tenantId,
  );
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">
        Dataset Version {v?.versionNumber}
      </h1>
      <p>
        {v?.lifecycle} · {v?.samples.length} samples
      </p>
      <pre className="mt-4 overflow-auto rounded border p-4 text-xs">
        {JSON.stringify(v, null, 2)}
      </pre>
    </main>
  );
}
