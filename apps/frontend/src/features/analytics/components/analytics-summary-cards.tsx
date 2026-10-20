import React from "react";
import { Card } from "../../../components/ui/card";
import { cn } from "../../../lib/utils";
import { SummaryCardItem } from "../mappers";

export type SummaryCardAccent = "danger" | "warning" | "info" | "success";

const ACCENT_STYLES: Record<SummaryCardAccent, string> = {
  danger: "border-rose-200 bg-rose-50",
  warning: "border-amber-200 bg-amber-50",
  info: "border-sky-200 bg-sky-50",
  success: "border-emerald-200 bg-emerald-50",
};

const ACCENT_TITLE_STYLES: Record<SummaryCardAccent, string> = {
  danger: "text-rose-700",
  warning: "text-amber-700",
  info: "text-sky-700",
  success: "text-emerald-700",
};

export interface AnalyticsSummaryCardsProps {
  items: SummaryCardItem[];
  accent?: SummaryCardAccent;
}

export function AnalyticsSummaryCards({
  items,
  accent = "info",
}: AnalyticsSummaryCardsProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2",
        items.length > 2 && "lg:grid-cols-4"
      )}
    >
      {items.map((item) => (
        <Card key={item.label} className={cn("p-5", ACCENT_STYLES[accent])}>
          <span
            className={cn(
              "text-xs font-semibold uppercase tracking-wider",
              ACCENT_TITLE_STYLES[accent]
            )}
          >
            {item.label}
          </span>
          <div className="mt-3 text-2xl font-bold text-slate-900">{item.value}</div>
          {item.caption ? (
            <p className="mt-1.5 text-xs text-slate-500">{item.caption}</p>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
