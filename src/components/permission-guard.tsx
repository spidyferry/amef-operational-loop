import { cn } from "@/lib/utils";

export function PermissionGuard({
  hasPermission,
  children,
  fallback = null,
  className,
}: {
  hasPermission: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}) {
  if (!hasPermission) return <>{fallback}</>;
  return <div className={cn(className)}>{children}</div>;
}
