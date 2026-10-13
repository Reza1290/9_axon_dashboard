"use client";

import { useMemo } from "react";
import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { SalesOverview, SalesOverviewQuery } from "../../types/sales";
import { buildSalesOverviewEndpoint } from "./api";

export function useSalesOverview(
  query: SalesOverviewQuery = {}
): ApiQueryState<SalesOverview> {
  const endpoint = useMemo(() => buildSalesOverviewEndpoint(query), [query]);
  return useApiQuery<SalesOverview>(endpoint);
}
