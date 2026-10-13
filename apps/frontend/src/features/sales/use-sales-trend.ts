"use client";

import { useMemo } from "react";
import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { SalesOverviewQuery, SalesTrend } from "../../types/sales";
import { buildSalesTrendEndpoint } from "./api";

export function useSalesTrend(
  query: SalesOverviewQuery = {}
): ApiQueryState<SalesTrend> {
  const endpoint = useMemo(() => buildSalesTrendEndpoint(query), [query]);
  return useApiQuery<SalesTrend>(endpoint);
}
