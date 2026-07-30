import { cn } from "@/lib/utils";
import {
  CircleCheck,
  CircleX,
  CircleHelp,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type OperationalMode =
  "OPEN" | "CLOSED" | "RESTRICTED" | "MAINTENANCE" | "UNKNOWN_OPERATIONAL_MODE";

export const OPERATIONAL_MODE_LABELS: Record<OperationalMode, string> = {
  OPEN: "Buka",
  CLOSED: "Tutup",
  RESTRICTED: "Terbatas",
  MAINTENANCE: "Pemeliharaan",
  UNKNOWN_OPERATIONAL_MODE: "Mode Tidak Diketahui",
};

const modeConfig: Record<
  OperationalMode,
  { bg: string; fg: string; border: string; icon: LucideIcon }
> = {
  OPEN: {
    bg: "bg-success/15",
    fg: "text-success",
    border: "border-success/40",
    icon: CircleCheck,
  },
  CLOSED: {
    bg: "bg-closed",
    fg: "text-closed-foreground",
    border: "border-closed-border",
    icon: CircleX,
  },
  RESTRICTED: {
    bg: "bg-restricted",
    fg: "text-restricted-foreground",
    border: "border-restricted-border",
    icon: TriangleAlert,
  },
  MAINTENANCE: {
    bg: "bg-maintenance",
    fg: "text-maintenance-foreground",
    border: "border-maintenance-border",
    icon: Wrench,
  },
  UNKNOWN_OPERATIONAL_MODE: {
    bg: "bg-muted",
    fg: "text-muted-foreground",
    border: "border-border",
    icon: CircleHelp,
  },
};

export function OperationalModeBadge({
  mode,
  className,
}: {
  mode: OperationalMode;
  className?: string;
}) {
  const config = modeConfig[mode];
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
      role="status"
      aria-label={`Operational Mode: ${OPERATIONAL_MODE_LABELS[mode]}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{OPERATIONAL_MODE_LABELS[mode]}</span>
    </span>
  );
}
