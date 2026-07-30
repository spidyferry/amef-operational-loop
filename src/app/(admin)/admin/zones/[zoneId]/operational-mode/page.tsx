import { PageHeader } from "@/components/page-header";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { zoneId: string } }) {
  const zone = await prisma.parkingZone.findUnique({
    where: { id: params.zoneId },
    include: { operationalModes: { orderBy: { effectiveFrom: "desc" } } },
  });
  if (!zone) return <p>Zone tidak ditemukan.</p>;
  return (
    <div className="space-y-6">
      <PageHeader title="Operational Mode History" description={zone.name} />
      <p className="rounded border p-3">
        Operational Mode tidak menghasilkan Candidate State, Estimate, atau Safe
        Abstention.
      </p>
      <div className="space-y-3">
        {zone.operationalModes.map((r) => (
          <div key={r.id} className="rounded-lg border p-4">
            <strong>{r.mode}</strong>
            <span className="ml-3 rounded border px-2 py-1 text-xs">
              {r.lifecycle}
            </span>
            <p className="mt-2 text-sm">
              {r.reasonCode} · {r.sourceAuthority}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
