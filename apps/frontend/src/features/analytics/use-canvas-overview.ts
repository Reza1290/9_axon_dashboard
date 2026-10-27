"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CanvasOverviewData, CanvasOverviewQuery } from "../../types/analytics";
import { buildCanvasOverviewEndpoint } from "./api";
import { useApiQuery } from "../../lib/use-api-query";

export type DatePreset = "all" | "2003" | "2004" | "2005";

export interface UseCanvasOverviewResult {
  data: CanvasOverviewData | null;
  isLoading: boolean;
  error: string | null;
  filters: CanvasOverviewQuery;
  activePreset: DatePreset | null;
  setFilter: (key: keyof CanvasOverviewQuery, value?: string) => void;
  toggleProductLine: (productLine: string) => void;
  toggleCountry: (country: string) => void;
  clearFilters: () => void;
  setDatePreset: (preset: DatePreset) => void;
  refetch: () => void;
}

function syncUrl(newFilters: CanvasOverviewQuery): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams();
  if (newFilters.startDate) params.set("startDate", newFilters.startDate);
  if (newFilters.endDate) params.set("endDate", newFilters.endDate);
  if (newFilters.productLine) params.set("productLine", newFilters.productLine);
  if (newFilters.country) params.set("country", newFilters.country);
  if (newFilters.officeCode) params.set("officeCode", newFilters.officeCode);

  const queryString = params.toString();
  const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
  window.history.replaceState(null, "", newUrl);
}

function getInitialFilters(initial: CanvasOverviewQuery): CanvasOverviewQuery {
  if (typeof window !== "undefined" && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const fromUrl: CanvasOverviewQuery = {};
    const startDate = params.get("startDate");
    const endDate = params.get("endDate");
    const productLine = params.get("productLine");
    const country = params.get("country");
    const officeCode = params.get("officeCode");

    if (startDate) fromUrl.startDate = startDate;
    if (endDate) fromUrl.endDate = endDate;
    if (productLine) fromUrl.productLine = productLine;
    if (country) fromUrl.country = country;
    if (officeCode) fromUrl.officeCode = officeCode;

    return { ...initial, ...fromUrl };
  }
  return initial;
}

export function useCanvasOverview(
  initialFilters: CanvasOverviewQuery = {}
): UseCanvasOverviewResult {
  const [filters, setFilters] = useState<CanvasOverviewQuery>(() =>
    getInitialFilters(initialFilters)
  );

  const endpoint = useMemo(
    () => buildCanvasOverviewEndpoint(filters),
    [filters]
  );

  const { data, error, isLoading, refetch } = useApiQuery<CanvasOverviewData>(endpoint);

  useEffect(() => {
    syncUrl(filters);
  }, [filters]);

  const activePreset = useMemo((): DatePreset | null => {
    if (!filters.startDate && !filters.endDate) return "all";
    if (filters.startDate === "2003-01-01" && filters.endDate === "2003-12-31") return "2003";
    if (filters.startDate === "2004-01-01" && filters.endDate === "2004-12-31") return "2004";
    if (filters.startDate === "2005-01-01" && filters.endDate === "2005-12-31") return "2005";
    return null;
  }, [filters]);

  const setFilter = useCallback((key: keyof CanvasOverviewQuery, value?: string) => {
    setFilters((prev) => {
      const updated = { ...prev };
      if (!value) {
        delete updated[key];
      } else {
        updated[key] = value;
      }
      return updated;
    });
  }, []);

  const toggleProductLine = useCallback((productLine: string) => {
    setFilters((prev) => {
      const updated = { ...prev };
      if (updated.productLine === productLine) {
        delete updated.productLine;
      } else {
        updated.productLine = productLine;
      }
      return updated;
    });
  }, []);

  const toggleCountry = useCallback((country: string) => {
    setFilters((prev) => {
      const updated = { ...prev };
      if (updated.country === country) {
        delete updated.country;
      } else {
        updated.country = country;
      }
      return updated;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const setDatePreset = useCallback((preset: DatePreset) => {
    setFilters((prev) => {
      const updated = { ...prev };
      if (preset === "all") {
        delete updated.startDate;
        delete updated.endDate;
      } else if (preset === "2003") {
        updated.startDate = "2003-01-01";
        updated.endDate = "2003-12-31";
      } else if (preset === "2004") {
        updated.startDate = "2004-01-01";
        updated.endDate = "2004-12-31";
      } else if (preset === "2005") {
        updated.startDate = "2005-01-01";
        updated.endDate = "2005-12-31";
      }
      return updated;
    });
  }, []);

  return {
    data,
    isLoading,
    error,
    filters,
    activePreset,
    setFilter,
    toggleProductLine,
    toggleCountry,
    clearFilters,
    setDatePreset,
    refetch,
  };
}
