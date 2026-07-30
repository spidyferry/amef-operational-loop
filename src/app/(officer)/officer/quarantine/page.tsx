import Link from "next/link";
import { quarantineService } from "@/modules/quarantine";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function Page() {
  const tenant = await prisma.tenant.findFirst();
  const rows = tenant ? await quarantineService.list(tenant.id) : [];
  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Quarantine Cases</h1>
        <p className="text-sm text-muted-foreground">
          External review workflow. Cases never set a parking state.
        </p>
      </header>
      {rows.length === 0 ? (
        <p>No active cases.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((c) => (
            <Link
              key={c.id}
              href={`/officer/quarantine/${c.id}`}
              className="block rounded-lg border p-4"
            >
              <div className="font-medium">{c.status}</div>
              <div className="text-sm text-muted-foreground">
                {c.triggers.map((t) => t.triggerType).join(", ")} ·{" "}
                {c.openedAt.toLocaleString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
