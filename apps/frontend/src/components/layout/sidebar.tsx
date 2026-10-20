"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Factory,
  Globe2,
  LayoutDashboard,
  LucideIcon,
  Package,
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
      { href: "/sales", label: "Sales Analytics", icon: TrendingUp },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/orders", label: "Orders & Inventory", icon: Package },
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
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 font-bold tracking-wider text-white">
          AX
        </div>
        <span className="text-lg font-bold tracking-tight">Axon Analytics</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mb-4 last:mb-0">
            <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {section.title}
            </div>
            <nav className="space-y-1">
              {section.items.map((item) => {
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
        ))}
      </div>
    </aside>
  );
}
