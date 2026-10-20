"use client";

import React from "react";
import { Globe2 } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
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
import { formatCurrency, formatNumber } from "../../../lib/utils";
import {
  buildMarketBars,
  buildMarketSummary,
} from "../mappers";
import { useMarketDistribution } from "../use-market-distribution";
import { AnalyticsSummaryCards } from "./analytics-summary-cards";

export function MarketDistributionPanel() {
  const { data, error, isLoading } = useMarketDistribution();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Global Market Share
        </h1>
        <p className="text-sm text-slate-500">
          Revenue distribution per country for global expansion analysis.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading market distribution...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.topMarkets.length === 0 ? (
        <EmptyState
          icon={Globe2}
          title="No market data available"
          description="Country revenue share will appear once customers are distributed globally."
        />
      ) : (
        <>
          <AnalyticsSummaryCards
            items={buildMarketSummary(data)}
            accent="info"
          />

          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Revenue Share by Country
              </h2>
              <p className="text-xs text-slate-500">
                Contribution of each major market to total omzet.
              </p>
            </div>
            <div className="space-y-4 px-6 pb-6">
              {buildMarketBars(data.topMarkets).map((market) => (
                <div key={market.country} className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {market.country}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {market.revenueSharePercentage}%
                      <span className="ml-2 text-xs font-medium text-sky-700">
                        {formatCurrency(market.revenue)}
                      </span>
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-500"
                      style={{ width: `${Math.max(market.barWidthPercentage, 2)}%` }}
                      role="img"
                      aria-label={`${market.country} revenue share bar`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Market Breakdown
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Country</TableHead>
                  <TableHead className="text-right">Customers</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Total Revenue</TableHead>
                  <TableHead className="text-right">Omzet Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buildMarketBars(data.topMarkets).map((market) => (
                  <TableRow key={market.country}>
                    <TableCell className="font-medium text-slate-900">
                      {market.country}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(market.customerCount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(market.orderCount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(market.revenue)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-900">
                      {market.revenueSharePercentage}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
