"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
export default function History() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/contributor/observations")
      .then((r) => r.json())
      .then((d) => setRows(d.observations ?? []))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div>
      <PageHeader
        title="Riwayat Kontribusi"
        description="Hanya Observation milik akun ini yang ditampilkan."
      />
      <Card>
        <CardHeader>
          <CardTitle>Observations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Memuat…</p>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Belum ada kontribusi"
              description="Buat laporan pertama tanpa data palsu."
            />
          ) : (
            <div className="space-y-3">
              {rows.map((o) => (
                <Link
                  key={o.id}
                  href={`/contribute/history/${o.id}`}
                  className="block rounded border p-3 hover:bg-muted"
                >
                  <div className="flex justify-between gap-3">
                    <strong>{o.observationMode}</strong>
                    <span>
                      {new Date(o.recordedTime).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {o.id.slice(0, 8)}… · {o.lifecycle}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
