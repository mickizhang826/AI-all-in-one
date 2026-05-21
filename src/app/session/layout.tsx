import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SessionLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
