import React from "react";
import { Badge, BadgeVariant } from "../../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Order } from "../../../types/orders";

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  Shipped: "success",
  Resolved: "success",
  "In Process": "info",
  Processing: "info",
  Cancelled: "danger",
  Disputed: "warning",
  "On Hold": "warning",
};

function statusVariant(status: string): BadgeVariant {
  return STATUS_VARIANTS[status] ?? "neutral";
}

export function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Order Date</TableHead>
          <TableHead>Required Date</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.orderNumber}>
            <TableCell className="font-medium text-slate-900">{order.orderNumber}</TableCell>
            <TableCell>{order.customerNumber}</TableCell>
            <TableCell>{order.orderDate}</TableCell>
            <TableCell>{order.requiredDate}</TableCell>
            <TableCell>
              <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
