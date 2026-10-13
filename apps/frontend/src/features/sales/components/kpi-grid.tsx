import React from "react";
import { Card } from "../../../components/ui/card";
import { SalesMetrics } from "../../../types/sales";
import { buildKpiItems } from "../mappers";

export function KpiGrid({ metrics }: { metrics: SalesMetrics }) {
  const items = buildKpiItems(metrics);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <Card key={kpi.title} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {kpi.title}
              </span>
              <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">{kpi.value}</div>
          </Card>
        );
      })}
    </div>
  );
}
