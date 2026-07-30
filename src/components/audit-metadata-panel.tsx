import { cn } from "@/lib/utils";
import { History } from "lucide-react";

export function AuditMetadataPanel({
  createdAt,
  createdBy,
  updatedAt,
  updatedBy,
  version,
  className,
}: {
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  version?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-muted/30 p-4",
        className,
      )}
    >
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        <History className="h-4 w-4" aria-hidden="true" />
        Audit Metadata
      </div>
      <dl className="space-y-1 text-xs text-muted-foreground">
        {version !== undefined && (
          <div className="flex justify-between">
            <dt>Version</dt>
            <dd className="font-mono text-foreground">{version}</dd>
          </div>
        )}
        {createdAt && (
          <div className="flex justify-between">
            <dt>Created</dt>
            <dd>{new Date(createdAt).toLocaleString()}</dd>
          </div>
        )}
        {createdBy && (
          <div className="flex justify-between">
            <dt>Created by</dt>
            <dd className="text-foreground">{createdBy}</dd>
          </div>
        )}
        {updatedAt && (
          <div className="flex justify-between">
            <dt>Updated</dt>
            <dd>{new Date(updatedAt).toLocaleString()}</dd>
          </div>
        )}
        {updatedBy && (
          <div className="flex justify-between">
            <dt>Updated by</dt>
            <dd className="text-foreground">{updatedBy}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
