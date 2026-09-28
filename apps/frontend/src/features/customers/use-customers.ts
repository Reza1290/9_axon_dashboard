"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { Customer } from "../../types/customers";

export function useCustomers(): ApiQueryState<Customer[]> {
  return useApiQuery<Customer[]>("/customers");
}
