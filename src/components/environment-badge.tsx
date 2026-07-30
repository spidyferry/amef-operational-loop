import { cn } from "@/lib/utils";
import { FlaskConical } from "lucide-react";

export function EnvironmentBadge({ className }: { className?: string }) {
  const env = process.env.NODE_ENV ?? "development";
  const isDev = env !== "production";

  if (!isDev) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/15 px-2.5 py-0.5 text-xs font-semibold text-warning",
        className,
      )}
      aria-label={`Environment: ${env}`}
    >
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {env.toUpperCase()}
    </span>
  );
}
