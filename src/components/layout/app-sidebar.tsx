"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Home,
  LayoutTemplate,
  Plus,
  Settings,
  Sparkles,
  FolderKanban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban, disabled: true },
  { href: "/session/new", label: "New Session", icon: Plus },
  { href: "/dashboard/docs", label: "Recent Docs", icon: FileText },
  { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
      <Link href="/dashboard" className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
        <Sparkles className="h-6 w-6 text-indigo-600" />
        <span className="text-lg font-bold text-slate-900">{APP_NAME}</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(item.href + "/");

          if (item.disabled) {
            return (
              <div
                key={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                title="Coming soon (Pro)"
              >
                <Icon className="h-4 w-4" />
                {item.label}
                <span className="ml-auto text-xs bg-slate-100 px-1.5 py-0.5 rounded">Pro</span>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header suppressHydrationWarning className="sticky top-0 z-30 flex h-14 items-center border-b border-slate-200 bg-white px-4 lg:hidden">
      <a href="/dashboard" className="font-semibold text-indigo-600 no-underline">
        {APP_NAME}
      </a>
    </header>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  const mobileItems = [
    { href: "/dashboard", label: "Home", icon: Home, match: (path: string) => path === "/dashboard" },
    { href: "/dashboard/projects", label: "Projects", icon: FolderKanban, disabled: true },
    { href: "/session/new", label: "New", icon: Plus, highlight: true, match: (path: string) => path.startsWith("/session") },
    { href: "/dashboard/docs", label: "Docs", icon: FileText, match: (path: string) => path.startsWith("/dashboard/docs") },
    { href: "/dashboard/settings", label: "Settings", icon: Settings, match: (path: string) => path.startsWith("/dashboard/settings") },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] border-t border-slate-200 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.06)] lg:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end gap-1 px-3 pb-2 pt-2 pl-16 sm:pl-3">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = !item.disabled && item.match?.(pathname);

          if (item.disabled) {
            return (
              <div key={item.href} className="flex flex-col items-center gap-0.5 py-1 text-slate-300">
                <Icon className="h-5 w-5" />
                <span className="text-[10px]">{item.label}</span>
              </div>
            );
          }

          return (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "relative z-10 flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg transition-colors no-underline",
                item.highlight && "bg-indigo-600 text-white -mt-4 shadow-lg px-2 py-2",
                !item.highlight && isActive && "text-indigo-600",
                !item.highlight && !isActive && "text-slate-500"
              )}
            >
              <Icon className={cn("h-5 w-5", item.highlight && "h-6 w-6")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
