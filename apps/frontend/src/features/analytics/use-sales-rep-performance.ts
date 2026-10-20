"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { SalesRepPerformanceReport } from "../../types/analytics";
import { buildSalesRepPerformanceEndpoint } from "./api";

export function useSalesRepPerformance(): ApiQueryState<SalesRepPerformanceReport> {
  return useApiQuery<SalesRepPerformanceReport>(
    buildSalesRepPerformanceEndpoint()
  );
}
