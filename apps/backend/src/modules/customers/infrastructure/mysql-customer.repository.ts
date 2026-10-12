import { Pool, RowDataPacket } from "mysql2/promise";
import { ICustomerRepository, CustomerFilter } from "../domain/customer.repository";
import { CustomerEntity } from "../domain/customer.entity";
import { UserContext } from "../../sales/domain/sales.repository";
import { dbPool } from "../../../core/database/connection";
import { env } from "../../../core/config/env";

interface CustomerRow extends RowDataPacket {
  customerNumber: number;
  customerName: string;
  contactLastName: string;
  contactFirstName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string | null;
  country: string;
  salesRepEmployeeNumber: number | null;
  creditLimit: string | number | null;
  totalOrders: number;
  totalSpent: string | number | null;
}

interface CountRow extends RowDataPacket {
  total: number;
}

export class MysqlCustomerRepository implements ICustomerRepository {
  constructor(
    private readonly pool: Pool = dbPool,
    private readonly cmDb: string = env.CLASSICMODELS_DB_NAME
  ) {}

  private buildWhereClause(
    user: UserContext,
    filter: CustomerFilter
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

    if (filter.country) {
      conditions.push("c.country = ?");
      params.push(filter.country);
    }

    if (filter.city) {
      conditions.push("c.city = ?");
      params.push(filter.city);
    }

    if (filter.search) {
      conditions.push("(c.customerName LIKE ? OR c.contactFirstName LIKE ? OR c.contactLastName LIKE ?)");
      const searchPattern = `%${filter.search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    return {
      clause: conditions.join(" AND "),
      params,
    };
  }

  public async getCustomers(
    user: UserContext,
    filter: CustomerFilter
  ): Promise<{ items: CustomerEntity[]; total: number }> {
    const { clause, params } = this.buildWhereClause(user, filter);

    const countQuery = `
      SELECT COUNT(DISTINCT c.customerNumber) AS total
      FROM ${this.cmDb}.customers c
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      WHERE ${clause}
    `;

    const [countRows] = await this.pool.execute<CountRow[]>(countQuery, params);
    const total = countRows[0]?.total ?? 0;

    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;
    const offset = (page - 1) * limit;

    const dataQuery = `
      SELECT 
        c.customerNumber,
        c.customerName,
        c.contactLastName,
        c.contactFirstName,
        c.phone,
        c.addressLine1,
        c.addressLine2,
        c.city,
        c.state,
        c.postalCode,
        c.country,
        c.salesRepEmployeeNumber,
        c.creditLimit,
        COUNT(DISTINCT o.orderNumber) AS totalOrders,
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS totalSpent
      FROM ${this.cmDb}.customers c
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      LEFT JOIN ${this.cmDb}.orders o ON c.customerNumber = o.customerNumber
      LEFT JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      WHERE ${clause}
      GROUP BY c.customerNumber
      ORDER BY c.customerName ASC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await this.pool.execute<CustomerRow[]>(dataQuery, [...params, limit, offset]);

    const items: CustomerEntity[] = rows.map((r) => ({
      customerNumber: r.customerNumber,
      customerName: r.customerName,
      contactLastName: r.contactLastName,
      contactFirstName: r.contactFirstName,
      phone: r.phone,
      addressLine1: r.addressLine1,
      addressLine2: r.addressLine2,
      city: r.city,
      state: r.state,
      postalCode: r.postalCode,
      country: r.country,
      salesRepEmployeeNumber: r.salesRepEmployeeNumber,
      creditLimit: r.creditLimit !== null ? Number(r.creditLimit) : null,
      totalOrders: Number(r.totalOrders || 0),
      totalSpent: r.totalSpent !== null ? Number(r.totalSpent) : 0,
    }));

    return { items, total };
  }

  public async getCustomerById(
    user: UserContext,
    customerNumber: number
  ): Promise<CustomerEntity | null> {
    const { clause, params } = this.buildWhereClause(user, {});

    const query = `
      SELECT 
        c.customerNumber,
        c.customerName,
        c.contactLastName,
        c.contactFirstName,
        c.phone,
        c.addressLine1,
        c.addressLine2,
        c.city,
        c.state,
        c.postalCode,
        c.country,
        c.salesRepEmployeeNumber,
        c.creditLimit,
        COUNT(DISTINCT o.orderNumber) AS totalOrders,
        COALESCE(SUM(od.quantityOrdered * od.priceEach), 0) AS totalSpent
      FROM ${this.cmDb}.customers c
      LEFT JOIN ${this.cmDb}.employees e ON c.salesRepEmployeeNumber = e.employeeNumber
      LEFT JOIN ${this.cmDb}.orders o ON c.customerNumber = o.customerNumber
      LEFT JOIN ${this.cmDb}.orderdetails od ON o.orderNumber = od.orderNumber
      WHERE c.customerNumber = ? AND ${clause}
      GROUP BY c.customerNumber
      LIMIT 1
    `;

    const [rows] = await this.pool.execute<CustomerRow[]>(query, [customerNumber, ...params]);

    if (rows.length === 0) {
      return null;
    }

    const r = rows[0];
    return {
      customerNumber: r.customerNumber,
      customerName: r.customerName,
      contactLastName: r.contactLastName,
      contactFirstName: r.contactFirstName,
      phone: r.phone,
      addressLine1: r.addressLine1,
      addressLine2: r.addressLine2,
      city: r.city,
      state: r.state,
      postalCode: r.postalCode,
      country: r.country,
      salesRepEmployeeNumber: r.salesRepEmployeeNumber,
      creditLimit: r.creditLimit !== null ? Number(r.creditLimit) : null,
      totalOrders: Number(r.totalOrders || 0),
      totalSpent: r.totalSpent !== null ? Number(r.totalSpent) : 0,
    };
  }
}
