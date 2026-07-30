import { cn } from "@/lib/utils";

export function UpdateAge({
  ageLabel,
  className,
}: {
  ageLabel: string;
  className?: string;
}) {
  return (
    <span className={cn("text-xs text-muted-foreground", className)}>
      Updated {ageLabel}
    </span>
  );
}
