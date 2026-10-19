"use client";

import React, { useMemo, useState } from "react";
import { LineChart } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import { cn } from "../../../lib/utils";
import { SalesOverviewQuery } from "../../../types/sales";
import { TrendMetric, toTrendSeries } from "../mappers";
import { useSalesTrend } from "../use-sales-trend";
import { TrendChart } from "./trend-chart";

const METRIC_LABELS: Record<TrendMetric, string> = {
  revenue: "Revenue",
  orderCount: "Orders",
};

export function SalesTrendPanel({ query = {} }: { query?: SalesOverviewQuery }) {
  const { data, error, isLoading } = useSalesTrend(query);
  const [metric, setMetric] = useState<TrendMetric>("revenue");

  const series = useMemo(
    () => (data ? toTrendSeries(data.trends, metric) : []),
    [data, metric]
  );

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Revenue Trend</CardTitle>
          <p className="mt-0.5 text-xs text-slate-500">Performance per period</p>
        </div>
        <div
          role="group"
          aria-label="Trend metric"
          className="inline-flex rounded-lg border border-slate-200 p-0.5"
        >
          {(Object.keys(METRIC_LABELS) as TrendMetric[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              aria-pressed={metric === key}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                metric === key
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {METRIC_LABELS[key]}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex h-60 items-center justify-center gap-3">
            <Spinner />
            <span className="text-sm text-slate-500">Loading trend...</span>
          </div>
        ) : error ? (
          <Alert variant="error">{error}</Alert>
        ) : series.length === 0 ? (
          <EmptyState
            icon={LineChart}
            title="No trend data for this period"
            description="Adjust the date range or filters to display the revenue trend."
          />
        ) : (
          <TrendChart series={series} metric={metric} />
        )}
      </CardContent>
    </Card>
  );
}
