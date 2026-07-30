import { AppShell } from "@/components/app-shell";

export default function ContributorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell area="contributor">{children}</AppShell>;
}
