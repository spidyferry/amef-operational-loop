"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ClipboardList, ShieldAlert, CircleCheck } from "lucide-react";

export default function OfficerDashboard() {
  return (
    <div>
      <PageHeader
        title="Officer Console"
        description="Your assigned tasks and quarantine cases"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4 text-primary" />
              Assigned Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={ClipboardList}
              title="No tasks assigned"
              description="Human tasks assigned to you will appear here."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldAlert className="h-4 w-4 text-warning" />
              Active Quarantine Cases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={ShieldAlert}
              title="No quarantine cases"
              description="Active quarantine cases will appear here."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CircleCheck className="h-4 w-4 text-success" />
              Validation Backlog
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={CircleCheck}
              title="No validation backlog"
              description="Pending validations will appear here."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
