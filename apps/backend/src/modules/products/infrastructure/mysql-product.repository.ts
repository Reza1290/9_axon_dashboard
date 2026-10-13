import { Pool, RowDataPacket } from "mysql2/promise";
import {
  IProductRepository,
  ProductFilter,
  ProductLineSalesSummary,
} from "../domain/product.repository";
import { ProductEntity } from "../domain/product.entity";
import { UserContext } from "../../sales/domain/sales.repository";
import { dbPool } from "../../../core/database/connection";
import { env } from "../../../core/config/env";

interface ProductRow extends RowDataPacket {
  productCode: string;
  productName: string;
  productLine: string;
  productScale: string;
  productVendor: string;
  productDescription: string;
  quantityInStock: number;
  buyPrice: string | number;
  MSRP: string | number;
  totalQuantitySold: string | number | null;
  totalSalesAmount: string | number | null;
}

interface CountRow extends RowDataPacket {
  total: number;
}

interface LineSummaryRow extends RowDataPacket {
  productLine: string;
  totalProducts: number;
  totalQuantitySold: string | number | null;
  totalRevenue: string | number | null;
}

export class MysqlProductRepository implements IProductRepository {
  constructor(
    private readonly pool: Pool = dbPool,
    private readonly cmDb: string = env.CLASSICMODELS_DB_NAME
  ) {}

  private buildRoleCondition(user: UserContext): { condition: string; params: (string | number)[] } {
    if (user.role === "STAFF") {
      return {
        condition: "c.salesRepEmployeeNumber = ?",
        params: [user.employeeNumber ?? -1],
      };
    }

    if (user.role === "MANAGER") {
      const conditions: string[] = [];
      const params: (string | number)[] = [];
      if (user.officeCode) {
        conditions.push("e.officeCode = ?");
        params.push(user.officeCode);
      }
      if (user.employeeNumber) {
        conditions.push("e.reportsTo = ?");
        params.push(user.employeeNumber);
        conditions.push("e.employeeNumber = ?");
        params.push(user.employeeNumber);
      }
      if (conditions.length > 0) {
        return {
          condition: `(${conditions.join(" OR ")})`,
          params,
        };
      }
    }

    return { condition: "1=1", params: [] };
  }

  public async getProducts(
    user: UserContext,
    filter: ProductFilter
  ): Promise<{ items: ProductEntity[]; total: number }> {
    const { condition: roleCond, params: roleParams } = this.buildRoleCondition(user);

    const conditions: string[] = ["1=1"];
    const filterParams: (string | number)[] = [];

    if (filter.productLine) {
      conditions.push("p.productLine = ?");
      filterParams.push(filter.productLine);
    }

    if (filter.search) {
      conditions.push("(p.productName LIKE ? OR p.productCode LIKE ?)");
      const searchParam = `%${filter.search}%`;
      filterParams.push(searchParam, searchParam);
    }

    const whereClause = conditions.join(" AND ");

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ${this.cmDb}.products p
      WHERE ${whereClause}
    `;

    const [countRows] = await this.pool.execute<CountRow[]>(countQuery, filterParams);
    const total = countRows[0]?.total ?? 0;

    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;
    const offset = (page - 1) * limit;

    const dataQuery = `
      SELECT 
        p.productCode,
        p.productName,
        p.productLine,
        p.productScale,
        p.productVendor,
        p.productDescription,
        p.quantityInStock,
        p.buyPrice,
        p.MSRP,
        COALESCE(SUM(CASE WHEN ${roleCond} THEN od.quantityOrdered ELSE 0 END), 0) AS totalQuantitySold,
        COALESCE(SUM(CASE WHEN ${roleCond} THEN od.quantityOrdered * od.priceEach ELSE 0 END), 0) AS totalSalesAmount
      FROM ${this.cmDb}.products p
      LEFT JOIN ${this.cmDb}.orderdetails od ON p.productCode = od.productCode
      LEFT JOIN ${this.cmDb}.orders o ON od.orderNumber = o.orderNumber
      LEFT JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      WHERE ${whereClause}
      GROUP BY p.productCode
      ORDER BY p.productName ASC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await this.pool.execute<ProductRow[]>(dataQuery, [
      ...roleParams,
      ...roleParams,
      ...filterParams,
      limit,
      offset,
    ]);

    const items: ProductEntity[] = rows.map((r) => ({
      productCode: r.productCode,
      productName: r.productName,
      productLine: r.productLine,
      productScale: r.productScale,
      productVendor: r.productVendor,
      productDescription: r.productDescription,
      quantityInStock: Number(r.quantityInStock),
      buyPrice: Number(r.buyPrice),
      MSRP: Number(r.MSRP),
      totalQuantitySold: Number(r.totalQuantitySold || 0),
      totalSalesAmount: Number(Number(r.totalSalesAmount || 0).toFixed(2)),
    }));

    return { items, total };
  }

  public async getTopSellingProducts(user: UserContext, limit = 10): Promise<ProductEntity[]> {
    const { condition: roleCond, params: roleParams } = this.buildRoleCondition(user);

    const query = `
      SELECT 
        p.productCode,
        p.productName,
        p.productLine,
        p.productScale,
        p.productVendor,
        p.productDescription,
        p.quantityInStock,
        p.buyPrice,
        p.MSRP,
        COALESCE(SUM(od.quantityOrdered), 0) AS totalQuantitySold,
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS totalSalesAmount
      FROM ${this.cmDb}.products p
      JOIN ${this.cmDb}.orderdetails od ON p.productCode = od.productCode
      JOIN ${this.cmDb}.orders o ON od.orderNumber = o.orderNumber
      JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      WHERE ${roleCond}
      GROUP BY p.productCode
      ORDER BY totalSalesAmount DESC
      LIMIT ?
    `;

    const [rows] = await this.pool.execute<ProductRow[]>(query, [...roleParams, limit]);

    return rows.map((r) => ({
      productCode: r.productCode,
      productName: r.productName,
      productLine: r.productLine,
      productScale: r.productScale,
      productVendor: r.productVendor,
      productDescription: r.productDescription,
      quantityInStock: Number(r.quantityInStock),
      buyPrice: Number(r.buyPrice),
      MSRP: Number(r.MSRP),
      totalQuantitySold: Number(r.totalQuantitySold || 0),
      totalSalesAmount: Number(Number(r.totalSalesAmount || 0).toFixed(2)),
    }));
  }

  public async getProductLineSales(user: UserContext): Promise<ProductLineSalesSummary[]> {
    const { condition: roleCond, params: roleParams } = this.buildRoleCondition(user);

    const query = `
      SELECT 
        p.productLine,
        COUNT(DISTINCT p.productCode) AS totalProducts,
        COALESCE(SUM(od.quantityOrdered), 0) AS totalQuantitySold,
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS totalRevenue
      FROM ${this.cmDb}.products p
      LEFT JOIN ${this.cmDb}.orderdetails od ON p.productCode = od.productCode
      LEFT JOIN ${this.cmDb}.orders o ON od.orderNumber = o.orderNumber
      LEFT JOIN ${this.cmDb}.customers c ON o.customerNumber = c.customerNumber
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      WHERE ${roleCond}
      GROUP BY p.productLine
      ORDER BY totalRevenue DESC
    `;

    const [rows] = await this.pool.execute<LineSummaryRow[]>(query, roleParams);

    return rows.map((r) => ({
      productLine: r.productLine,
      totalProducts: Number(r.totalProducts || 0),
      totalQuantitySold: Number(r.totalQuantitySold || 0),
      totalRevenue: Number(Number(r.totalRevenue || 0).toFixed(2)),
    }));
  }
}
