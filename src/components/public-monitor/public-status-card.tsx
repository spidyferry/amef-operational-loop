import Link from "next/link";
import { AlertTriangle, Clock3, MapPin, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CandidateStateBadge } from "@/components/candidate-state-badge";
import { OperationalModeBadge } from "@/components/operational-mode-badge";
import { StatusBadge } from "@/components/status-badge";

export function PublicStatusCard({
  facilityId,
  zone,
}: {
  facilityId: string;
  zone: any;
}) {
  const status = zone.status;
  const stale = status.presentation_status === "STALE";
  const unavailable = status.outcome_type === "SAFE_ABSTENTION";
  const noRecord = status.outcome_type === "NO_OPERATIONAL_RECORD";
  const technical = status.outcome_type === "PUBLICATION_TECHNICAL_FAILURE";
  return (
    <Card className="h-full" aria-label={`${zone.name} parking status`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between gap-2 text-base">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {zone.name}
          </span>
          <OperationalModeBadge mode={status.operational_mode as any} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <StatusBadge kind="info">{status.outcome_type}</StatusBadge>
          {stale && <StatusBadge kind="warning">STALE</StatusBadge>}
        </div>
        {status.candidate_state ? (
          <div className="space-y-2">
            <CandidateStateBadge state={status.candidate_state as any} />
            <p className="text-sm font-medium">
              {status.candidate_state_label}
            </p>
          </div>
        ) : technical ? (
          <p className="flex gap-2 text-sm">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Status tidak dapat dimuat karena gangguan teknis.
          </p>
        ) : unavailable ? (
          <p className="text-sm font-semibold">
            Unavailable — dasar bukti belum mencukupi.
          </p>
        ) : noRecord ? (
          <p className="text-sm">
            Belum ada hasil operasional AMEF untuk Zona ini.
          </p>
        ) : null}
        {stale && (
          <p className="flex gap-2 text-sm text-amber-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Informasi terakhir dapat tidak lagi mencerminkan kondisi saat ini.
          </p>
        )}
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock3 className="h-3.5 w-3.5" />
          {status.update_age_seconds == null
            ? "Belum diperbarui"
            : `Diperbarui ${status.update_age_seconds} detik lalu`}
        </p>
        {zone.capacity && (
          <p className="text-xs text-muted-foreground">
            Kapasitas: {zone.capacity.value} {zone.capacity.unit}
          </p>
        )}
        <Link
          className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
          href={`/facilities/${facilityId}/zones/${zone.id}`}
        >
          Lihat detail Zone
        </Link>
      </CardContent>
    </Card>
  );
}
