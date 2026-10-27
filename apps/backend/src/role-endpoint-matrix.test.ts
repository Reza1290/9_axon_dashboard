import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "./app";
import { dbPool } from "./core/database/connection";
import { JwtTokenService } from "./modules/auth/infrastructure/jwt-token-service";
import { UserRole } from "./modules/auth/domain/user.entity";

describe("Role x Endpoint Matrix Test Suite (DK-24)", () => {
  const app = createApp();
  const tokenService = new JwtTokenService();

  const createToken = (role: UserRole, employeeNumber: number | null = 1165): string => {
    return tokenService.signToken({
      userId: `usr-${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@axon.internal`,
      role,
      employeeNumber,
      officeCode: "1",
    });
  };

  const roles: UserRole[] = ["ADMINISTRATOR", "EXECUTIVE", "MANAGER", "STAFF"];

  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(dbPool, "execute").mockImplementation(async (sql: unknown) => {
      const sqlStr = String(sql);

      if (sqlStr.includes("FROM users")) {
        return [
          [
            {
              id: "usr-admin",
              email: "admin@axon.internal",
              password_hash: "hash",
              role: "ADMINISTRATOR",
              employee_number: null,
              office_code: null,
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("SELECT COUNT(DISTINCT c.customerNumber)")) {
        return [[{ total: 1 }], []] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("FROM classicmodels.customers")) {
        return [
          [
            {
              customerNumber: 103,
              customerName: "Atelier graphique",
              contactLastName: "Schmitt",
              contactFirstName: "Carine",
              phone: "40.32.2555",
              addressLine1: "54, rue Royale",
              addressLine2: null,
              city: "Nantes",
              state: null,
              postalCode: "44000",
              country: "France",
              salesRepEmployeeNumber: 1370,
              salesRepName: "Gerard Hernandez",
              creditLimit: 21000.0,
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("FROM classicmodels.products")) {
        return [
          [
            {
              productCode: "S10_1949",
              productName: "1952 Alpine Renault 1300",
              productLine: "Classic Cars",
              productScale: "1:10",
              productVendor: "Classic Metal Creations",
              productDescription: "Detailed model",
              quantityInStock: 7933,
              buyPrice: 48.81,
              MSRP: 95.7,
              totalQuantitySold: 100,
              totalSalesAmount: 9570.0,
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("SELECT DISTINCT country FROM")) {
        return [
          [{ country: "France" }, { country: "USA" }],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("totalRevenue")) {
        return [
          [
            {
              totalRevenue: 500000.0,
              totalOrders: 150,
              totalQuantitySold: 3500,
              totalCustomers: 40,
              totalCost: 300000.0,
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("orderCount")) {
        return [
          [
            {
              period: "=cmd|' /C calc'!A0",
              revenue: 1234.5,
              orderCount: 7,
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      return [[], []] as unknown as [unknown, unknown];
    });
  });

  describe("Unauthenticated Access Checks (401)", () => {
    const endpoints = [
      "/api/v1/auth/me",
      "/api/v1/sales/kpi",
      "/api/v1/sales/export",
      "/api/v1/customers",
      "/api/v1/products",
      "/api/v1/analytics/canvas/overview",
    ];

    endpoints.forEach((endpoint) => {
      it(`should reject unauthenticated request to ${endpoint} with 401`, async () => {
        const response = await request(app).get(endpoint);
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });
    });
  });

  describe("Authenticated Role Access and Data Masking Matrix (DK-23 & DK-24)", () => {
    roles.forEach((role) => {
      it(`should allow ${role} to access /api/v1/sales/kpi with 200`, async () => {
        const token = createToken(role);
        const response = await request(app)
          .get("/api/v1/sales/kpi")
          .set("Cookie", [`axon_token=${token}`]);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.metrics.totalRevenue).toBeDefined();
      });

      it(`should allow ${role} to access /api/v1/analytics/canvas/overview with 200 and enforce role masking`, async () => {
        const token = createToken(role);
        const response = await request(app)
          .get("/api/v1/analytics/canvas/overview")
          .set("Cookie", [`axon_token=${token}`]);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.kpi.totalRevenue).toBe(500000);

        if (role === "STAFF") {
          expect(response.body.data.kpi.grossProfit).toBeNull();
          expect(response.body.data.kpi.profitMargin).toBeNull();
        } else {
          expect(response.body.data.kpi.grossProfit).toBe(200000);
          expect(response.body.data.kpi.profitMargin).toBe(40);
        }
      });

      it(`should enforce role masking on /api/v1/customers for ${role}`, async () => {
        const token = createToken(role);
        const response = await request(app)
          .get("/api/v1/customers")
          .set("Cookie", [`axon_token=${token}`]);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        const item = response.body.data.items[0];

        if (role === "STAFF") {
          expect(item.creditLimit).toBeUndefined();
          expect("creditLimit" in item).toBe(false);
        } else {
          expect(item.creditLimit).toBe(21000.0);
        }
      });

      it(`should enforce role masking on /api/v1/products for ${role}`, async () => {
        const token = createToken(role);
        const response = await request(app)
          .get("/api/v1/products")
          .set("Cookie", [`axon_token=${token}`]);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        const item = response.body.data.items[0];

        if (role === "STAFF") {
          expect(item.buyPrice).toBeUndefined();
          expect("buyPrice" in item).toBe(false);
        } else {
          expect(item.buyPrice).toBe(48.81);
        }
      });

      it(`should export the sales trend CSV for ${role} with injection-safe cells`, async () => {
        const token = createToken(role);
        const response = await request(app)
          .get("/api/v1/sales/export")
          .set("Cookie", [`axon_token=${token}`]);

        expect(response.status).toBe(200);
        expect(response.headers["content-type"]).toContain("text/csv");
        expect(response.headers["content-disposition"]).toContain("attachment");

        const lines = response.text.split("\r\n");
        expect(lines[0]).toBe("Period,Revenue,Orders");
        expect(lines[1].startsWith("'=")).toBe(true);
      });
    });
  });
});
