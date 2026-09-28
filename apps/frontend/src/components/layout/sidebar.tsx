"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LucideIcon, Package, ShieldAlert, TrendingUp, Users } from "lucide-react";
import { cn } from "../../lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/sales", label: "Sales Analytics", icon: TrendingUp },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/orders", label: "Orders & Inventory", icon: Package },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 font-bold tracking-wider text-white">
          AX
        </div>
        <span className="text-lg font-bold tracking-tight">Axon Analytics</span>
      </div>

      <div className="flex-1 p-4">
        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Management
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sky-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon
                  className={cn("h-4 w-4", isActive ? "text-white" : "text-slate-400")}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-start gap-2.5 rounded-lg bg-slate-800/80 p-3 text-xs text-slate-400">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div>
            <p className="font-medium text-slate-200">Security Baseline</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              ClassicModels DB Tier 3 Encrypted
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
