"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { CustomerListResponse } from "../../types/customers";

export function useCustomers(): ApiQueryState<CustomerListResponse> {
  return useApiQuery<CustomerListResponse>("/customers");
}
