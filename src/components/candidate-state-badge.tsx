import { cn } from "@/lib/utils";
import {
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  Info,
  OctagonAlert,
  OctagonX,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type CandidateState = "S1" | "S2" | "S3" | "S4";

export const CANDIDATE_STATE_LABELS: Record<CandidateState, string> = {
  S1: "Sangat Longgar",
  S2: "Masih Tersedia",
  S3: "Hampir Penuh",
  S4: "Penuh",
};

export const CANDIDATE_STATE_RANGES: Record<CandidateState, string> = {
  S1: "0 – 30%",
  S2: ">30% – 85%",
  S3: ">85% – <100%",
  S4: "100%+",
};

const stateConfig: Record<
  CandidateState,
  { bg: string; fg: string; border: string; icon: LucideIcon }
> = {
  S1: {
    bg: "bg-s1",
    fg: "text-s1-foreground",
    border: "border-s1-border",
    icon: CircleHelp,
  },
  S2: {
    bg: "bg-s2",
    fg: "text-s2-foreground",
    border: "border-s2-border",
    icon: CircleCheck,
  },
  S3: {
    bg: "bg-s3",
    fg: "text-s3-foreground",
    border: "border-s3-border",
    icon: TriangleAlert,
  },
  S4: {
    bg: "bg-s4",
    fg: "text-s4-foreground",
    border: "border-s4-border",
    icon: CircleX,
  },
};

export function CandidateStateBadge({
  state,
  className,
}: {
  state: CandidateState;
  className?: string;
}) {
  const config = stateConfig[state];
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
      aria-label={`Candidate State ${state}: ${CANDIDATE_STATE_LABELS[state]}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span aria-hidden="true">{state}</span>
      <span className="hidden sm:inline">
        — {CANDIDATE_STATE_LABELS[state]}
      </span>
    </span>
  );
}
