import React from "react";
import DashboardLayout from "./(dashboard)/layout";
import { TrendingUp, Users, ShoppingCart, DollarSign, Activity, LucideIcon } from "lucide-react";

interface KpiItem {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  isPositive: boolean;
}

const KPIS: KpiItem[] = [
  { title: "Total Revenue", value: "$3,850,230.00", change: "+12.5%", icon: DollarSign, isPositive: true },
  { title: "Active Customers", value: "122", change: "+4.2%", icon: Users, isPositive: true },
  { title: "Total Orders", value: "326", change: "+8.1%", icon: ShoppingCart, isPositive: true },
  { title: "Avg Order Value", value: "$11,810.50", change: "-1.8%", icon: TrendingUp, isPositive: false },
];

function KpiMetricsGrid({ items }: { items: KpiItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.title}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpi.title}
              </span>
              <div className="p-2 bg-sky-50 rounded-lg text-sky-600">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-bold text-slate-900">{kpi.value}</div>
              <span
                className={`text-xs font-semibold ${
                  kpi.isPositive ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {kpi.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ArchitectureStatusCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="w-5 h-5 text-sky-600" />
        <h2 className="text-lg font-bold text-slate-800">
          DevSecOps Architecture Baseplate Status
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Frontend Tier</span>
          <p className="font-semibold text-slate-900">Next.js App Router</p>
          <p className="text-xs text-slate-500 mt-0.5">Tailwind CSS + Lucide Icons</p>
        </div>
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Backend Tier</span>
          <p className="font-semibold text-slate-900">Modular Monolith Express</p>
          <p className="text-xs text-slate-500 mt-0.5">Clean Architecture + Zod Validation</p>
        </div>
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Security Gate</span>
          <p className="font-semibold text-slate-900">Shift-Left Hardening</p>
          <p className="text-xs text-slate-500 mt-0.5">Helmet + CORS + Least Privilege</p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Executive Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Axon Sales Analytics baseplate connecting to axon_dashboard_db operational store.
          </p>
        </div>

        <KpiMetricsGrid items={KPIS} />
        <ArchitectureStatusCard />
      </div>
    </DashboardLayout>
  );
}
