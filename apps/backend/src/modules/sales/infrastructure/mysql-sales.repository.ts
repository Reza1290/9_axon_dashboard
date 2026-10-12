import { Pool, RowDataPacket } from "mysql2/promise";
import {
  ISalesRepository,
  UserContext,
  SalesQueryFilter,
  RevenueKPI,
  SalesTrendPoint,
} from "../domain/sales.repository";
import { dbPool } from "../../../core/database/connection";
import { env } from "../../../core/config/env";

interface KPIRow extends RowDataPacket {
  totalRevenue: string | number | null;
  totalOrders: number;
  totalCustomers: number;
}

interface TrendRow extends RowDataPacket {
  period: string;
  revenue: string | number | null;
  orderCount: number;
}

export class MysqlSalesRepository implements ISalesRepository {
  constructor(
    private readonly pool: Pool = dbPool,
    private readonly cmDb: string = env.CLASSICMODELS_DB_NAME
  ) {}

  private buildWhereClause(
    user: UserContext,
    filter: SalesQueryFilter
  ): { clause: string; params: (string | number)[] } {
    const conditions: string[] = ["1=1"];
    const params: (string | number)[] = [];

    if (user.role === "STAFF") {
      conditions.push("c.salesRepEmployeeNumber = ?");
      params.push(user.employeeNumber ?? -1);
    } else if (user.role === "MANAGER") {
      const managerConditions: string[] = [];
      if (user.officeCode) {
        managerConditions.push("e.officeCode = ?");
        params.push(user.officeCode);
      }
      if (user.employeeNumber) {
        managerConditions.push("e.reportsTo = ?");
        params.push(user.employeeNumber);
        managerConditions.push("e.employeeNumber = ?");
        params.push(user.employeeNumber);
      }
      if (managerConditions.length > 0) {
        conditions.push(`(${managerConditions.join(" OR ")})`);
      }
    }

    if (filter.startDate) {
      conditions.push("o.orderDate >= ?");
      params.push(filter.startDate);
    }

    if (filter.endDate) {
      conditions.push("o.orderDate <= ?");
      params.push(filter.endDate);
    }

    if (filter.officeCode) {
      conditions.push("e.officeCode = ?");
      params.push(filter.officeCode);
    }

    if (filter.productLine) {
      conditions.push("p.productLine = ?");
      params.push(filter.productLine);
    }

    return {
      clause: conditions.join(" AND "),
      params,
    };
  }

  public async getRevenueKPI(user: UserContext, filter: SalesQueryFilter): Promise<RevenueKPI> {
    const { clause, params } = this.buildWhereClause(user, filter);

    const query = `
      SELECT 
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS totalRevenue,
        COUNT(DISTINCT o.orderNumber) AS totalOrders,
        COUNT(DISTINCT o.customerNumber) AS totalCustomers
      FROM ${this.cmDb}.orders o
      JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      JOIN ${this.cmDb}.products p ON od.productCode = p.productCode
      WHERE ${clause}
    `;

    const [rows] = await this.pool.execute<KPIRow[]>(query, params);
    const row = rows[0];

    const revenue = row?.totalRevenue ? Number(row.totalRevenue) : 0;
    const orders = row?.totalOrders ? Number(row.totalOrders) : 0;
    const customers = row?.totalCustomers ? Number(row.totalCustomers) : 0;
    const aov = orders > 0 ? Number((revenue / orders).toFixed(2)) : 0;

    return {
      totalRevenue: Number(revenue.toFixed(2)),
      totalOrders: orders,
      averageOrderValue: aov,
      totalCustomers: customers,
    };
  }

  public async getRevenueTrend(
    user: UserContext,
    filter: SalesQueryFilter
  ): Promise<SalesTrendPoint[]> {
    const { clause, params } = this.buildWhereClause(user, filter);

    const query = `
      SELECT 
        DATE_FORMAT(o.orderDate, '%Y-%m') AS period,
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS revenue,
        COUNT(DISTINCT o.orderNumber) AS orderCount
      FROM ${this.cmDb}.orders o
      JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      JOIN ${this.cmDb}.products p ON od.productCode = p.productCode
      WHERE ${clause}
      GROUP BY DATE_FORMAT(o.orderDate, '%Y-%m')
      ORDER BY period ASC
    `;

    const [rows] = await this.pool.execute<TrendRow[]>(query, params);

    return rows.map((r) => ({
      period: r.period,
      revenue: Number(Number(r.revenue || 0).toFixed(2)),
      orderCount: Number(r.orderCount || 0),
    }));
  }
}
