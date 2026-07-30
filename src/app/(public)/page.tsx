"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  Layers,
  Building2,
  MapPin,
} from "lucide-react";

interface ReadyData {
  status: "ready" | "unready";
  checks: { database: boolean; minio: boolean; env: boolean };
  timestamp: string;
}

interface Facility {
  id: string;
  name: string;
  description: string | null;
}

export default function HomePage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState<ReadyData | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [facRes, readyRes] = await Promise.all([
          fetch("/api/public/facilities"),
          fetch("/api/health/ready"),
        ]);
        if (facRes.ok) {
          const data = await facRes.json();
          setFacilities(data.facilities ?? []);
        }
        if (readyRes.ok) {
          setReady(await readyRes.json());
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader
        title="ParkEase AMEF"
        description="Adaptive Multi-Evidence Framework — Reference Implementation"
      />

      <div className="mb-8 flex flex-wrap gap-2">
        <Badge variant="outline">Next.js</Badge>
        <Badge variant="outline">PostgreSQL</Badge>
        <Badge variant="outline">MinIO</Badge>
        <Badge variant="outline">Prisma</Badge>
        <Badge variant="outline">Docker</Badge>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base font-semibold">Liveness</CardTitle>
            <HeartPulse className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Process running
              </span>
              <Badge variant="success">ALIVE</Badge>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <a href="/api/health/live" target="_blank" rel="noreferrer">
                <Activity className="mr-2 h-4 w-4" />
                View Liveness Endpoint
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base font-semibold">Readiness</CardTitle>
            <ShieldCheck className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Dependencies healthy
              </span>
              <Badge variant={ready?.status === "ready" ? "success" : "error"}>
                {ready?.status === "ready" ? "READY" : "UNREADY"}
              </Badge>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <a href="/api/health/ready" target="_blank" rel="noreferrer">
                <Activity className="mr-2 h-4 w-4" />
                View Readiness Endpoint
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      <PageHeader
        title="Parking Facilities"
        description="Browse available parking facilities"
      />

      {loading ? (
        <LoadingState label="Loading facilities..." />
      ) : error ? (
        <ErrorState description="Could not load facilities. Please try again later." />
      ) : facilities.length === 0 ? (
        <Card className="bg-muted/30">
          <CardContent className="pt-6 text-center">
            <Building2 className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No facilities available.
            </p>
          </CardContent>
        </Card>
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

      <Card className="mt-8 bg-muted/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-5 w-5 text-primary" />
            Development Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            The AMEF Operational Engine is not yet built. Public pages display
            real facility and zone data from the database, but no operational
            availability estimates are available. Each zone shows the canonical
            empty state: NO_OPERATIONAL_RECORD.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
