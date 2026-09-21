export interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
}

export interface ISalesRepository {
  getOverviewMetrics(startDate?: Date, endDate?: Date): Promise<SalesMetrics>;
}
