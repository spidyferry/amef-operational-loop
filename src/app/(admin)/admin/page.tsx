"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import {
  Building2,
  MapPin,
  Cpu,
  Users,
  Settings,
  Activity,
} from "lucide-react";

interface SessionUser {
  authenticated: boolean;
  user?: {
    id: string;
    email: string;
    displayName: string;
    roles: string[];
    permissions: string[];
  };
}

interface DashboardStats {
  facilities: number;
  zones: number;
  producers: number;
  users: number;
  activeConfig: number;
  serviceReady: boolean;
}

export default function AdminDashboard() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [sessRes, facRes, zoneRes, prodRes, userRes, configRes, readyRes] =
        await Promise.all([
          fetch("/api/auth/session"),
          fetch("/api/admin/facilities"),
          fetch("/api/admin/tenants"),
          fetch("/api/admin/producers"),
          fetch("/api/admin/users"),
          fetch("/api/admin/configuration"),
          fetch("/api/health/ready"),
        ]);

      const sess = await sessRes.json();
      setSession(sess);

      if (sess.authenticated) {
        const [fac, prod, users, config, ready] = await Promise.all([
          facRes.json(),
          prodRes.json(),
          userRes.json(),
          configRes.json(),
          readyRes.json(),
        ]);

        let zoneCount = 0;
        for (const f of fac.facilities ?? []) {
          try {
            const zr = await fetch(`/api/admin/facilities/${f.id}/zones`);
            if (zr.ok) {
              const zd = await zr.json();
              zoneCount += zd.zones?.length ?? 0;
            }
          } catch {
            /* skip */
          }
        }

        setStats({
          facilities: fac.facilities?.length ?? 0,
          zones: zoneCount,
          producers: prod.producers?.length ?? 0,
          users: users.users?.length ?? 0,
          activeConfig: (config.configuration ?? []).filter(
            (c: { activeVersion?: unknown }) => c.activeVersion,
          ).length,
          serviceReady: ready.status === "ready",
        });
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  if (loading) return <LoadingState label="Loading dashboard..." />;

  const isAdmin = session?.user?.roles.includes("ADMINISTRATOR");

  if (!isAdmin) {
    return (
      <EmptyState
        title="Access Denied"
        description="You are logged in but do not have administrator access."
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="System overview and statistics"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">Facilities</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {stats?.facilities ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">Zones</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {stats?.zones ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              Active Producers
            </CardTitle>
            <Cpu className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {stats?.producers ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">Users</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {stats?.users ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              Active Config
            </CardTitle>
            <Settings className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {stats?.activeConfig ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-semibold">
              Service Readiness
            </CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <span
              className={`text-2xl font-bold ${stats?.serviceReady ? "text-success" : "text-error"}`}
            >
              {stats?.serviceReady ? "READY" : "UNREADY"}
            </span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
