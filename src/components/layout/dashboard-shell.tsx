"use client";

import { useEffect } from "react";
import { AppSidebar, MobileHeader, MobileNav } from "./app-sidebar";
import { useAppStore } from "@/lib/store";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useAppStore.persist.rehydrate();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <MobileHeader />
        <main className="relative z-0 flex-1 pb-24 lg:pb-0">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}
