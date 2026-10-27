"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Factory,
  Globe2,
  LayoutDashboard,
  LayoutGrid,
  LucideIcon,
  PackageX,
  Timer,
  TrendingUp,
  TriangleAlert,
  Users,
} from "lucide-react";
import { cn } from "../../lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Management",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/canvas", label: "BI Canvas", icon: LayoutGrid, badge: "Power BI" },
      { href: "/sales", label: "Sales Analytics", icon: TrendingUp },
      { href: "/customers", label: "Customers", icon: Users },
    ],
  },
  {
    title: "Business Intelligence",
    items: [
      { href: "/dead-stock", label: "Dead Stock", icon: PackageX },
      { href: "/vendors", label: "Vendor Performance", icon: Factory },
      { href: "/on-hold", label: "Order Risk", icon: TriangleAlert },
      { href: "/shipping-sla", label: "Shipping SLA", icon: Timer },
      { href: "/sales-reps", label: "Sales Reps", icon: Award },
      { href: "/markets", label: "Market Share", icon: Globe2 },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-sm">
          A
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold leading-none tracking-tight">AXON</span>
          <span className="text-[10px] text-slate-400">Sales Intelligence</span>
        </div>
      </div>

      <nav className="flex-1 space-y-6 px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide",
                        isActive
                          ? "bg-blue-800 text-blue-100"
                          : "bg-blue-500/20 text-blue-300"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg bg-slate-800/60 p-3">
          <p className="text-xs font-semibold text-slate-200">DevSecOps Ready</p>
          <p className="text-[11px] text-slate-400">Strict RBAC & Audit Enforced</p>
        </div>
      </div>
    </aside>
  );
}
