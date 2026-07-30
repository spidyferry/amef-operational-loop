import { requirePagePermission } from "@/modules/identity/application/page-guard";
import { learningService } from "@/modules/learning";
export default async function Page() {
  const c = await requirePagePermission("learning.execute");
  const rows = await learningService.listEpisodes(c.user.tenantId);
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Learning Administration</h1>
      <p>
        Authorized execution and approval oversight. Completed episodes are
        immutable; re-runs create new episodes.
      </p>
      <pre className="rounded border p-3 text-xs overflow-auto">
        {JSON.stringify(rows, null, 2)}
      </pre>
    </main>
  );
}
