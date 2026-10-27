"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, Sparkles } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { Spinner } from "../../../components/ui/spinner";
import { KpiGrid } from "../../sales/components/kpi-grid";
import { useSalesOverview } from "../../sales/use-sales-overview";

export function OverviewDashboard() {
  const { data, error, isLoading } = useSalesOverview();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Executive Overview
        </h1>
        <p className="text-sm text-slate-500">
          Axon Sales Analytics connected to the axon_dashboard_db operational store.
        </p>
      </div>

      {/* BI Canvas Feature Introduction Banner */}
      <Card className="relative overflow-hidden border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white shadow-xs">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="bg-blue-600 text-white hover:bg-blue-700">
                <Sparkles className="mr-1 h-3 w-3" />
                New Feature
              </Badge>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-900">
                Interactive Power BI Canvas
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Unified Multi-Dimensional Analytics Canvas
            </h2>
            <p className="max-w-2xl text-sm text-slate-600">
              Experience dynamic cross-filtering across product lines, global territories, and order trends with single-click slicing, fiscal year presets, and Command Palette (<kbd className="rounded border bg-white px-1 py-0.5 text-xs text-slate-600">Ctrl+K</kbd>).
            </p>
          </div>
          <div className="flex shrink-0 items-center">
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link href="/canvas" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                <span>Open BI Canvas</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading executive metrics...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : data ? (
        <KpiGrid metrics={data.metrics} />
      ) : null}
    </div>
  );
}
