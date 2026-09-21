import React from "react";
import Link from "next/link";
import { LayoutDashboard, TrendingUp, Users, Package, ShieldAlert } from "lucide-react";

export function Sidebar() {
  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/sales", label: "Sales Analytics", icon: TrendingUp },
    { href: "/customers", label: "Customers", icon: Users },
    { href: "/orders", label: "Orders & Inventory", icon: Package },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 bg-slate-900 text-slate-100 flex flex-col min-h-screen">
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center font-bold text-white tracking-wider">
          AX
        </div>
        <span className="font-bold text-lg tracking-tight">Axon Analytics</span>
      </div>

      <div className="p-4 flex-1">
        <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-3 mb-2">
          Management
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <Icon className="w-4 h-4 text-slate-400" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="rounded-lg bg-slate-800/80 p-3 text-xs text-slate-400 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-slate-200">Security Baseline</p>
            <p className="text-[11px] text-slate-400 mt-0.5">ClassicModels DB Tier 3 Encrypted</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
