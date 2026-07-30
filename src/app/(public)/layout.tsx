import { AppShell } from "@/components/app-shell";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell area="public">{children}</AppShell>;
}
