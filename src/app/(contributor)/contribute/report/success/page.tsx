"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
export default function Success() {
  const [o, setO] = useState<any>();
  useEffect(() => {
    const raw = sessionStorage.getItem("parkease-last-observation");
    if (raw) setO(JSON.parse(raw));
  }, []);
  return (
    <div>
      <PageHeader
        title="Laporan berhasil direkam"
        description="Observation telah melewati Technical Intake. Qualification dapat diproses setelahnya."
      />
      <Card>
        <CardContent className="space-y-2 pt-6 text-sm">
          <p>
            Observation: <strong>{o?.id ? `${o.id.slice(0, 8)}…` : "—"}</strong>
          </p>
          <p>
            Recorded time:{" "}
            {o?.recordedTime
              ? new Date(o.recordedTime).toLocaleString("id-ID")
              : "—"}
          </p>
          <p>
            Represented time:{" "}
            {o?.representedTime
              ? new Date(o.representedTime).toLocaleString("id-ID")
              : "—"}
          </p>
          <p>Status: Qualification pending atau belum tersedia.</p>
          <p>
            Kontribusi telah direkam tanpa klaim bahwa laporan ini setuju dengan
            sumber lain. Reward belum dihitung.
          </p>
          <div className="flex gap-2 pt-3">
            <Link
              className="rounded bg-primary px-3 py-2 text-primary-foreground"
              href="/contribute/history"
            >
              Lihat riwayat
            </Link>
            <Link
              className="rounded border px-3 py-2"
              href="/contribute/report"
            >
              Buat laporan lain
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
