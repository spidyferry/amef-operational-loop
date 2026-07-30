import Link from "next/link";
import { quarantineService } from "@/modules/quarantine";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function Page() {
  const tenant = await prisma.tenant.findFirst();
  const rows = tenant ? await quarantineService.list(tenant.id) : [];
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Quarantine Administration</h1>
      <p className="text-sm text-muted-foreground">
        Triage, assignment, validation, maintenance and resolution workflow.
      </p>
      {rows.map((c) => (
        <Link
          className="block rounded border p-3"
          href={`/officer/quarantine/${c.id}`}
          key={c.id}
        >
          {c.status} · {c.triggers.map((t) => t.triggerType).join(", ")}
        </Link>
      ))}
    </main>
  );
}
