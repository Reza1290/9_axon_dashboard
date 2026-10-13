"use client";

import React from "react";
import { Alert } from "../../../components/ui/alert";
import { Card } from "../../../components/ui/card";
import { Spinner } from "../../../components/ui/spinner";
import { KpiGrid } from "../../sales/components/kpi-grid";
import { useSalesOverview } from "../../sales/use-sales-overview";
import { ArchitectureStatusCard } from "./architecture-status-card";

export function OverviewDashboard() {
  const { data, error, isLoading } = useSalesOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Executive Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Axon Sales Analytics connected to the axon_dashboard_db operational store.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading executive metrics...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : data ? (
        <>
          <KpiGrid metrics={data.metrics} />
          <ArchitectureStatusCard />
        </>
      ) : null}
    </div>
  );
}
