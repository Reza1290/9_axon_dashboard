"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { OnHoldSummary } from "../../types/analytics";
import { buildOnHoldOrdersEndpoint } from "./api";

export function useOnHoldOrders(): ApiQueryState<OnHoldSummary> {
  return useApiQuery<OnHoldSummary>(buildOnHoldOrdersEndpoint());
}
