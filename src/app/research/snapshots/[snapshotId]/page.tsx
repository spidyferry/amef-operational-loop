import { datasetService } from "@/modules/datasets";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page({
  params,
}: {
  params: { snapshotId: string };
}) {
  const c = await requirePagePermission("dataset.read");
  const s: any = await datasetService.getSnapshot(
    params.snapshotId,
    c.user.tenantId,
  );
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Snapshot Trace</h1>
      <pre className="mt-4 overflow-auto rounded border p-4 text-xs">
        {JSON.stringify(s, null, 2)}
      </pre>
    </main>
  );
}
