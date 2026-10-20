"use client";

import React from "react";
import { TriangleAlert } from "lucide-react";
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
import { formatCurrency, formatDate, formatNumber } from "../../../lib/utils";
import { OnHoldOrder } from "../../../types/analytics";
import { buildOnHoldCards } from "../mappers";
import { useOnHoldOrders } from "../use-on-hold-orders";
import { AnalyticsSummaryCards } from "./analytics-summary-cards";

function buildNote(comments: string | null): string {
  return comments ? comments : "No obstruction note recorded";
}

function OnHoldReasonBadge({ order }: { order: OnHoldOrder }) {
  return <Badge variant="warning">{order.comments ? "Blocked" : "Unclassified"}</Badge>;
}

export function OnHoldRiskPanel() {
  const { data, error, isLoading } = useOnHoldOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Order Risk Monitor
        </h1>
        <p className="text-sm text-slate-500">
          Operational risk of delayed orders currently on hold.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading on hold orders...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.orders.length === 0 ? (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center gap-4 rounded-xl border-rose-200 bg-rose-50 p-5">
            <div className="rounded-lg bg-rose-100 p-2.5 text-rose-600">
              <TriangleAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Revenue at Risk
              </p>
              <p className="text-sm text-rose-700">No pending order currently at risk.</p>
            </div>
          </Card>
          <EmptyState
            icon={TriangleAlert}
            title="No on hold orders"
            description="Orders flagged On Hold by operations will surface here."
          />
        </div>
      ) : (
        <>
          <AnalyticsSummaryCards items={buildOnHoldCards(data)} accent="danger" />

          <Card className="flex flex-wrap items-center gap-4 rounded-xl border-rose-200 bg-gradient-to-r from-rose-50 via-orange-50 to-amber-50 p-5">
            <div className="rounded-lg bg-rose-100 p-2.5 text-rose-600">
              <TriangleAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Revenue at Risk
              </p>
              <p className="text-sm text-amber-700">
                Requires management attention before clearing or cancelling.
              </p>
            </div>
          </Card>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Pending Orders
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Order Date</TableHead>
                  <TableHead className="text-right">Order Value</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead>Status Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.orders.map((order) => (
                  <TableRow key={order.orderNumber}>
                    <TableCell className="font-medium text-slate-900">
                      {formatNumber(order.orderNumber)}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      {order.customerName}
                    </TableCell>
                    <TableCell>{formatDate(order.orderDate)}</TableCell>
                    <TableCell className="text-right font-medium text-rose-700">
                      {formatCurrency(order.orderValue)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(order.totalProducts)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <OnHoldReasonBadge order={order} />
                        <span className="text-slate-600">{buildNote(order.comments)}</span>
                      </div>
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
