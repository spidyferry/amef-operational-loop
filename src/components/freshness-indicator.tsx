import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

export function FreshnessIndicator({
  isFresh,
  thresholdSeconds,
  className,
}: {
  isFresh: boolean;
  thresholdSeconds?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        isFresh ? "text-success" : "text-stale-foreground",
        className,
      )}
      role="status"
      aria-label={isFresh ? "Data is fresh" : "Data is stale"}
    >
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      {isFresh ? "Fresh" : "Stale"}
      {thresholdSeconds && (
        <span className="text-muted-foreground">
          (threshold: {thresholdSeconds}s)
        </span>
      )}
    </span>
  );
}
