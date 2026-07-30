"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const states = [
  ["S1", "Sangat Longgar"],
  ["S2", "Masih Tersedia"],
  ["S3", "Padat tetapi Masih Dapat Diisi / Hampir Penuh"],
  ["S4", "Penuh"],
] as const;

type Facility = { id: string; name: string };
type Zone = { id: string; name: string; zoneVersions: { name: string }[] };
export default function ContributorReportPage() {
  const router = useRouter();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [facilityId, setFacilityId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [mode, setMode] = useState("CROWD_STATE_REPORT");
  const [state, setState] = useState("S2");
  const [occupied, setOccupied] = useState("0");
  const [available, setAvailable] = useState("0");
  const [context, setContext] = useState("CANNOT_DETERMINE");
  const [represented, setRepresented] = useState("now");
  const [customTime, setCustomTime] = useState("");
  const [association, setAssociation] = useState<any>(null);
  const [blind, setBlind] = useState(false);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/contributor/facilities")
      .then((r) => r.json())
      .then((d) => setFacilities(d.facilities ?? []));
    const draft = localStorage.getItem("parkease-contributor-draft");
    if (draft) {
      try {
        const d = JSON.parse(draft);
        setFacilityId(d.facilityId ?? "");
        setZoneId(d.zoneId ?? "");
        setMode(d.mode ?? "CROWD_STATE_REPORT");
        setState(d.state ?? "S2");
      } catch {}
    }
  }, []);
  useEffect(() => {
    if (!facilityId) return;
    fetch(`/api/contributor/facilities/${facilityId}/zones`)
      .then((r) => r.json())
      .then((d) => setZones(d.zones ?? []));
  }, [facilityId]);
  const representedTime = useMemo(() => {
    const now = Date.now();
    if (represented === "1m") return new Date(now - 60000).toISOString();
    if (represented === "5m") return new Date(now - 300000).toISOString();
    if (represented === "custom" && customTime)
      return new Date(customTime).toISOString();
    return new Date(now).toISOString();
  }, [represented, customTime]);
  function saveDraft() {
    localStorage.setItem(
      "parkease-contributor-draft",
      JSON.stringify({
        facilityId,
        zoneId,
        mode,
        state,
        occupied,
        available,
        context,
        represented,
        customTime,
        blind,
      }),
    );
  }
  async function assess(manual = false) {
    setError("");
    if (!facilityId || !zoneId) {
      setError("Pilih Facility dan Zone terlebih dahulu.");
      return;
    }
    if (manual) {
      const r = await fetch("/api/contributor/geofence/assess", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          facilityId,
          zoneId,
          manualSelection: true,
          evaluatedAt: new Date().toISOString(),
        }),
      });
      setAssociation((await r.json()).assessment);
      return;
    }
    if (!navigator.geolocation) {
      return assess(true);
    }
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const r = await fetch("/api/contributor/geofence/assess", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            facilityId,
            zoneId,
            latitude: p.coords.latitude,
            longitude: p.coords.longitude,
            accuracyMeters: p.coords.accuracy,
            permissionState: "granted",
            manualSelection: false,
            evaluatedAt: new Date().toISOString(),
          }),
        });
        setAssociation((await r.json()).assessment);
      },
      () => assess(true),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 30000 },
    );
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (moving) {
      setError(
        "Perangkat tampak bergerak. Simpan draft dan laporkan nanti saat aman.",
      );
      return;
    }
    if (!association) {
      setError("Lakukan asosiasi lokasi atau pilih fallback manual.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const zr = await fetch(`/api/contributor/facilities/${facilityId}/zones`);
      const zdata = await zr.json();
      const producer = zdata.producer;
      const claims: any[] = [];
      if (mode === "CROWD_STATE_REPORT")
        claims.push({
          type: "CANDIDATE_STATE",
          originalValue: state,
          normalizedValue: state,
          representedTime,
          provenance: { source: "CONTRIBUTOR_APP" },
        });
      else if (mode === "CROWD_COUNT_REPORT") {
        claims.push({
          type: "OCCUPIED_QUANTITY",
          originalValue: Number(occupied),
          normalizedValue: Number(occupied),
          unit: "VEHICLE",
          representedTime,
          uncertainty: { estimated: true },
          provenance: { source: "CONTRIBUTOR_APP" },
        });
        claims.push({
          type: "AVAILABLE_QUANTITY",
          originalValue: Number(available),
          normalizedValue: Number(available),
          unit: "VEHICLE",
          representedTime,
          uncertainty: { estimated: true },
          provenance: { source: "CONTRIBUTOR_APP" },
        });
      } else
        claims.push({
          type:
            context === "CANNOT_DETERMINE"
              ? "CANNOT_DETERMINE"
              : "VISIBILITY_OBSTRUCTION",
          originalValue: context,
          normalizedValue: context,
          representedTime,
          provenance: { source: "CONTRIBUTOR_APP" },
        });
      const payload = {
        ...producer,
        observationMode: mode,
        schemaVersion: "1.0",
        originalRepresentation: {
          reportMode: mode,
          associationResult: association.result,
          safetyDecision: "SAFE_TO_REPORT",
          offlineDraft: false,
        },
        facilityId,
        zoneId,
        representedTime,
        representedTimePrecision:
          represented === "now" ? "SECOND" : "APPROXIMATE",
        representedTimeUncertaintySeconds:
          represented === "5m" ? 60 : represented === "1m" ? 30 : undefined,
        submittedTime: new Date().toISOString(),
        purposeHints: ["CURRENT_OPERATIONAL_ESTIMATION"],
        artifactIds: [],
        contributorContext: {
          geofenceAssessmentId: association.id,
          safetyDecision: "SAFE_TO_REPORT",
          motionState: "STATIONARY_OR_UNKNOWN",
          source: "CONTRIBUTOR_APP",
          limitations: association.limitations ?? [],
        },
        exposure: {
          type: blind ? "BLIND_CONTRIBUTION" : "CONTEXTUAL_STATUS_EXPOSURE",
          exposedValue: { statusVisible: !blind },
          blindnessState: blind ? "BLIND" : "EXPOSED",
        },
        claims,
      };
      const key = crypto.randomUUID();
      const r = await fetch("/api/observations", {
        method: "POST",
        headers: { "content-type": "application/json", "idempotency-key": key },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Submission failed");
      localStorage.removeItem("parkease-contributor-draft");
      sessionStorage.setItem(
        "parkease-last-observation",
        JSON.stringify(d.observation),
      );
      router.push("/contribute/report/success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
      saveDraft();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <PageHeader
        title="Laporkan Kondisi Parkir"
        description="Semua laporan direkam sebagai Observation melalui Technical Intake."
      />
      <form onSubmit={submit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>1. Target dan keselamatan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="rounded-md border p-3 text-sm">
              <strong>Jangan gunakan aplikasi saat mengemudi.</strong> Tidak ada
              laporan yang lebih penting daripada keselamatan.
            </p>
            <label className="block text-sm">
              Facility
              <select
                className="mt-1 w-full rounded border p-2"
                value={facilityId}
                onChange={(e) => {
                  setFacilityId(e.target.value);
                  setZoneId("");
                }}
              >
                <option value="">Pilih Facility</option>
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Zone
              <select
                className="mt-1 w-full rounded border p-2"
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
              >
                <option value="">Pilih Zone</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded bg-primary px-3 py-2 text-primary-foreground"
                onClick={() => assess(false)}
              >
                Deteksi lokasi
              </button>
              <button
                type="button"
                className="rounded border px-3 py-2"
                onClick={() => assess(true)}
              >
                Pilih manual
              </button>
            </div>
            {association && (
              <p className="text-sm">
                Asosiasi: <strong>{association.result}</strong>
                {association.limitations?.length
                  ? ` — ${association.limitations.join(", ")}`
                  : ""}
              </p>
            )}
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={moving}
                onChange={(e) => setMoving(e.target.checked)}
              />{" "}
              Perangkat/kendaraan sedang bergerak
            </label>
            {moving && (
              <button
                type="button"
                className="rounded border px-3 py-2"
                onClick={saveDraft}
              >
                Laporkan nanti saat aman
              </button>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>2. Isi laporan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="block text-sm">
              Jenis laporan
              <select
                className="mt-1 w-full rounded border p-2"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="CROWD_STATE_REPORT">
                  Candidate-State Report
                </option>
                <option value="CROWD_COUNT_REPORT">Count Report</option>
                <option value="CROWD_CONTEXT_REPORT">Context Report</option>
              </select>
            </label>
            {mode === "CROWD_STATE_REPORT" && (
              <div className="grid gap-2 sm:grid-cols-2">
                {states.map(([v, l]) => (
                  <label key={v} className="rounded border p-3">
                    <input
                      type="radio"
                      name="state"
                      value={v}
                      checked={state === v}
                      onChange={() => setState(v)}
                    />{" "}
                    <strong>{v}</strong> — {l}
                  </label>
                ))}
              </div>
            )}
            {mode === "CROWD_COUNT_REPORT" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  Occupied
                  <input
                    min="0"
                    type="number"
                    className="mt-1 w-full rounded border p-2"
                    value={occupied}
                    onChange={(e) => setOccupied(e.target.value)}
                  />
                </label>
                <label>
                  Available
                  <input
                    min="0"
                    type="number"
                    className="mt-1 w-full rounded border p-2"
                    value={available}
                    onChange={(e) => setAvailable(e.target.value)}
                  />
                </label>
              </div>
            )}
            {mode === "CROWD_CONTEXT_REPORT" && (
              <select
                className="w-full rounded border p-2"
                value={context}
                onChange={(e) => setContext(e.target.value)}
              >
                <option value="VISIBILITY_OBSTRUCTION">
                  Visibility obstruction
                </option>
                <option value="RAIN">Rain</option>
                <option value="CAMERA_OBSTRUCTION">Camera obstruction</option>
                <option value="TEMPORARY_BLOCKAGE">Temporary blockage</option>
                <option value="UNUSUAL_QUEUE">Unusual queue</option>
                <option value="UNCLEAR_CONDITION">Unclear condition</option>
                <option value="CANNOT_DETERMINE">Cannot Determine</option>
              </select>
            )}
            <label className="block text-sm">
              Waktu kondisi
              <select
                className="mt-1 w-full rounded border p-2"
                value={represented}
                onChange={(e) => setRepresented(e.target.value)}
              >
                <option value="now">Sekarang</option>
                <option value="1m">Sekitar satu menit lalu</option>
                <option value="5m">Sekitar lima menit lalu</option>
                <option value="custom">Custom</option>
              </select>
            </label>
            {represented === "custom" && (
              <input
                type="datetime-local"
                className="w-full rounded border p-2"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
              />
            )}
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={blind}
                onChange={(e) => setBlind(e.target.checked)}
              />{" "}
              Blind contribution mode
            </label>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>3. Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              Facility:{" "}
              {facilities.find((f) => f.id === facilityId)?.name ?? "—"}
            </p>
            <p>Zone: {zones.find((z) => z.id === zoneId)?.name ?? "—"}</p>
            <p>Report type: {mode}</p>
            <p>Represented time: {representedTime}</p>
            <p>Association: {association?.result ?? "Belum dinilai"}</p>
            <p>Exposure: {blind ? "Blind" : "Contextual"}</p>
            <p className="text-muted-foreground">
              Koordinat presisi tidak disimpan oleh assessment ini. Koreksi
              kelak membuat Observation baru; original tetap historis.
            </p>
            {error && <p className="text-destructive">{error}</p>}
            <div className="flex gap-2">
              <button
                disabled={busy || moving}
                className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
              >
                {busy ? "Mengirim…" : "Kirim Observation"}
              </button>
              <button
                type="button"
                className="rounded border px-4 py-2"
                onClick={saveDraft}
              >
                Simpan draft lokal
              </button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
