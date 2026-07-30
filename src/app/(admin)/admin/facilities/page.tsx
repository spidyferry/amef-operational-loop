"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import { Building2, MapPin } from "lucide-react";

interface Facility {
  id: string;
  name: string;
  description: string | null;
}

export default function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/facilities").then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        setFacilities(data.facilities ?? []);
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading facilities..." />;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Facilities" },
        ]}
      />
      <PageHeader title="Facilities" description="Manage parking facilities" />

      {facilities.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No facilities"
          description="No facilities have been configured."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f) => (
            <Link key={f.id} href={`/facilities/${f.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building2 className="h-4 w-4 text-primary" />
                    {f.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {f.description ?? "No description available."}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-xs text-primary">
                    <MapPin className="h-3.5 w-3.5" />
                    View zones
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
