import {
  DeadStockSummary,
  VendorMetric,
  OnHoldSummary,
  FulfillmentSLAMetric,
  SalesRepPerformance,
  MarketDistribution,
  CanvasOverviewFilter,
  CanvasOverviewData,
} from "../domain/analytics.types";

export interface DeadStockQueryDTO {
  productLine?: string;
}

export interface VendorQueryDTO {
  limit?: number;
  sortBy?: "revenue" | "quantity" | "products";
}

export interface FulfillmentSlaQueryDTO {
  startDate?: string;
  endDate?: string;
}

export type CanvasOverviewQueryDTO = CanvasOverviewFilter;

export type DeadStockResponseDTO = DeadStockSummary;

export interface VendorResponseDTO {
  vendors: VendorMetric[];
}

export type OnHoldResponseDTO = OnHoldSummary;

export type FulfillmentSlaResponseDTO = FulfillmentSLAMetric;

export interface SalesRepResponseDTO {
  representatives: SalesRepPerformance[];
}

export type GeographicDistributionResponseDTO = MarketDistribution;

export type CanvasOverviewResponseDTO = CanvasOverviewData;
