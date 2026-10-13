"use client";

import React from "react";
import { Users } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import { useCustomers } from "../use-customers";
import { CustomerTable } from "./customer-table";

export function CustomersDirectory() {
  const { data, error, isLoading } = useCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Customers Directory
        </h1>
        <p className="text-sm text-slate-500">
          Customer credit limit tracking and purchasing history.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading customers...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers available"
          description="Customer records will appear here once the backend repository is connected."
        />
      ) : (
        <CustomerTable customers={data.items} />
      )}
    </div>
  );
}
