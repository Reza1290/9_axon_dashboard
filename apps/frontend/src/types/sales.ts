export interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
}

export interface SalesPeriod {
  startDate?: string;
  endDate?: string;
}

export interface SalesOverview {
  metrics: SalesMetrics;
  period: SalesPeriod;
}

export interface SalesOverviewQuery {
  startDate?: string;
  endDate?: string;
  productLine?: string;
}
