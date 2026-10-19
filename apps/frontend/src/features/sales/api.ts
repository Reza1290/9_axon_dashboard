import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { SalesOverview, SalesOverviewQuery, SalesTrend } from "../../types/sales";

function buildFilterParams(query: SalesOverviewQuery = {}): string {
  const params = new URLSearchParams();
  if (query.startDate) {
    params.set("startDate", query.startDate);
  }
  if (query.endDate) {
    params.set("endDate", query.endDate);
  }
  if (query.officeCode) {
    params.set("officeCode", query.officeCode);
  }
  if (query.productLine) {
    params.set("productLine", query.productLine);
  }
  return params.toString();
}

export function buildSalesOverviewEndpoint(query: SalesOverviewQuery = {}): string {
  const queryString = buildFilterParams(query);
  return queryString ? `/sales/kpi?${queryString}` : "/sales/kpi";
}

export function buildSalesExportEndpoint(query: SalesOverviewQuery = {}): string {
  const queryString = buildFilterParams(query);
  return queryString ? `/sales/export?${queryString}` : "/sales/export";
}

export function buildSalesTrendEndpoint(query: SalesOverviewQuery = {}): string {
  const queryString = buildFilterParams(query);
  return queryString ? `/sales/trend?${queryString}` : "/sales/trend";
}

export function fetchSalesOverview(
  query: SalesOverviewQuery = {}
): Promise<ApiResponse<SalesOverview>> {
  return apiClient<SalesOverview>(buildSalesOverviewEndpoint(query));
}

export function fetchSalesTrend(
  query: SalesOverviewQuery = {}
): Promise<ApiResponse<SalesTrend>> {
  return apiClient<SalesTrend>(buildSalesTrendEndpoint(query));
}
