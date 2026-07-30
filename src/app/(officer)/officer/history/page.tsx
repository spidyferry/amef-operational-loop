"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EmptyState } from "@/components/empty-state";
import { History } from "lucide-react";

export default function OfficerHistoryPage() {
  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Dashboard", href: "/officer" }, { label: "History" }]}
      />
      <PageHeader
        title="Observation History"
        description="Your submitted observations"
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Observations</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={History}
            title="No observations yet"
            description="Your observation history will appear here. No fake reports are shown."
          />
        </CardContent>
      </Card>
    </div>
  );
}
