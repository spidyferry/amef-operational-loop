"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import { MapPin } from "lucide-react";

interface Zone {
  id: string;
  stableKey: string;
  name: string;
  description: string | null;
}

export default function AdminZonesPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const facRes = await fetch("/api/admin/facilities");
        if (facRes.ok) {
          const facData = await facRes.json();
          const allZones: Zone[] = [];
          for (const f of facData.facilities ?? []) {
            try {
              const zr = await fetch(`/api/admin/facilities/${f.id}/zones`);
              if (zr.ok) {
                const zd = await zr.json();
                allZones.push(...(zd.zones ?? []));
              }
            } catch {
              /* skip */
            }
          }
          setZones(allZones);
        }
      } catch {
        /* skip */
      }
      setLoading(false);
    })();
  }, []);

  if (loading) return <LoadingState label="Loading zones..." />;

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/admin" }, { label: "Zones" }]}
      />
      <PageHeader
        title="Zones"
        description="All parking zones across facilities"
      />

      {zones.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No zones"
          description="No zones have been configured."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((z) => (
            <Card key={z.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4 text-primary" />
                  {z.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Key: {z.stableKey}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {z.description ?? "No description available."}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
