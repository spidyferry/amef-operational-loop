"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { EmptyState } from "@/components/empty-state";
import { MapPin } from "lucide-react";

interface Zone {
  id: string;
  stableKey: string;
  name: string;
  description: string | null;
}

interface FacilityData {
  facility: { id: string; name: string; description: string | null };
  zones: Zone[];
}

export default function FacilityZonesPage() {
  const params = useParams<{ facilityId: string }>();
  const [data, setData] = useState<FacilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/public/facilities/${params.facilityId}`);
        if (res.ok) {
          setData(await res.json());
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [params.facilityId]);

  if (loading) return <LoadingState label="Loading zones..." />;
  if (error || !data) return <ErrorState title="Facility not found" />;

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
        title={`${data.facility.name} — Zones`}
        description="Browse parking zones in this facility"
      />

      {data.zones.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No zones available"
          description="This facility has no parking zones configured yet."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.zones.map((z) => (
            <Link
              key={z.id}
              href={`/facilities/${params.facilityId}/zones/${z.id}`}
            >
              <Card className="h-full transition-shadow hover:shadow-md">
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
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
