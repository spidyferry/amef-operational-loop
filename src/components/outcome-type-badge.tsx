import { cn } from "@/lib/utils";
import { Ban, CircleHelp, OctagonAlert, OctagonX } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type OutcomeType =
  | "ESTIMATE"
  | "SAFE_ABSTENTION"
  | "TECHNICAL_FAILURE"
  | "NO_OPERATIONAL_RECORD";

export const OUTCOME_TYPE_LABELS: Record<OutcomeType, string> = {
  ESTIMATE: "Estimate",
  SAFE_ABSTENTION: "Safe Abstention / Unavailable",
  TECHNICAL_FAILURE: "Technical Failure",
  NO_OPERATIONAL_RECORD: "Belum Ada Catatan Operasional",
};

const outcomeConfig: Record<
  OutcomeType,
  { bg: string; fg: string; border: string; icon: LucideIcon }
> = {
  ESTIMATE: {
    bg: "bg-primary/15",
    fg: "text-primary",
    border: "border-primary/40",
    icon: CircleHelp,
  },
  SAFE_ABSTENTION: {
    bg: "bg-unavailable",
    fg: "text-unavailable-foreground",
    border: "border-unavailable-border",
    icon: Ban,
  },
  TECHNICAL_FAILURE: {
    bg: "bg-techFailure",
    fg: "text-techFailure-foreground",
    border: "border-techFailure-border",
    icon: OctagonX,
  },
  NO_OPERATIONAL_RECORD: {
    bg: "bg-muted",
    fg: "text-muted-foreground",
    border: "border-border",
    icon: OctagonAlert,
  },
};

export function OutcomeTypeBadge({
  type,
  className,
}: {
  type: OutcomeType;
  className?: string;
}) {
  const config = outcomeConfig[type];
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
      aria-label={`Outcome: ${OUTCOME_TYPE_LABELS[type]}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{OUTCOME_TYPE_LABELS[type]}</span>
    </span>
  );
}
