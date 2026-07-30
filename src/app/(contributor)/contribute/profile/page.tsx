"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";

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

export default function ContributorProfilePage() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session").then(async (res) => {
      setSession(await res.json());
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading profile..." />;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/contribute" },
          { label: "Profile" },
        ]}
      />
      <PageHeader title="My Profile" />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Display Name</dt>
              <dd className="text-foreground">
                {session?.user?.displayName ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="text-foreground">{session?.user?.email ?? "—"}</dd>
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
    </div>
  );
}
