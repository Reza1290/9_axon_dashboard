export interface DeadStockItem {
  productCode: string;
  productName: string;
  productLine: string;
  quantityInStock: number;
  buyPrice: number;
  tiedCapital: number;
}

export interface DeadStockSummary {
  totalDeadStockItems: number;
  totalTiedCapital: number;
  items: DeadStockItem[];
}

export interface DeadStockQuery {
  productLine?: string;
}

export type VendorSortBy = "revenue" | "quantity" | "products";

export interface VendorMetric {
  vendorName: string;
  totalProducts: number;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface VendorPerformance {
  vendors: VendorMetric[];
}

export interface VendorQuery {
  limit?: number;
  sortBy?: VendorSortBy;
}

export interface OnHoldOrder {
  orderNumber: number;
  orderDate: string;
  customerNumber: number;
  customerName: string;
  totalProducts: number;
  orderValue: number;
  comments: string | null;
}

export interface OnHoldSummary {
  blockedOrderCount: number;
  totalRevenueAtRisk: number;
  orders: OnHoldOrder[];
}

export interface SlowestFulfillment {
  orderNumber: number;
  customerName: string;
  orderDate: string;
  shippedDate: string;
  leadTimeDays: number;
  status: string;
}

export interface FulfillmentSLAMetric {
  averageFulfillmentDays: number;
  medianFulfillmentDays: number;
  slowestFulfillments: SlowestFulfillment[];
}

export interface FulfillmentSlaQuery {
  startDate?: string;
  endDate?: string;
}

export interface SalesRepPerformance {
  employeeNumber: number;
  fullName: string;
  officeCode: string;
  city: string;
  totalAssignedCustomers: number;
  totalOrdersGenerated: number;
  totalRevenueGenerated: number;
}

export interface SalesRepPerformanceReport {
  representatives: SalesRepPerformance[];
}

export interface TopMarket {
  country: string;
  customerCount: number;
  orderCount: number;
  totalRevenue: number;
  revenueSharePercentage: number;
}

export interface MarketDistribution {
  totalCountries: number;
  topMarkets: TopMarket[];
}
