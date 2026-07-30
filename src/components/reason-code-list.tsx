import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

export interface ReasonCode {
  code: string;
  description: string;
}

export function ReasonCodeList({
  items,
  className,
}: {
  items: ReasonCode[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("space-y-1.5", className)}>
      {items.map((item) => (
        <li
          key={item.code}
          className="flex items-start gap-2 text-sm text-muted-foreground"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-info"
            aria-hidden="true"
          />
          <span>
            <span className="font-mono font-semibold text-foreground">
              {item.code}
            </span>
            {" — "}
            {item.description}
          </span>
        </li>
      ))}
    </ul>
  );
}
