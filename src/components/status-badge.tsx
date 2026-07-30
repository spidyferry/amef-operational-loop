import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  CircleAlert,
  Info,
  Loader2,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type StatusKind =
  "success" | "warning" | "error" | "info" | "neutral" | "loading";

const statusConfig: Record<
  StatusKind,
  { bg: string; fg: string; border: string; icon: LucideIcon }
> = {
  success: {
    bg: "bg-success/15",
    fg: "text-success",
    border: "border-success/40",
    icon: CheckCircle2,
  },
  warning: {
    bg: "bg-warning/15",
    fg: "text-warning",
    border: "border-warning/40",
    icon: CircleAlert,
  },
  error: {
    bg: "bg-error/15",
    fg: "text-error",
    border: "border-error/40",
    icon: XCircle,
  },
  info: {
    bg: "bg-info/15",
    fg: "text-info",
    border: "border-info/40",
    icon: Info,
  },
  neutral: {
    bg: "bg-muted",
    fg: "text-muted-foreground",
    border: "border-border",
    icon: Info,
  },
  loading: {
    bg: "bg-muted",
    fg: "text-muted-foreground",
    border: "border-border",
    icon: Loader2,
  },
};

export function StatusBadge({
  kind,
  children,
  className,
}: {
  kind: StatusKind;
  children: React.ReactNode;
  className?: string;
}) {
  const config = statusConfig[kind];
  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold",
        config.bg,
        config.fg,
        config.border,
        className,
      )}
    >
      <Icon
        className={cn("h-3.5 w-3.5", kind === "loading" && "animate-spin")}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}
