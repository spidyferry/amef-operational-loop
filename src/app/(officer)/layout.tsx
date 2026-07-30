import { AppShell } from "@/components/app-shell";

export default function OfficerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell area="officer">{children}</AppShell>;
}
