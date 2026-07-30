import { PageHeader } from "@/components/page-header";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function FacilityDetail({
  params,
}: {
  params: { facilityId: string };
}) {
  const facility = await prisma.facility.findUnique({
    where: { id: params.facilityId },
    include: { zones: true },
  });
  if (!facility) return <p>Facility tidak ditemukan.</p>;
  return (
    <div className="space-y-6">
      <PageHeader
        title={facility.name}
        description={`${facility.code} · ${facility.timezone}`}
      />
      <div className="rounded-lg border p-4">
        <p>Status: {facility.lifecycleStatus}</p>
        <p>{facility.description}</p>
        <p>{facility.address ?? "Alamat belum diisi"}</p>
      </div>
      <div>
        <h2 className="text-lg font-semibold">Zones</h2>
        <ul className="mt-2 space-y-2">
          {facility.zones.map((z) => (
            <li key={z.id} className="rounded border p-3">
              <a href={`/admin/zones/${z.id}`}>{z.name}</a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
