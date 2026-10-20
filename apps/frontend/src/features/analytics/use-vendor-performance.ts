"use client";

import { useMemo } from "react";
import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { VendorPerformance, VendorQuery } from "../../types/analytics";
import { buildVendorsEndpoint } from "./api";

export function useVendorPerformance(
  query: VendorQuery = {}
): ApiQueryState<VendorPerformance> {
  const { limit, sortBy } = query;
  const endpoint = useMemo(
    () => buildVendorsEndpoint({ limit, sortBy }),
    [limit, sortBy]
  );
  return useApiQuery<VendorPerformance>(endpoint);
}
