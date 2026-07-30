"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Search, SlidersHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { StatusBadge } from "@/components/status-badge";
import { usePublicStatus } from "@/components/public-monitor/use-public-status";

export default function FacilitiesPage() {
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("");
  const [outcome, setOutcome] = useState("");
  const [sort, setSort] = useState("name");
  const url = useMemo(() => {
    const q = new URLSearchParams({ page_size: "50", sort });
    if (search) q.set("search", search);
    if (mode) q.set("operational_mode", mode);
    if (outcome) q.set("outcome_type", outcome);
    return `/api/public/facilities?${q}`;
  }, [search, mode, outcome, sort]);
  const { data, error } = usePublicStatus<any>(url);
  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Facilities" }]}
      />
      <PageHeader
        title="Public Parking Monitor"
        description="Temukan Facility dan lihat status parkir tingkat Zone dari Current Status Projection."
      />
      <section
        className="mb-6 rounded-lg border bg-card p-4"
        aria-label="Facility search and filters"
      >
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <SlidersHorizontal className="h-4 w-4" />
          Cari dan filter
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-sm">
            <span className="mb-1 block">Nama Facility</span>
            <div className="flex items-center rounded-md border px-3">
              <Search className="h-4 w-4" />
              <input
                className="w-full bg-transparent p-2 outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari Facility"
              />
            </div>
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Operational Mode</span>
            <select
              className="w-full rounded-md border bg-background p-2"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="">Semua</option>
              {[
                "OPEN",
                "CLOSED",
                "RESTRICTED",
                "MAINTENANCE",
                "UNKNOWN_OPERATIONAL_MODE",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Current Status</span>
            <select
              className="w-full rounded-md border bg-background p-2"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
            >
              <option value="">Semua</option>
              {[
                "ESTIMATE",
                "SAFE_ABSTENTION",
                "NO_OPERATIONAL_RECORD",
                "PUBLICATION_TECHNICAL_FAILURE",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Urutkan</span>
            <select
              className="w-full rounded-md border bg-background p-2"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="name">Nama</option>
              <option value="freshness">Pembaruan terbaru</option>
              <option value="availability">Availability state</option>
            </select>
          </label>
        </div>
      </section>
      {!data && !error ? (
        <LoadingState label="Memuat Facility..." />
      ) : error && !data ? (
        <ErrorState description="Facility tidak dapat dimuat. Sistem akan mencoba kembali secara otomatis." />
      ) : data.facilities.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            Tidak ada Facility yang sesuai.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.facilities.map((f: any) => (
            <Link key={f.id} href={`/facilities/${f.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building2 className="h-4 w-4 text-primary" />
                    {f.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {f.description ?? "Tidak ada deskripsi."}
                  </p>
                  <p className="text-sm">{f.zone_count} Zone</p>
                  <div className="flex flex-wrap gap-2">
                    {f.operational_modes.map((v: string) => (
                      <StatusBadge key={v} kind="neutral">
                        {v}
                      </StatusBadge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Pembaruan terbaru:{" "}
                    {f.latest_update_age_seconds == null
                      ? "belum ada"
                      : `${f.latest_update_age_seconds} detik lalu`}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
      <aside className="mt-8 rounded-lg border bg-muted/30 p-4 text-sm">
        <strong>Keselamatan:</strong> Estimate bukan reservasi. Ketersediaan
        dapat berubah. Jangan menggunakan aplikasi secara aktif saat mengemudi.
      </aside>
    </div>
  );
}
