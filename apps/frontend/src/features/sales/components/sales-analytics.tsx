"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Spinner } from "../../../components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { formatCurrency, formatNumber } from "../../../lib/utils";
import { SalesMetrics } from "../../../types/sales";
import { downloadSalesTrendCsv } from "../export-csv";
import { useSalesOverview } from "../use-sales-overview";
import { KpiGrid } from "./kpi-grid";
import { SalesTrendPanel } from "./sales-trend-panel";

function buildMetricRows(metrics: SalesMetrics) {
  return [
    { label: "Total Revenue", value: formatCurrency(metrics.totalRevenue) },
    { label: "Total Orders", value: formatNumber(metrics.totalOrders) },
    { label: "Average Order Value", value: formatCurrency(metrics.averageOrderValue) },
    { label: "Total Customers", value: formatNumber(metrics.totalCustomers) },
  ];
}

export function SalesAnalytics() {
  const { data, error, isLoading } = useSalesOverview();
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async (): Promise<void> => {
    setIsExporting(true);
    setExportError(null);

    const result = await downloadSalesTrendCsv(data?.filter);
    if (!result.ok) {
      setExportError(result.error ?? "Failed to export CSV");
    }

    setIsExporting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales Analytics</h1>
          <p className="text-sm text-slate-500">
            Consolidated revenue and order performance from the axon_dashboard_db store.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {data && (data.filter?.startDate || data.filter?.endDate || data.period?.startDate) ? (
            <Badge variant="info">
              {data.filter?.startDate ?? data.period?.startDate ?? "Start"} to{" "}
              {data.filter?.endDate ?? data.period?.endDate ?? "Present"}
            </Badge>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
          >
            <Download className="mr-1.5 h-4 w-4" />
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      {exportError ? <Alert variant="error">{exportError}</Alert> : null}

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading sales metrics...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : data ? (
        <>
          <KpiGrid metrics={data.metrics} />
          <SalesTrendPanel />
          <Card>
            <CardHeader>
              <CardTitle>Metric Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="border-0">
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buildMetricRows(data.metrics).map((row) => (
                    <TableRow key={row.label}>
                      <TableCell className="font-medium text-slate-900">{row.label}</TableCell>
                      <TableCell className="text-right">{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
