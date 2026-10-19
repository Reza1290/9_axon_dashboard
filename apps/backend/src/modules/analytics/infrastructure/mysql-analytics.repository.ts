import { Pool, RowDataPacket } from "mysql2/promise";
import { IAnalyticsRepository } from "../domain/analytics.repository";
import {
  DeadStockSummary,
  DeadStockItem,
  VendorMetric,
  OnHoldSummary,
  OnHoldOrder,
  FulfillmentSLAMetric,
  SlowestFulfillment,
  SalesRepPerformance,
  MarketDistribution,
  TopMarket,
} from "../domain/analytics.types";
import { UserContext } from "../../sales/domain/sales.repository";
import { dbPool } from "../../../core/database/connection";
import { env } from "../../../core/config/env";

interface DeadStockRow extends RowDataPacket {
  productCode: string;
  productName: string;
  productLine: string;
  quantityInStock: number;
  buyPrice: string | number;
  tiedCapital: string | number;
}

interface VendorRow extends RowDataPacket {
  vendorName: string;
  totalProducts: number;
  totalQuantitySold: string | number;
  totalRevenue: string | number;
}

interface OnHoldRow extends RowDataPacket {
  orderNumber: number;
  orderDate: string;
  customerNumber: number;
  customerName: string;
  totalProducts: number;
  orderValue: string | number;
  comments: string | null;
}

interface SlowestRow extends RowDataPacket {
  orderNumber: number;
  customerName: string;
  orderDate: string;
  shippedDate: string;
  leadTimeDays: number;
  status: string;
}

interface AvgRow extends RowDataPacket {
  avgLeadTime: string | number | null;
}

interface LeadTimeRow extends RowDataPacket {
  leadTimeDays: number;
}

interface SalesRepRow extends RowDataPacket {
  employeeNumber: number;
  fullName: string;
  officeCode: string;
  city: string;
  totalAssignedCustomers: number;
  totalOrdersGenerated: number;
  totalRevenueGenerated: string | number;
}

interface GeoRow extends RowDataPacket {
  country: string;
  customerCount: number;
  orderCount: number;
  totalRevenue: string | number;
}

export class MysqlAnalyticsRepository implements IAnalyticsRepository {
  constructor(
    private readonly pool: Pool = dbPool,
    private readonly cmDb: string = env.CLASSICMODELS_DB_NAME
  ) {}

  public async getDeadStock(productLine?: string): Promise<DeadStockSummary> {
    const conditions: string[] = ["od.productCode IS NULL"];
    const params: (string | number)[] = [];

    if (productLine) {
      conditions.push("p.productLine = ?");
      params.push(productLine);
    }

    const query = `
      SELECT 
        p.productCode,
        p.productName,
        p.productLine,
        p.quantityInStock,
        p.buyPrice,
        ROUND(p.quantityInStock * p.buyPrice, 2) AS tiedCapital
      FROM ${this.cmDb}.products p
      LEFT JOIN ${this.cmDb}.orderdetails od ON p.productCode = od.productCode
      WHERE ${conditions.join(" AND ")}
      ORDER BY tiedCapital DESC
    `;

    const [rows] = await this.pool.execute<DeadStockRow[]>(query, params);

    const items: DeadStockItem[] = rows.map((r) => ({
      productCode: r.productCode,
      productName: r.productName,
      productLine: r.productLine,
      quantityInStock: Number(r.quantityInStock),
      buyPrice: Number(r.buyPrice),
      tiedCapital: Number(r.tiedCapital),
    }));

    const totalDeadStockItems = items.length;
    const totalTiedCapital = Math.round(
      items.reduce((acc, curr) => acc + curr.tiedCapital, 0) * 100
    ) / 100;

    return {
      totalDeadStockItems,
      totalTiedCapital,
      items,
    };
  }

  public async getVendorPerformance(
    limit = 10,
    sortBy: "revenue" | "quantity" | "products" = "revenue"
  ): Promise<VendorMetric[]> {
    let orderClause = "totalRevenue DESC";
    if (sortBy === "quantity") {
      orderClause = "totalQuantitySold DESC";
    } else if (sortBy === "products") {
      orderClause = "totalProducts DESC";
    }

    const query = `
      SELECT 
        p.productVendor AS vendorName,
        COUNT(DISTINCT p.productCode) AS totalProducts,
        CAST(COALESCE(SUM(od.quantityOrdered), 0) AS SIGNED) AS totalQuantitySold,
        ROUND(COALESCE(SUM(od.quantityOrdered * od.priceEach), 0), 2) AS totalRevenue
      FROM ${this.cmDb}.products p
      JOIN ${this.cmDb}.orderdetails od ON p.productCode = od.productCode
      JOIN ${this.cmDb}.orders o ON od.orderNumber = o.orderNumber
      WHERE o.status != 'Cancelled'
      GROUP BY p.productVendor
      ORDER BY ${orderClause}
      LIMIT ?
    `;

    const [rows] = await this.pool.execute<VendorRow[]>(query, [limit]);

    return rows.map((r) => ({
      vendorName: r.vendorName,
      totalProducts: Number(r.totalProducts),
      totalQuantitySold: Number(r.totalQuantitySold),
      totalRevenue: Number(r.totalRevenue),
    }));
  }

  public async getOnHoldOrders(user: UserContext): Promise<OnHoldSummary> {
    const conditions: string[] = ["o.status = 'On Hold'"];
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

    const query = `
      SELECT 
        o.orderNumber,
        DATE_FORMAT(o.orderDate, '%Y-%m-%d') AS orderDate,
        c.customerNumber,
        c.customerName,
        COUNT(od.productCode) AS totalProducts,
        ROUND(COALESCE(SUM(od.quantityOrdered * od.priceEach), 0), 2) AS orderValue,
        o.comments
      FROM ${this.cmDb}.orders o
      JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      WHERE ${conditions.join(" AND ")}
      GROUP BY o.orderNumber, o.orderDate, c.customerNumber, c.customerName, o.comments
      ORDER BY o.orderDate DESC
    `;

    const [rows] = await this.pool.execute<OnHoldRow[]>(query, params);

    const orders: OnHoldOrder[] = rows.map((r) => ({
      orderNumber: Number(r.orderNumber),
      orderDate: r.orderDate,
      customerNumber: Number(r.customerNumber),
      customerName: r.customerName,
      totalProducts: Number(r.totalProducts),
      orderValue: Number(r.orderValue),
      comments: r.comments,
    }));

    const blockedOrderCount = orders.length;
    const totalRevenueAtRisk = Math.round(
      orders.reduce((acc, curr) => acc + curr.orderValue, 0) * 100
    ) / 100;

    return {
      blockedOrderCount,
      totalRevenueAtRisk,
      orders,
    };
  }

  public async getFulfillmentSLA(
    startDate?: string,
    endDate?: string
  ): Promise<FulfillmentSLAMetric> {
    const conditions: string[] = ["o.shippedDate IS NOT NULL"];
    const params: (string | number)[] = [];

    if (startDate) {
      conditions.push("o.orderDate >= ?");
      params.push(startDate);
    }
    if (endDate) {
      conditions.push("o.orderDate <= ?");
      params.push(endDate);
    }

    const whereClause = conditions.join(" AND ");

    const avgQuery = `
      SELECT ROUND(AVG(DATEDIFF(o.shippedDate, o.orderDate)), 2) AS avgLeadTime
      FROM ${this.cmDb}.orders o
      WHERE ${whereClause}
    `;
    const [avgRows] = await this.pool.execute<AvgRow[]>(avgQuery, params);
    const averageFulfillmentDays = avgRows[0]?.avgLeadTime ? Number(avgRows[0].avgLeadTime) : 0;

    const medianQuery = `
      SELECT DATEDIFF(o.shippedDate, o.orderDate) AS leadTimeDays
      FROM ${this.cmDb}.orders o
      WHERE ${whereClause}
      ORDER BY leadTimeDays ASC
    `;
    const [leadTimeRows] = await this.pool.execute<LeadTimeRow[]>(medianQuery, params);
    let medianFulfillmentDays = 0;
    if (leadTimeRows.length > 0) {
      const mid = Math.floor(leadTimeRows.length / 2);
      if (leadTimeRows.length % 2 !== 0) {
        medianFulfillmentDays = Number(leadTimeRows[mid].leadTimeDays);
      } else {
        medianFulfillmentDays =
          Math.round(
            ((Number(leadTimeRows[mid - 1].leadTimeDays) + Number(leadTimeRows[mid].leadTimeDays)) /
              2) *
              100
          ) / 100;
      }
    }

    const slowestQuery = `
      SELECT 
        o.orderNumber,
        c.customerName,
        DATE_FORMAT(o.orderDate, '%Y-%m-%d') AS orderDate,
        DATE_FORMAT(o.shippedDate, '%Y-%m-%d') AS shippedDate,
        DATEDIFF(o.shippedDate, o.orderDate) AS leadTimeDays,
        o.status
      FROM ${this.cmDb}.orders o
      JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      WHERE ${whereClause}
      ORDER BY leadTimeDays DESC
      LIMIT 10
    `;
    const [slowestRows] = await this.pool.execute<SlowestRow[]>(slowestQuery, params);

    const slowestFulfillments: SlowestFulfillment[] = slowestRows.map((r) => ({
      orderNumber: Number(r.orderNumber),
      customerName: r.customerName,
      orderDate: r.orderDate,
      shippedDate: r.shippedDate,
      leadTimeDays: Number(r.leadTimeDays),
      status: r.status,
    }));

    return {
      averageFulfillmentDays,
      medianFulfillmentDays,
      slowestFulfillments,
    };
  }

  public async getSalesRepPerformance(user: UserContext): Promise<SalesRepPerformance[]> {
    const conditions: string[] = ["e.jobTitle LIKE '%Sales Rep%'"];
    const params: (string | number)[] = [];

    if (user.role === "MANAGER") {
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

    const query = `
      SELECT 
        e.employeeNumber,
        CONCAT(e.firstName, ' ', e.lastName) AS fullName,
        e.officeCode,
        o.city,
        COUNT(DISTINCT c.customerNumber) AS totalAssignedCustomers,
        COUNT(DISTINCT ord.orderNumber) AS totalOrdersGenerated,
        ROUND(COALESCE(SUM(od.quantityOrdered * od.priceEach), 0), 2) AS totalRevenueGenerated
      FROM ${this.cmDb}.employees e
      JOIN ${this.cmDb}.offices o ON e.officeCode = o.officeCode
      LEFT JOIN ${this.cmDb}.customers c ON e.employeeNumber = c.salesRepEmployeeNumber
      LEFT JOIN ${this.cmDb}.orders ord ON c.customerNumber = ord.customerNumber AND ord.status != 'Cancelled'
      LEFT JOIN ${this.cmDb}.orderdetails od ON ord.orderNumber = od.orderNumber
      WHERE ${conditions.join(" AND ")}
      GROUP BY e.employeeNumber, e.firstName, e.lastName, e.officeCode, o.city
      ORDER BY totalRevenueGenerated DESC
    `;

    const [rows] = await this.pool.execute<SalesRepRow[]>(query, params);

    return rows.map((r) => ({
      employeeNumber: Number(r.employeeNumber),
      fullName: r.fullName,
      officeCode: r.officeCode,
      city: r.city,
      totalAssignedCustomers: Number(r.totalAssignedCustomers),
      totalOrdersGenerated: Number(r.totalOrdersGenerated),
      totalRevenueGenerated: Number(r.totalRevenueGenerated),
    }));
  }

  public async getGeographicDistribution(): Promise<MarketDistribution> {
    const query = `
      SELECT 
        c.country,
        COUNT(DISTINCT c.customerNumber) AS customerCount,
        COUNT(DISTINCT o.orderNumber) AS orderCount,
        ROUND(COALESCE(SUM(od.quantityOrdered * od.priceEach), 0), 2) AS totalRevenue
      FROM ${this.cmDb}.customers c
      LEFT JOIN ${this.cmDb}.orders o ON c.customerNumber = o.customerNumber AND o.status != 'Cancelled'
      LEFT JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      GROUP BY c.country
      ORDER BY totalRevenue DESC
    `;

    const [rows] = await this.pool.execute<GeoRow[]>(query);

    const totalRevenueSum = rows.reduce((acc, curr) => acc + Number(curr.totalRevenue), 0);

    const topMarkets: TopMarket[] = rows.map((r) => {
      const rev = Number(r.totalRevenue);
      const share = totalRevenueSum > 0 ? Math.round((rev / totalRevenueSum) * 1000) / 10 : 0;
      return {
        country: r.country,
        customerCount: Number(r.customerCount),
        orderCount: Number(r.orderCount),
        totalRevenue: rev,
        revenueSharePercentage: share,
      };
    });

    return {
      totalCountries: topMarkets.length,
      topMarkets,
    };
  }
}
