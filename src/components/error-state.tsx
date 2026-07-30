import { cn } from "@/lib/utils";
import { CircleAlert } from "lucide-react";

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-error/30 bg-error/5 p-8 text-center",
        className,
      )}
      role="alert"
    >
      <CircleAlert className="mb-4 h-12 w-12 text-error" aria-hidden="true" />
      <h3 className="mb-1 text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
