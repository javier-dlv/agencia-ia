import { AppShell } from "@/components/layout/app-shell";
import { authEnabled } from "@/lib/auth";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AppShell canLogout={authEnabled()}>{children}</AppShell>;
}
