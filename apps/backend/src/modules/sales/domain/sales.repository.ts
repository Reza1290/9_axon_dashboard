import { UserRole } from "../../auth/domain/user.entity";

export interface UserContext {
  userId: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
}

export interface SalesQueryFilter {
  startDate?: string;
  endDate?: string;
  officeCode?: string;
  productLine?: string;
}

export interface RevenueKPI {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
}

export interface SalesTrendPoint {
  period: string;
  revenue: number;
  orderCount: number;
}

export interface ISalesRepository {
  getRevenueKPI(user: UserContext, filter: SalesQueryFilter): Promise<RevenueKPI>;
  getRevenueTrend(user: UserContext, filter: SalesQueryFilter): Promise<SalesTrendPoint[]>;
}
