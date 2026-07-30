import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type CheckState = "pass" | "fail" | "loading";

export interface CheckItem {
  label: string;
  state: CheckState;
}

export interface StatusBoardProps {
  checks: CheckItem[];
  overallState: CheckState;
  className?: string;
}

function StateIcon({ state }: { state: CheckState }) {
  if (state === "pass")
    return <CheckCircle2 className="h-5 w-5 text-success" />;
  if (state === "fail") return <XCircle className="h-5 w-5 text-error" />;
  return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />;
}

function stateBadge(state: CheckState): {
  label: string;
  variant: "success" | "error" | "outline";
} {
  if (state === "pass") return { label: "OK", variant: "success" };
  if (state === "fail") return { label: "FAIL", variant: "error" };
  return { label: "Checking", variant: "outline" };
}

export function StatusBoard({
  checks,
  overallState,
  className,
}: StatusBoardProps) {
  const overall = stateBadge(overallState);

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg font-semibold">
          Application Status
        </CardTitle>
        <Badge variant={overall.variant}>{overall.label}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {checks.map((check) => {
          const badge = stateBadge(check.state);
          return (
            <div
              key={check.label}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div className="flex items-center gap-3">
                <StateIcon state={check.state} />
                <span className="text-sm font-medium">{check.label}</span>
              </div>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
