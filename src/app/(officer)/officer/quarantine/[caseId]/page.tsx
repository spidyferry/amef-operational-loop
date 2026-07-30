import { quarantineService } from "@/modules/quarantine";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { caseId: string } }) {
  const tenant = await prisma.tenant.findFirst();
  const c = tenant
    ? await quarantineService.get(params.caseId, tenant.id, true)
    : null;
  if (!c) return <p>Case not found.</p>;
  const snap = c.snapshots[0]?.snapshot as any;
  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Quarantine Case</h1>
        <p className="text-sm text-muted-foreground">{c.id}</p>
      </header>
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Status</h2>
        <p>{c.status}</p>
        <p className="text-sm">Zone: {c.zoneId}</p>
        <p className="text-sm">
          Reference time: {c.referenceTime.toLocaleString()}
        </p>
      </section>
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Immutable initial snapshot</h2>
        <pre className="overflow-auto text-xs">
          {JSON.stringify(snap, null, 2)}
        </pre>
      </section>
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Timeline</h2>
        {c.transitions.map((t) => (
          <p key={t.id} className="text-sm">
            {t.transitionedAt.toLocaleString()} — {t.toStatus} {t.reason ?? ""}
          </p>
        ))}
      </section>
      <p className="text-sm text-muted-foreground">
        Quarantine does not determine truth, Candidate State, Estimate, or Safe
        Abstention.
      </p>
    </main>
  );
}
