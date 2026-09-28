import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { formatCurrency } from "../../../lib/utils";
import { Customer } from "../../../types/customers";

export function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Number</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Location</TableHead>
          <TableHead className="text-right">Credit Limit</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.customerNumber}>
            <TableCell className="font-medium text-slate-900">
              {customer.customerNumber}
            </TableCell>
            <TableCell>{customer.customerName}</TableCell>
            <TableCell>
              {customer.contactFirstName} {customer.contactLastName}
            </TableCell>
            <TableCell>
              {customer.city}, {customer.country}
            </TableCell>
            <TableCell className="text-right">
              {customer.creditLimit === null ? "-" : formatCurrency(customer.creditLimit)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
