import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { SalesOverview, SalesOverviewQuery } from "../../types/sales";

export function buildSalesOverviewEndpoint(query: SalesOverviewQuery = {}): string {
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
  const queryString = params.toString();
  return queryString ? `/sales/kpi?${queryString}` : "/sales/kpi";
}

export function fetchSalesOverview(
  query: SalesOverviewQuery = {}
): Promise<ApiResponse<SalesOverview>> {
  return apiClient<SalesOverview>(buildSalesOverviewEndpoint(query));
}
