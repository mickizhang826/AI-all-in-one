"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleHelp,
  FileText,
  Home,
  LayoutTemplate,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/session/new", label: "New Session", icon: Plus },
  { href: "/dashboard/docs", label: "Recent Docs", icon: FileText },
  { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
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
      <div className="border-t border-slate-200 p-4">
        <Link
          href="/dashboard/help"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname.startsWith("/dashboard/help")
              ? "bg-indigo-50 text-indigo-700 font-medium"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
          )}
        >
          <CircleHelp className="h-4 w-4" />
          Help
        </Link>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header suppressHydrationWarning className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
      <a href="/dashboard" className="font-semibold text-indigo-600 no-underline">
        {APP_NAME}
      </a>
      <a
        href="/dashboard/help"
        className="text-sm text-slate-500 no-underline hover:text-indigo-600"
      >
        Help
      </a>
    </header>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  const mobileItems = [
    { href: "/dashboard", label: "Home", icon: Home, match: (path: string) => path === "/dashboard" },
    { href: "/session/new", label: "New", icon: Plus, highlight: true, match: (path: string) => path.startsWith("/session") },
    { href: "/dashboard/docs", label: "Docs", icon: FileText, match: (path: string) => path.startsWith("/dashboard/docs") },
    {
      href: "/dashboard/templates",
      label: "Templates",
      icon: LayoutTemplate,
      match: (path: string) => path.startsWith("/dashboard/templates"),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] border-t border-slate-200 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.06)] lg:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-lg grid-cols-4 items-end gap-1 px-3 pb-2 pt-2">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.match?.(pathname);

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
