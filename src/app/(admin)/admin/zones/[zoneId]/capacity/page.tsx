import { PageHeader } from "@/components/page-header";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { zoneId: string } }) {
  const zone = await prisma.parkingZone.findUnique({
    where: { id: params.zoneId },
    include: { capacityVersions: { orderBy: { versionNumber: "desc" } } },
  });
  if (!zone) return <p>Zone tidak ditemukan.</p>;
  return (
    <div className="space-y-6">
      <PageHeader title="Capacity Version Timeline" description={zone.name} />
      <div className="space-y-3">
        {zone.capacityVersions.map((r) => (
          <div key={r.id} className="rounded-lg border p-4">
            <strong>
              {r.capacity.toString()} {r.capacityUnit}
            </strong>
            <span className="ml-3 rounded border px-2 py-1 text-xs">
              {r.lifecycle}
            </span>
            <p className="mt-2 text-sm">
              Effective: {r.effectiveFrom.toISOString()} —{" "}
              {r.effectiveUntil?.toISOString() ?? "open"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
