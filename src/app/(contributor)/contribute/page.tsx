"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import Link from "next/link";
import { User, History, Gift, Camera } from "lucide-react";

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

export default function ContributorDashboard() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session").then(async (res) => {
      setSession(await res.json());
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading dashboard..." />;

  return (
    <div>
      <PageHeader
        title="Contributor Dashboard"
        description={`Welcome, ${session?.user?.displayName ?? "Contributor"}`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-primary" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="text-foreground">
                  {session?.user?.displayName ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="text-foreground">
                  {session?.user?.email ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Roles</dt>
                <dd className="text-foreground">
                  {session?.user?.roles?.join(", ") ?? "—"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Gift className="h-4 w-4 text-primary" />
              Reward Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Gift}
              title="No rewards yet"
              description="Reward records will appear here once you start contributing observations."
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 flex gap-2">
        <Link
          href="/contribute/report"
          className="rounded bg-primary px-4 py-2 text-primary-foreground"
        >
          Laporkan kondisi parkir
        </Link>
        <Link href="/contribute/history" className="rounded border px-4 py-2">
          Riwayat
        </Link>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-primary" />
            Contribution History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Camera}
            title="Contributor reporting is available"
            description="Create real Observations through Technical Intake. No fake reports or rewards are shown."
          />
        </CardContent>
      </Card>
    </div>
  );
}
