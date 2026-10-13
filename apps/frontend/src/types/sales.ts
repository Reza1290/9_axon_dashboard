export interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
}

export interface SalesFilter {
  startDate?: string;
  endDate?: string;
  officeCode?: string;
  productLine?: string;
}

export interface SalesPeriod {
  startDate?: string;
  endDate?: string;
}

export interface SalesOverview {
  metrics: SalesMetrics;
  filter: SalesFilter;
  period?: SalesPeriod;
}

export interface SalesOverviewQuery {
  startDate?: string;
  endDate?: string;
  officeCode?: string;
  productLine?: string;
}
