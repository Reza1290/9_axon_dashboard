"use client";

import React, { useMemo, useState } from "react";
import { Factory } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { cn } from "../../../lib/utils";
import { formatCurrency, formatNumber } from "../../../lib/utils";
import { VendorSortBy } from "../../../types/analytics";
import {
  VENDOR_SORT_OPTIONS,
  buildVendorRankLabel,
} from "../mappers";
import { useVendorPerformance } from "../use-vendor-performance";

export function VendorPerformancePanel() {
  const [sortBy, setSortBy] = useState<VendorSortBy>("revenue");
  const query = useMemo(() => ({ sortBy, limit: 10 }), [sortBy]);
  const { data, error, isLoading } = useVendorPerformance(query);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Vendor Contribution
        </h1>
        <p className="text-sm text-slate-500">
          Product sourcing performance per vendor and supplier.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading vendor metrics...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.vendors.length === 0 ? (
        <EmptyState
          icon={Factory}
          title="No vendor data available"
          description="Vendor metrics will appear once product and order records are linked."
        />
      ) : (
        <Card>
          <div className="flex flex-col flex-wrap justify-between gap-3 p-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Vendor Ranking
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by {sortBy === "revenue" ? "omzet" : sortBy === "quantity" ? "quantity of units sold" : "product count"}
              </p>
            </div>
            <div
              role="group"
              aria-label="Vendor sort"
              className="inline-flex w-fit flex-wrap rounded-lg border border-slate-200 p-0.5"
            >
              {VENDOR_SORT_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setSortBy(option.key)}
                  aria-pressed={sortBy === option.key}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                    sortBy === option.key
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <Table className="border-0 border-t border-slate-200">
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead className="text-right">Total Products</TableHead>
                <TableHead className="text-right">Total Units Sold</TableHead>
                <TableHead className="text-right">Total Omzet</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.vendors.map((vendor, index) => (
                <TableRow key={vendor.vendorName}>
                  <TableCell>
                    <Badge variant={index < 3 ? "info" : "neutral"}>
                      {buildVendorRankLabel(index)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">
                    {vendor.vendorName}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(vendor.totalProducts)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(vendor.totalQuantitySold)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
                    {formatCurrency(vendor.totalRevenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
