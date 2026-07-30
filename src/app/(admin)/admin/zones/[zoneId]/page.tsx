import { PageHeader } from "@/components/page-header";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function ZoneDetail({
  params,
}: {
  params: { zoneId: string };
}) {
  const z = await prisma.parkingZone.findUnique({
    where: { id: params.zoneId },
    include: {
      zoneVersions: { orderBy: { versionNumber: "desc" } },
      capacityVersions: { orderBy: { versionNumber: "desc" } },
      operationalModes: { orderBy: { effectiveFrom: "desc" } },
    },
  });
  if (!z) return <p>Zone tidak ditemukan.</p>;
  return (
    <div className="space-y-6">
      <PageHeader
        title={z.name}
        description={`Stable identity: ${z.stableKey}`}
      />
      <nav className="flex gap-4">
        <a href={`/admin/zones/${z.id}/versions`}>Versions</a>
        <a href={`/admin/zones/${z.id}/capacity`}>Capacity</a>
        <a href={`/admin/zones/${z.id}/operational-mode`}>Operational Mode</a>
      </nav>
      <p>Status lifecycle: {z.lifecycleStatus}</p>
      <p>AMEF status: NO_OPERATIONAL_RECORD</p>
    </div>
  );
}
