"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import { Cpu } from "lucide-react";

interface Producer {
  id: string;
  name: string;
  producerType: string;
  currentRegistration: { status: string; registeredAt: string } | null;
}

export default function AdminProducersPage() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/producers").then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        setProducers(data.producers ?? []);
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading producers..." />;

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/admin" }, { label: "Producers" }]}
      />
      <PageHeader
        title="Producers"
        description="Registered observation producers"
      />

      {producers.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No producers"
          description="No producers have been registered."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {producers.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Cpu className="h-4 w-4 text-primary" />
                  {p.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Type: {p.producerType}
                </p>
                {p.currentRegistration && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Status: {p.currentRegistration.status}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
