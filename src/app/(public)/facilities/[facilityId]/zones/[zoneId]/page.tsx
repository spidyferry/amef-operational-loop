"use client";
import { useParams } from "next/navigation";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { CandidateStateBadge } from "@/components/candidate-state-badge";
import { OperationalModeBadge } from "@/components/operational-mode-badge";
import { StatusBadge } from "@/components/status-badge";
import { usePublicStatus } from "@/components/public-monitor/use-public-status";
export default function ZonePage() {
  const p = useParams<{ facilityId: string; zoneId: string }>();
  const { data: x, error } = usePublicStatus<any>(
    `/api/public/facilities/${p.facilityId}/zones/${p.zoneId}/current-status`,
  );
  if (!x && !error) return <LoadingState label="Memuat status Zone..." />;
  if (!x)
    return (
      <ErrorState description="Status tidak dapat dimuat karena gangguan teknis." />
    );
  const stale = x.presentation_status === "STALE";
  const safe = x.outcome_type === "SAFE_ABSTENTION";
  const noRecord = x.outcome_type === "NO_OPERATIONAL_RECORD";
  const technical = x.outcome_type === "PUBLICATION_TECHNICAL_FAILURE";
  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Facilities", href: "/facilities" },
          { label: x.facility.name, href: `/facilities/${p.facilityId}` },
          { label: x.zone.name },
        ]}
      />
      <PageHeader title={x.zone.name} description={x.facility.name} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Current Parking Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge kind="info">{x.outcome_type}</StatusBadge>
              <StatusBadge
                kind={x.presentation_status === "STALE" ? "warning" : "neutral"}
              >
                {x.presentation_status}
              </StatusBadge>
              <OperationalModeBadge mode={x.operational_mode as any} />
            </div>
            {x.candidate_state && (
              <div>
                <CandidateStateBadge state={x.candidate_state as any} />
                <p className="mt-2 text-2xl font-bold">
                  {x.candidate_state} — {x.candidate_state_label}
                </p>
              </div>
            )}
            {safe && <p className="text-xl font-semibold">Unavailable</p>}
            {noRecord && (
              <p className="text-lg">
                Belum ada hasil operasional AMEF untuk Zona ini.
              </p>
            )}
            {technical && (
              <p className="flex gap-2 text-lg">
                <ShieldAlert />
                Status tidak dapat dimuat karena gangguan teknis.
              </p>
            )}
            {stale && (
              <p className="flex gap-2 rounded-md border p-3 text-sm">
                <AlertTriangle className="h-5 w-5" />
                Last known Candidate State ditampilkan, tetapi kondisi dapat
                telah berubah.
              </p>
            )}
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Reference Time</dt>
                <dd>
                  {x.reference_time
                    ? new Date(x.reference_time).toLocaleString("id-ID")
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Update age</dt>
                <dd>
                  {x.update_age_seconds == null
                    ? "—"
                    : `${x.update_age_seconds} detik`}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Estimate Confidence</dt>
                <dd>{x.confidence?.category ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Top-state support summary
                </dt>
                <dd>
                  {x.top_state_support == null
                    ? "—"
                    : Number(x.top_state_support).toFixed(3)}
                </dd>
              </div>
            </dl>
            {x.limitations?.length > 0 && (
              <div>
                <h3 className="font-semibold">Limitations</h3>
                <ul className="list-disc pl-5 text-sm">
                  {x.limitations.map((v: string) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Zone metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Zone Version: {x.zone.zone_version?.version_number ?? "—"}</p>
            <p>
              Capacity:{" "}
              {x.zone.capacity
                ? `${x.zone.capacity.value} ${x.zone.capacity.unit}`
                : "—"}
            </p>
            <p>Operational Mode: {x.operational_mode}</p>
            <p className="text-muted-foreground">
              Operational Mode selalu terpisah dari Candidate State.
            </p>
          </CardContent>
        </Card>
      </div>
      <aside className="mt-6 rounded-lg border bg-muted/30 p-4 text-sm">
        <strong>Interpretasi aman:</strong> Estimate bukan reservasi;
        ketersediaan dapat berubah. Safe Abstention berarti bukti belum cukup.
        Jangan gunakan aplikasi secara aktif saat mengemudi.
      </aside>
    </div>
  );
}
