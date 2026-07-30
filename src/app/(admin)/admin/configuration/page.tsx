"use client";
import { useEffect, useMemo, useState } from "react";
import { Settings, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";

interface Version {
  id: string;
  versionNumber: number;
  value: unknown;
  status: string;
  scopeType: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  validationState: string;
}
interface Item {
  id: string;
  key: string;
  category: string;
  description: string | null;
  required: boolean;
  versions: Version[];
}
export default function AdminConfigurationPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  useEffect(() => {
    fetch("/api/admin/configuration/items")
      .then(async (r) => {
        if (r.ok) setItems((await r.json()).items ?? []);
      })
      .finally(() => setLoading(false));
  }, []);
  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );
  const visible =
    category === "ALL" ? items : items.filter((i) => i.category === category);
  if (loading) return <LoadingState label="Loading configuration..." />;
  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Configuration" },
        ]}
      />
      <PageHeader
        title="Configuration Management"
        description="Versioned, scoped, approved, and effective-time-aware AMEF configuration"
      />
      <Card className="mb-4 border-amber-300">
        <CardContent className="flex gap-3 pt-6">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Candidate-State boundary changes require regression testing and
            conformance reassessment. Active and approved versions are
            immutable.
          </p>
        </CardContent>
      </Card>
      <div className="mb-4 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-md border px-3 py-1 text-sm ${category === c ? "bg-primary text-primary-foreground" : "bg-background"}`}
          >
            {c.replaceAll("_", " ")}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <EmptyState
          icon={Settings}
          title="No configuration"
          description="No configuration items have been defined."
        />
      ) : (
        <div className="space-y-4">
          {visible.map((item) => {
            const active = item.versions.find((v) => v.status === "ACTIVE");
            return (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="font-mono text-base">
                        {item.key}
                      </CardTitle>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.category.replaceAll("_", " ")}
                        {item.required ? " • required" : ""}
                      </p>
                    </div>
                    <span className="rounded border px-2 py-1 text-xs">
                      {item.versions.length} version(s)
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {item.description ?? "No description"}
                  </p>
                  {active ? (
                    <div className="mt-4 rounded-md border p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <strong className="text-sm">
                          Active v{active.versionNumber}
                        </strong>
                        <StatusBadge
                          kind={
                            active.status === "ACTIVE" ? "success" : "neutral"
                          }
                        >
                          {active.status}
                        </StatusBadge>
                      </div>
                      <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded bg-muted p-2 text-xs">
                        {JSON.stringify(active.value, null, 2)}
                      </pre>
                      <dl className="mt-2 grid gap-1 text-xs md:grid-cols-2">
                        <div>Scope: {active.scopeType}</div>
                        <div>Validation: {active.validationState}</div>
                        <div>
                          From:{" "}
                          {new Date(active.effectiveFrom).toLocaleString()}
                        </div>
                        <div>
                          Until:{" "}
                          {active.effectiveUntil
                            ? new Date(active.effectiveUntil).toLocaleString()
                            : "open-ended"}
                        </div>
                      </dl>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm">No active version.</p>
                  )}
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium">
                      Version history
                    </summary>
                    <div className="mt-2 space-y-2">
                      {item.versions.map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded border p-2 text-xs"
                        >
                          <span>
                            v{v.versionNumber} • {v.scopeType} •{" "}
                            {new Date(v.effectiveFrom).toLocaleString()}
                          </span>
                          <StatusBadge
                            kind={
                              v.status === "ACTIVE"
                                ? "success"
                                : v.status === "REJECTED"
                                  ? "error"
                                  : "neutral"
                            }
                          >
                            {v.status}
                          </StatusBadge>
                        </div>
                      ))}
                    </div>
                  </details>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
