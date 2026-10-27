import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import {
  DeadStockQuery,
  DeadStockSummary,
  FulfillmentSlaQuery,
  FulfillmentSLAMetric,
  MarketDistribution,
  OnHoldSummary,
  SalesRepPerformanceReport,
  VendorPerformance,
  VendorQuery,
  VendorSortBy,
  CanvasOverviewQuery,
  CanvasOverviewData,
} from "../../types/analytics";

function appendParam(params: URLSearchParams, key: string, value: string): void {
  params.set(key, value);
}

function buildQueryString(
  build: (params: URLSearchParams) => void
): string {
  const params = new URLSearchParams();
  build(params);
  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export function buildDeadStockEndpoint(query: DeadStockQuery = {}): string {
  return `${"/analytics/products/dead-stock"}${buildQueryString((params) => {
    if (query.productLine) {
      appendParam(params, "productLine", query.productLine);
    }
  })}`;
}

export function buildVendorsEndpoint(query: VendorQuery = {}): string {
  return `${"/analytics/vendors"}${buildQueryString((params) => {
    if (query.limit !== undefined) {
      appendParam(params, "limit", String(query.limit));
    }
    if (query.sortBy) {
      appendParam(params, "sortBy", query.sortBy);
    }
  })}`;
}

export function buildOnHoldOrdersEndpoint(): string {
  return "/analytics/orders/on-hold";
}

export function buildFulfillmentSlaEndpoint(
  query: FulfillmentSlaQuery = {}
): string {
  return `${"/analytics/orders/fulfillment-sla"}${buildQueryString((params) => {
    if (query.startDate) {
      appendParam(params, "startDate", query.startDate);
    }
    if (query.endDate) {
      appendParam(params, "endDate", query.endDate);
    }
  })}`;
}

export const VENDOR_SORT_BY_VALUES: readonly VendorSortBy[] = [
  "revenue",
  "quantity",
  "products",
];

export function buildSalesRepPerformanceEndpoint(): string {
  return "/analytics/sales-reps/performance";
}

export function buildMarketDistributionEndpoint(): string {
  return "/analytics/geography/distribution";
}

export function buildCanvasOverviewEndpoint(query: CanvasOverviewQuery = {}): string {
  return `${"/analytics/canvas/overview"}${buildQueryString((params) => {
    if (query.startDate) {
      appendParam(params, "startDate", query.startDate);
    }
    if (query.endDate) {
      appendParam(params, "endDate", query.endDate);
    }
    if (query.officeCode) {
      appendParam(params, "officeCode", query.officeCode);
    }
    if (query.productLine) {
      appendParam(params, "productLine", query.productLine);
    }
    if (query.country) {
      appendParam(params, "country", query.country);
    }
  })}`;
}

export function fetchDeadStock(
  query: DeadStockQuery = {}
): Promise<ApiResponse<DeadStockSummary>> {
  return apiClient<DeadStockSummary>(buildDeadStockEndpoint(query));
}

export function fetchVendorPerformance(
  query: VendorQuery = {}
): Promise<ApiResponse<VendorPerformance>> {
  return apiClient<VendorPerformance>(buildVendorsEndpoint(query));
}

export function fetchOnHoldOrders(): Promise<ApiResponse<OnHoldSummary>> {
  return apiClient<OnHoldSummary>(buildOnHoldOrdersEndpoint());
}

export function fetchFulfillmentSla(
  query: FulfillmentSlaQuery = {}
): Promise<ApiResponse<FulfillmentSLAMetric>> {
  return apiClient<FulfillmentSLAMetric>(buildFulfillmentSlaEndpoint(query));
}

export function fetchSalesRepPerformance(): Promise<
  ApiResponse<SalesRepPerformanceReport>
> {
  return apiClient<SalesRepPerformanceReport>(
    buildSalesRepPerformanceEndpoint()
  );
}

export function fetchMarketDistribution(): Promise<
  ApiResponse<MarketDistribution>
> {
  return apiClient<MarketDistribution>(buildMarketDistributionEndpoint());
}

export function fetchCanvasOverview(
  query: CanvasOverviewQuery = {}
): Promise<ApiResponse<CanvasOverviewData>> {
  return apiClient<CanvasOverviewData>(buildCanvasOverviewEndpoint(query));
}
