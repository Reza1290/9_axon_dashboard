import { UserContext } from "../../sales/domain/sales.repository";
import {
  DeadStockSummary,
  VendorMetric,
  OnHoldSummary,
  FulfillmentSLAMetric,
  SalesRepPerformance,
  MarketDistribution,
  CanvasOverviewFilter,
  CanvasOverviewData,
} from "./analytics.types";

export interface IAnalyticsRepository {
  getDeadStock(productLine?: string): Promise<DeadStockSummary>;
  getVendorPerformance(
    limit?: number,
    sortBy?: "revenue" | "quantity" | "products"
  ): Promise<VendorMetric[]>;
  getOnHoldOrders(user: UserContext): Promise<OnHoldSummary>;
  getFulfillmentSLA(startDate?: string, endDate?: string): Promise<FulfillmentSLAMetric>;
  getSalesRepPerformance(user: UserContext): Promise<SalesRepPerformance[]>;
  getGeographicDistribution(): Promise<MarketDistribution>;
  getCanvasOverview(user: UserContext, filter: CanvasOverviewFilter): Promise<CanvasOverviewData>;
}
