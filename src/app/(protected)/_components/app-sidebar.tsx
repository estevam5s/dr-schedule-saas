"use client";

import {
  Activity,
  BellRing,
  CalendarDays,
  ChevronLeft,
  Gem,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Stethoscope,
  UsersRound,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const SPRING = "cubic-bezier(0.25, 1.1, 0.4, 1)";
const COLLAPSE_KEY = "drschedule:sidebar-collapsed";

type NavItem = {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
};
type NavGroup = { title: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    title: "Menu Principal",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { title: "Agendamentos", url: "/appointments", icon: CalendarDays },
      { title: "Médicos", url: "/doctors", icon: Stethoscope },
      { title: "Pacientes", url: "/patients", icon: UsersRound },
      { title: "Agendamento online", url: "/agendamento-online", icon: Globe },
      { title: "Lembretes", url: "/lembretes", icon: BellRing },
    ],
  },
  {
    title: "Outros",
    items: [
      { title: "Meu plano", url: "/subscription", icon: Gem },
      { title: "Admin", url: "/admin", icon: ShieldCheck, adminOnly: true },
    ],
  },
];

const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

function isActive(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(url + "/");
}

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const session = authClient.useSession();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* noop */
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () =>
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        /* noop */
      }
      return next;
    });

  const email = session.data?.user?.email ?? "";
  const isAdmin = !!email && ADMIN_EMAILS.includes(email.toLowerCase());
  const clinicName = session.data?.user?.clinic?.name ?? "Minha clínica";
  const initial = (clinicName || email || "?").trim().charAt(0).toUpperCase();

  const groups = useMemo(
    () =>
      NAV.map((g) => ({
        ...g,
        items: g.items.filter((i) => !i.adminOnly || isAdmin),
      })).filter((g) => g.items.length > 0),
    [isAdmin],
  );

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: { onSuccess: () => router.push("/authentication") },
    });
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* Abrir no mobile */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-3 top-3 z-30 flex size-10 items-center justify-center rounded-xl border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm md:hidden"
        aria-label="Abrir menu"
      >
        <PanelLeft className="size-5" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={closeMobile}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "z-40 flex h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width,transform] duration-300",
          collapsed ? "w-16" : "w-64",
          "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:w-64",
          mobileOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full",
          "md:sticky md:top-0 md:translate-x-0",
        )}
        style={{ transitionTimingFunction: SPRING }}
      >
        {/* Cabeçalho — marca (uma vez) + botão esconder/mostrar */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-sidebar-border",
            collapsed ? "justify-center px-0" : "justify-between px-4",
          )}
        >
          <Link
            href="/dashboard"
            onClick={closeMobile}
            className="flex items-center gap-2.5"
          >
            <img src="/brand-logo.png" alt="dr.schedule" className="size-9 shrink-0 rounded-xl object-contain" />
            {!collapsed && (
              <span className="text-lg font-bold tracking-tight text-sidebar-foreground">
                dr.schedule
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              className="hidden size-8 items-center justify-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground md:flex"
              aria-label="Esconder rotas"
              title="Esconder rotas"
            >
              <ChevronLeft className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeMobile}
            className="flex size-8 items-center justify-center rounded-lg text-sidebar-foreground/60 hover:bg-sidebar-accent/60 md:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Mostrar rotas (quando recolhido) */}
        {collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            className="mx-auto mt-2 hidden size-10 items-center justify-center rounded-xl text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground md:flex"
            aria-label="Mostrar rotas"
            title="Mostrar rotas"
          >
            <PanelLeft className="size-5" />
          </button>
        )}

        {/* Navegação (rolagem independente) */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {groups.map((group) => (
            <div key={group.title} className="mb-4 last:mb-0">
              {!collapsed && (
                <p className="px-2 pb-1.5 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/45">
                  {group.title}
                </p>
              )}
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.url);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.url}
                      href={item.url}
                      onClick={closeMobile}
                      title={collapsed ? item.title : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex h-10 items-center rounded-lg text-sm font-medium transition-colors duration-200",
                        collapsed ? "justify-center px-0" : "gap-3 px-3",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                    >
                      {active && !collapsed && (
                        <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-blue-500" />
                      )}
                      <Icon className="size-[18px] shrink-0" />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Rodapé — voltar ao site + conta */}
        <div className="shrink-0 border-t border-sidebar-border p-3">
          <Link
            href="/"
            onClick={closeMobile}
            title={collapsed ? "Voltar ao site" : undefined}
            className={cn(
              "mb-1 flex h-10 items-center rounded-lg text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              collapsed ? "justify-center px-0" : "gap-3 px-3",
            )}
          >
            <Home className="size-[18px] shrink-0" />
            {!collapsed && <span>Voltar ao site</span>}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "flex w-full items-center rounded-lg py-2 text-left transition-colors hover:bg-sidebar-accent/60",
                  collapsed ? "justify-center px-0" : "gap-2.5 px-2",
                )}
                title={collapsed ? clinicName : undefined}
              >
                <Avatar className="size-9 shrink-0 border border-sidebar-border">
                  <AvatarFallback className="bg-neutral-900 text-neutral-100">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-sidebar-foreground">
                      {clinicName}
                    </p>
                    <p className="truncate text-xs text-sidebar-foreground/55">
                      {email}
                    </p>
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 size-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </>
  );
}
