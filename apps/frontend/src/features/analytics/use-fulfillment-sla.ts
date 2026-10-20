"use client";

import { useMemo } from "react";
import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { FulfillmentSlaQuery, FulfillmentSLAMetric } from "../../types/analytics";
import { buildFulfillmentSlaEndpoint } from "./api";

export function useFulfillmentSla(
  query: FulfillmentSlaQuery = {}
): ApiQueryState<FulfillmentSLAMetric> {
  const endpoint = useMemo(() => buildFulfillmentSlaEndpoint(query), [query]);
  return useApiQuery<FulfillmentSLAMetric>(endpoint);
}
