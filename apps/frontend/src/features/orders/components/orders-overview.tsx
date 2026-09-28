"use client";

import React from "react";
import { Package } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import { useOrders } from "../use-orders";
import { OrderTable } from "./order-table";

export function OrdersOverview() {
  const { data, error, isLoading } = useOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Orders and Inventory
        </h1>
        <p className="text-sm text-slate-500">
          Order fulfillment status and warehouse stock monitoring.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading orders...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders available"
          description="Order records will appear here once the backend repository is connected."
        />
      ) : (
        <OrderTable orders={data} />
      )}
    </div>
  );
}
