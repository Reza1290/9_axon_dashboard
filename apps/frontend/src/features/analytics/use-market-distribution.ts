"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { MarketDistribution } from "../../types/analytics";
import { buildMarketDistributionEndpoint } from "./api";

export function useMarketDistribution(): ApiQueryState<MarketDistribution> {
  return useApiQuery<MarketDistribution>(buildMarketDistributionEndpoint());
}
