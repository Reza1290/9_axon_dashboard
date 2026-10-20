"use client";

import React from "react";
import { Award, Users } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Spinner } from "../../../components/ui/spinner";
import { formatCurrency, formatNumber } from "../../../lib/utils";
import {
  buildSalesRepLoadMetrics,
  rankSalesRepsByRevenue,
} from "../mappers";
import { useSalesRepPerformance } from "../use-sales-rep-performance";

function repInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function repRank(index: number): string {
  return `#${index + 1}`;
}

export function SalesRepPerformancePanel() {
  const { data, error, isLoading } = useSalesRepPerformance();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Sales Representative Performance
        </h1>
        <p className="text-sm text-slate-500">
          Revenue leaderboard and customer account load per marketer.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">
            Loading sales representative metrics...
          </span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.representatives.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No sales representative data"
          description="Performance metrics will appear once employees are linked to customers."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-500" />
                  Revenue Leaderboard
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Top marketers ranked by revenue generated.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {rankSalesRepsByRevenue(data.representatives).map((entry) => (
                  <div key={entry.rep.employeeNumber} className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-8 shrink-0 text-sm font-bold text-slate-500">
                          {repRank(entry.rank - 1)}
                        </span>
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                          {repInitials(entry.rep.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {entry.rep.fullName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {entry.rep.city} (Office {entry.rep.officeCode})
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(entry.rep.totalRevenueGenerated)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${Math.max(entry.barWidthPercentage, 2)}%` }}
                        role="img"
                        aria-label={`${entry.rep.fullName} revenue bar`}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-600" />
                  Customer Account Load
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Assigned customer accounts per representative.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {buildSalesRepLoadMetrics(data.representatives).map((entry) => (
                  <div key={entry.rep.employeeNumber} className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {entry.rep.fullName}
                      </p>
                      <span className="text-sm font-bold text-slate-900">
                        {formatNumber(entry.rep.totalAssignedCustomers)} accounts
                        <span className="ml-2 text-xs font-medium text-slate-500">
                          {formatNumber(entry.rep.totalOrdersGenerated)} orders
                        </span>
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${Math.max(entry.barWidthPercentage, 2)}%` }}
                        role="img"
                        aria-label={`${entry.rep.fullName} customer load bar`}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Performance Breakdown
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Representative</TableHead>
                  <TableHead>Office</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Assigned Customers</TableHead>
                  <TableHead className="text-right">Orders Generated</TableHead>
                  <TableHead className="text-right">Revenue Generated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.representatives.map((rep) => (
                  <TableRow key={rep.employeeNumber}>
                    <TableCell className="font-medium text-slate-900">
                      {rep.fullName}
                    </TableCell>
                    <TableCell>{rep.officeCode}</TableCell>
                    <TableCell>{rep.city}</TableCell>
                    <TableCell className="text-right">
                      {formatNumber(rep.totalAssignedCustomers)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(rep.totalOrdersGenerated)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-900">
                      {formatCurrency(rep.totalRevenueGenerated)}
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
