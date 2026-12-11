"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  FolderKanban,
  UserRound,
  ExternalLink,
  Menu,
  Sparkles,
  Radar,
  Search,
  KanbanSquare,
  LogOut,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";
import { logout } from "@/lib/actions";

const NAV = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/proyectos", label: "Proyectos", icon: FolderKanban },
  { href: "/perfil", label: "Perfil / CV", icon: UserRound },
  { href: "/mercado", label: "Mercado", icon: Radar },
  { href: "/red", label: "Mi red", icon: Users },
  { href: "/prospeccion", label: "Prospección", icon: Search },
] as const;

const SOON = [
  { label: "Pipeline", icon: KanbanSquare },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-1.5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
        <Sparkles className="size-4.5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-sm font-semibold tracking-tight">Agencia IA OS</span>
        <span className="text-[11px] text-muted-foreground">Portfolio y clientes</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
      <a
        href="/cv"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      >
        <ExternalLink className="size-4 shrink-0" />
        Ver CV público
      </a>
      <p className="mt-4 px-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        Próximas fases
      </p>
      {SOON.map((item) => {
        const Icon = item.icon;
        return (
          <span
            key={item.label}
            className="flex cursor-default items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/40"
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </span>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ canLogout }: { canLogout: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-sidebar-border px-1.5 py-2">
      {canLogout ? (
        <form action={logout}>
          <Button variant="ghost" size="sm" type="submit" className="text-muted-foreground">
            <LogOut /> Salir
          </Button>
        </form>
      ) : (
        <span className="text-[11px] text-muted-foreground">Modo local</span>
      )}
      <ThemeToggle />
    </div>
  );
}

export function AppShell({ children, canLogout }: { children: React.ReactNode; canLogout: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-2 border-r border-sidebar-border bg-sidebar p-3 md:flex">
        <div className="py-2">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <SidebarFooter canLogout={canLogout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Abrir menú">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 gap-2 bg-sidebar p-3">
              <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
              <div className="py-2">
                <Brand />
              </div>
              <div className="flex-1 overflow-y-auto">
                <NavLinks onNavigate={() => setMobileOpen(false)} />
              </div>
              <SidebarFooter canLogout={canLogout} />
            </SheetContent>
          </Sheet>
          <div className="flex-1">
            <Brand />
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
