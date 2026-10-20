"use client";

import React from "react";
import { PackageX } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Card } from "../../../components/ui/card";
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
import { useDeadStock } from "../use-dead-stock";
import { buildDeadStockCards } from "../mappers";
import { AnalyticsSummaryCards } from "./analytics-summary-cards";

export function DeadStockPanel() {
  const { data, error, isLoading } = useDeadStock();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dead Stock Inventory
        </h1>
        <p className="text-sm text-slate-500">
          Products holding warehouse stock without recorded sales movement.
        </p>
      </div>

      {isLoading ? (
        <Card className="flex items-center justify-center gap-3 p-12">
          <Spinner />
          <span className="text-sm text-slate-500">Loading dead stock data...</span>
        </Card>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={PackageX}
          title="No dead stock detected"
          description="Every stocked product currently shows recorded sales movement."
        />
      ) : (
        <>
          <AnalyticsSummaryCards
            items={buildDeadStockCards(data)}
            accent="danger"
          />
          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Dead Stock Items
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Code</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Product Line</TableHead>
                  <TableHead className="text-right">Stock on Hand</TableHead>
                  <TableHead className="text-right">Tied Capital</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((item) => (
                  <TableRow key={item.productCode}>
                    <TableCell className="font-mono text-xs text-slate-900">
                      {item.productCode}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      {item.productName}
                    </TableCell>
                    <TableCell>{item.productLine}</TableCell>
                    <TableCell className="text-right">
                      {formatNumber(item.quantityInStock)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-900">
                      {formatCurrency(item.tiedCapital)}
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
