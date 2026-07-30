"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { Server, Database, HardDrive, Info } from "lucide-react";

interface HealthData {
  status: string;
  checks: { database: boolean; minio: boolean; env: boolean };
  timestamp: string;
}

export default function AdminSystemPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/health/ready").then(async (res) => {
      if (res.ok) {
        setHealth(await res.json());
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading system info..." />;

  const appVersion =
    process.env.NODE_ENV === "production" ? "production" : "development";

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/admin" }, { label: "System" }]}
      />
      <PageHeader
        title="System"
        description="Application and infrastructure status"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              Application Version
            </CardTitle>
            <Info className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">{appVersion}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Release: placeholder
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">Environment</CardTitle>
            <Server className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">
              {process.env.NODE_ENV ?? "unknown"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              Database Readiness
            </CardTitle>
            <Database className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <span
              className={`text-sm font-semibold ${health?.checks.database ? "text-success" : "text-error"}`}
            >
              {health?.checks.database ? "READY" : "UNREADY"}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              MinIO Readiness
            </CardTitle>
            <HardDrive className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <span
              className={`text-sm font-semibold ${health?.checks.minio ? "text-success" : "text-error"}`}
            >
              {health?.checks.minio ? "READY" : "UNREADY"}
            </span>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Migration Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Migrations applied: 20260724000000_init,
            20260725000000_outbox_idempotency, 20260726000000_domain_foundation,
            20260727000000_auth_rbac
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Connection strings and secrets are not displayed for security
            reasons.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
