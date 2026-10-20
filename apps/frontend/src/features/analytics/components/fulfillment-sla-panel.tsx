"use client";

import React from "react";
import { Timer } from "lucide-react";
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
import { formatDate, formatNumber } from "../../../lib/utils";
import { SlowestFulfillment } from "../../../types/analytics";
import {
  DEFAULT_SLA_THRESHOLD_DAYS,
  bucketFulfillmentsByLeadTime,
  formatAverageDays,
  formatLeadTimeDays,
  isOverSlaThreshold,
} from "../mappers";
import { useFulfillmentSla } from "../use-fulfillment-sla";

function formatShipmentCount(count: number): string {
  return `${count} shipment${count === 1 ? "" : "s"}`;
}

function DistributionBar({ bucket, maxCount }: { bucket: { label: string; count: number }; maxCount: number }) {
  const heightPercentage = maxCount > 0 ? (bucket.count / maxCount) * 100 : 0;

  return (
    <div className="flex flex-1 min-w-0 flex-col items-center gap-2">
      <span className="text-xs font-semibold text-slate-700">
        {formatNumber(bucket.count)}
      </span>
      <div className="flex h-36 w-full max-w-16 items-end overflow-hidden rounded-lg bg-slate-100">
        <div
          className="w-full rounded-lg bg-sky-500 transition-all"
          style={{ height: `${Math.max(heightPercentage, bucket.count > 0 ? 6 : 0)}%` }}
          role="img"
          aria-label={`${bucket.label}: ${formatShipmentCount(bucket.count)}`}
        />
      </div>
      <span className="text-center text-[11px] font-medium text-slate-500">
        {bucket.label}
      </span>
    </div>
  );
}

function SlaStatusBadge({ fulfillment }: { fulfillment: SlowestFulfillment }) {
  return isOverSlaThreshold(fulfillment.leadTimeDays) ? (
    <Badge variant="warning">{`Over SLA (${DEFAULT_SLA_THRESHOLD_DAYS}d)`}</Badge>
  ) : (
    <Badge variant="success">Within SLA</Badge>
  );
}

export function FulfillmentSlaPanel() {
  const { data, error, isLoading } = useFulfillmentSla();
  const distribution = data ? bucketFulfillmentsByLeadTime(data.slowestFulfillments) : [];
  const maxCount = Math.max(1, ...distribution.map((bucket) => bucket.count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Shipping SLA Monitor
        </h1>
        <p className="text-sm text-slate-500">
          Delivery duration distribution and SLA breach alerts for shipped orders.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading shipping SLA metrics...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data ? (
        <EmptyState
          icon={Timer}
          title="No fulfillment data available"
          description="Shipping metrics will appear once orders are fulfilled and tracked."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Average Shipping Time
                </span>
                <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                  <Timer className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">
                {formatAverageDays(data.averageFulfillmentDays)}
                <span className="ml-1 text-sm font-medium text-slate-500">days</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Mean lead time from order date to shipment across all orders.
              </p>
            </Card>
            <Card className="p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Median Shipping Time
              </span>
              <div className="mt-3 text-2xl font-bold text-slate-900">
                {formatAverageDays(data.medianFulfillmentDays)}
                <span className="ml-1 text-sm font-medium text-slate-500">days</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Midpoint of the fulfillment distribution; less sensitive to outliers.
              </p>
            </Card>
          </div>

          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Shipping Time Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Lead time buckets across slowest fulfilments monitored.
              </p>
            </div>
            <div className="flex gap-5 overflow-x-auto px-6 pb-6 pt-2 sm:gap-8">
              {distribution.map((bucket) => (
                <DistributionBar key={bucket.label} bucket={bucket} maxCount={maxCount} />
              ))}
            </div>
          </Card>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              SLA Violation Alerts
            </h2>
            {data.slowestFulfillments.length === 0 ? (
              <EmptyState
                icon={Timer}
                title="No slow fulfilments recorded"
                description="Orders exceeding the normal shipping threshold will be alerted here."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead>Shipped Date</TableHead>
                    <TableHead className="text-right">Lead Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>SLA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.slowestFulfillments.map((fulfillment) => (
                    <TableRow key={fulfillment.orderNumber}>
                      <TableCell className="font-medium text-slate-900">
                        {fulfillment.orderNumber}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {fulfillment.customerName}
                      </TableCell>
                      <TableCell>{formatDate(fulfillment.orderDate)}</TableCell>
                      <TableCell>{formatDate(fulfillment.shippedDate)}</TableCell>
                      <TableCell className="text-right">
                        {formatLeadTimeDays(fulfillment.leadTimeDays)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={fulfillment.status === "Shipped" ? "info" : "neutral"}>
                          {fulfillment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <SlaStatusBadge fulfillment={fulfillment} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
