"use client";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { PublicStatusCard } from "@/components/public-monitor/public-status-card";
import { FacilityMap } from "@/components/public-monitor/facility-map";
import { usePublicStatus } from "@/components/public-monitor/use-public-status";
export default function FacilityDetailPage() {
  const p = useParams<{ facilityId: string }>();
  const { data, error } = usePublicStatus<any>(
    `/api/public/facilities/${p.facilityId}`,
  );
  if (!data && !error) return <LoadingState label="Memuat Facility..." />;
  if (!data) return <ErrorState title="Facility tidak ditemukan" />;
  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Facilities", href: "/facilities" },
          { label: data.facility.name },
        ]}
      />
      <PageHeader
        title={data.facility.name}
        description={data.facility.description ?? undefined}
      />
      {data.facility.address && (
        <p className="mb-4 text-sm text-muted-foreground">
          {data.facility.address}
        </p>
      )}
      <section aria-labelledby="facility-map-heading" className="mb-8">
        <h2 id="facility-map-heading" className="mb-3 text-lg font-semibold">
          Peta/diagram Facility
        </h2>
        <FacilityMap facilityId={p.facilityId} zones={data.zones} />
      </section>
      <section aria-labelledby="zone-list-heading">
        <h2 id="zone-list-heading" className="mb-4 text-lg font-semibold">
          Parking Zones
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.zones.map((z: any) => (
            <PublicStatusCard key={z.id} facilityId={p.facilityId} zone={z} />
          ))}
        </div>
      </section>
      <aside className="mt-8 rounded-lg border bg-muted/30 p-4 text-sm">
        Safe Abstention berarti sistem belum memiliki dasar cukup. Closed adalah
        Operational Mode, bukan occupancy state.
      </aside>
    </div>
  );
}
