"use client";

import * as React from "react";
import { useCanvasOverview } from "../use-canvas-overview";
import { CanvasSlicerBar } from "./canvas-slicer-bar";
import { CanvasCommandPalette } from "./canvas-command-palette";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Skeleton } from "../../../components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "../../../components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { formatCurrency, formatNumber } from "../../../lib/utils";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  Percent,
  Globe,
  Filter,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export function InteractiveCanvas() {
  const {
    data,
    isLoading,
    error,
    filters,
    activePreset,
    setFilter,
    toggleProductLine,
    toggleCountry,
    clearFilters,
    setDatePreset,
    refetch,
  } = useCanvasOverview();

  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);

  const availableProductLines = data?.metadata.availableProductLines ?? [];
  const availableCountries = data?.metadata.availableCountries ?? [];
  const isStaff = data?.metadata.role === "STAFF";

  if (isLoading && !data) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <Skeleton className="h-20 w-full rounded-lg" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error Loading Canvas Overview</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const kpi = data?.kpi;
  const trend = data?.trend ?? [];
  const productLines = data?.productLines ?? [];
  const markets = data?.markets ?? [];
  const topProducts = data?.topProducts ?? [];

  const maxTrendRevenue = Math.max(...trend.map((t) => t.revenue), 1);
  const maxProductLineRevenue = Math.max(...productLines.map((p) => p.revenue), 1);

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header and Title */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Interactive Analytics Canvas
            </h1>
            <p className="text-sm text-muted-foreground">
              Single-page Power BI style multi-dimensional cross-filtering dashboard.
            </p>
          </div>
          {isStaff && (
            <Badge variant="warning" className="text-xs">
              Role: Sales Staff (Financial Margins Confidential)
            </Badge>
          )}
        </div>
      </div>

      {/* Global Slicer Bar */}
      <CanvasSlicerBar
        filters={filters}
        activePreset={activePreset}
        availableProductLines={availableProductLines}
        availableCountries={availableCountries}
        onSetPreset={setDatePreset}
        onSetFilter={setFilter}
        onClearFilters={clearFilters}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />

      {/* Command Palette Modal */}
      <CanvasCommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        availableProductLines={availableProductLines}
        availableCountries={availableCountries}
        onSelectProductLine={(line) => toggleProductLine(line)}
        onSelectCountry={(c) => toggleCountry(c)}
        onSelectPreset={setDatePreset}
        onClearFilters={clearFilters}
      />

      {/* Active Cross-Filtering Notice */}
      {(filters.productLine || filters.country) && (
        <div className="flex items-center justify-between rounded-md border border-primary/20 bg-primary/5 px-4 py-2.5 text-xs text-primary">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span>
              <strong>Cross-filtering applied:</strong> Visuals are dynamically focused on{" "}
              {filters.productLine ? `Line: "${filters.productLine}"` : ""}
              {filters.productLine && filters.country ? " and " : ""}
              {filters.country ? `Market: "${filters.country}"` : ""}.
            </span>
          </div>
          <button
            type="button"
            className="font-semibold underline hover:text-primary/80"
            onClick={clearFilters}
          >
            Clear Cross-Filter
          </button>
        </div>
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {kpi ? formatCurrency(kpi.totalRevenue) : "$0.00"}
            </div>
            <p className="text-[10px] text-muted-foreground">Gross sales across orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Orders
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {kpi ? formatNumber(kpi.totalOrders) : "0"}
            </div>
            <p className="text-[10px] text-muted-foreground">Completed transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Units Sold
            </CardTitle>
            <Package className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {kpi ? formatNumber(kpi.totalQuantitySold) : "0"}
            </div>
            <p className="text-[10px] text-muted-foreground">Total item volume</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Avg Order Value
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {kpi ? formatCurrency(kpi.averageOrderValue) : "$0.00"}
            </div>
            <p className="text-[10px] text-muted-foreground">Revenue per ticket</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Active Customers
            </CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {kpi ? formatNumber(kpi.totalCustomers) : "0"}
            </div>
            <p className="text-[10px] text-muted-foreground">Unique buying accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Profit Margin
            </CardTitle>
            <Percent className="h-4 w-4 text-teal-500" />
          </CardHeader>
          <CardContent>
            {kpi && kpi.profitMargin !== null ? (
              <>
                <div className="text-lg font-bold">{kpi.profitMargin}%</div>
                <p className="text-[10px] text-muted-foreground">
                  Profit: {formatCurrency(kpi.grossProfit ?? 0)}
                </p>
              </>
            ) : (
              <>
                <div className="text-xs font-semibold text-muted-foreground">
                  Confidential
                </div>
                <p className="text-[10px] text-muted-foreground">Hidden for Sales Staff</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Interactive Visuals Row (Trend & Product Line Distribution) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Trend Visual */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Revenue Trend by Period</CardTitle>
            <CardDescription className="text-xs">
              Monthly sales trajectory. Showing filtered time range.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            {trend.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-xs text-muted-foreground">
                No trend data for current slicer selection.
              </div>
            ) : (
              <div className="overflow-x-auto pb-4">
                <div
                  className="flex h-60 items-end gap-3 pt-8 min-w-full"
                  style={{ minWidth: `${Math.max(trend.length * 48, 320)}px` }}
                >
                  {trend.map((point) => {
                    const heightPercent = Math.max(
                      Math.round((point.revenue / maxTrendRevenue) * 100),
                      4
                    );
                    return (
                      <div
                        key={point.period}
                        className="group relative flex flex-1 flex-col items-center h-full justify-end min-w-[36px]"
                      >
                        {/* Tooltip on hover */}
                        <div className="pointer-events-none absolute -top-12 z-20 hidden rounded bg-popover px-2 py-1 text-[11px] shadow-md border group-hover:block whitespace-nowrap">
                          <div className="font-semibold">{point.period}</div>
                          <div className="text-emerald-600">{formatCurrency(point.revenue)}</div>
                          <div className="text-muted-foreground">{point.orderCount} orders</div>
                        </div>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full rounded-t bg-primary/80 transition-all group-hover:bg-primary"
                        />
                        <span className="mt-2 text-[10px] text-muted-foreground -rotate-45 truncate max-w-[3.5rem] whitespace-nowrap">
                          {point.period}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Line Distribution Visual (Interactive Slicer) */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Product Lines (Cross-Filter)
                </CardTitle>
                <CardDescription className="text-xs">
                  Click any product line bar to cross-filter the canvas.
                </CardDescription>
              </div>
              {filters.productLine && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px] text-muted-foreground"
                  onClick={() => setFilter("productLine", undefined)}
                >
                  Clear Line
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {productLines.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-xs text-muted-foreground">
                No product lines found for selection.
              </div>
            ) : (
              productLines.map((pl) => {
                const isSelected = filters.productLine === pl.productLine;
                const widthPercent = Math.max(
                  Math.round((pl.revenue / maxProductLineRevenue) * 100),
                  2
                );

                return (
                  <button
                    key={pl.productLine}
                    type="button"
                    onClick={() => toggleProductLine(pl.productLine)}
                    className={`flex flex-col gap-1 rounded-md p-2 text-left transition-colors ${
                      isSelected
                        ? "bg-primary/10 border border-primary/30"
                        : "hover:bg-muted/50 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="flex items-center gap-1.5">
                        {pl.productLine}
                        {isSelected && (
                          <Badge variant="default" className="h-4 px-1 text-[9px]">
                            Selected
                          </Badge>
                        )}
                      </span>
                      <span className="text-muted-foreground">
                        {formatCurrency(pl.revenue)} ({pl.revenueShare}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className={`h-2 rounded-full transition-all ${
                          isSelected ? "bg-primary" : "bg-primary/60"
                        }`}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row (Geographic Distribution & Top 10 High Impact Products) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Markets Cross-Filter */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-blue-500" />
                  Top Geographic Markets (Cross-Filter)
                </CardTitle>
                <CardDescription className="text-xs">
                  Click a country to focus the canvas analytics on that market.
                </CardDescription>
              </div>
              {filters.country && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px] text-muted-foreground"
                  onClick={() => setFilter("country", undefined)}
                >
                  Clear Market
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {markets.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No geographic data found for selection.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Country</TableHead>
                      <TableHead className="text-xs text-right">Revenue</TableHead>
                      <TableHead className="text-xs text-right">Orders</TableHead>
                      <TableHead className="text-xs text-right">Share</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {markets.map((m) => {
                      const isSelected = filters.country === m.country;
                      return (
                        <TableRow
                          key={m.country}
                          onClick={() => toggleCountry(m.country)}
                          className={`cursor-pointer text-xs ${
                            isSelected ? "bg-primary/10 font-semibold" : ""
                          }`}
                        >
                          <TableCell className="py-2 flex items-center gap-1.5">
                            {m.country}
                            {isSelected && (
                              <Badge variant="info" className="h-4 px-1 text-[9px]">
                                Active
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="py-2 text-right">
                            {formatCurrency(m.revenue)}
                          </TableCell>
                          <TableCell className="py-2 text-right">{m.orderCount}</TableCell>
                          <TableCell className="py-2 text-right">{m.revenueShare}%</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products Table */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Top Performing Products</CardTitle>
            <CardDescription className="text-xs">
              Highest grossing products under current slicer criteria.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No products found matching filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Product</TableHead>
                      <TableHead className="text-xs">Line</TableHead>
                      <TableHead className="text-xs text-right">Qty</TableHead>
                      <TableHead className="text-xs text-right">Revenue</TableHead>
                      {!isStaff && (
                        <TableHead className="text-xs text-right">Profit</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topProducts.map((p) => (
                      <TableRow key={p.productCode} className="text-xs">
                        <TableCell className="py-2">
                          <div className="font-medium truncate max-w-[160px]">
                            {p.productName}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {p.productCode}
                          </div>
                        </TableCell>
                        <TableCell className="py-2 text-muted-foreground whitespace-nowrap">
                          {p.productLine}
                        </TableCell>
                        <TableCell className="py-2 text-right">
                          {formatNumber(p.quantitySold)}
                        </TableCell>
                        <TableCell className="py-2 text-right font-medium">
                          {formatCurrency(p.totalRevenue)}
                        </TableCell>
                        {!isStaff && (
                          <TableCell className="py-2 text-right text-emerald-600">
                            {p.grossProfit !== null ? formatCurrency(p.grossProfit) : "-"}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
