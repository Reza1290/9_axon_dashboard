"use client";

import { useMemo } from "react";
import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { DeadStockQuery, DeadStockSummary } from "../../types/analytics";
import { buildDeadStockEndpoint } from "./api";

export function useDeadStock(
  query: DeadStockQuery = {}
): ApiQueryState<DeadStockSummary> {
  const endpoint = useMemo(() => buildDeadStockEndpoint(query), [query]);
  return useApiQuery<DeadStockSummary>(endpoint);
}
