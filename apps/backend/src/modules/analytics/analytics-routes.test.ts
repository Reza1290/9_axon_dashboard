import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../../app";
import { dbPool } from "../../core/database/connection";
import { JwtTokenService } from "../auth/infrastructure/jwt-token-service";
import { UserRole } from "../auth/domain/user.entity";

describe("Analytics Endpoints & RBAC Test Suite", () => {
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

  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(dbPool, "execute").mockImplementation(async (sql: unknown) => {
      const sqlStr = String(sql);

      if (sqlStr.includes("od.productCode IS NULL")) {
        return [
          [
            {
              productCode: "S18_3233",
              productName: "1985 Toyota Supra",
              productLine: "Classic Cars",
              quantityInStock: 7733,
              buyPrice: "50.16",
              tiedCapital: "38787.72",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("p.productVendor AS vendorName")) {
        return [
          [
            {
              vendorName: "Min Lin Diecast",
              totalProducts: 13,
              totalQuantitySold: 12890,
              totalRevenue: "1150420.50",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("o.status = 'On Hold'")) {
        return [
          [
            {
              orderNumber: 10334,
              orderDate: "2004-11-19",
              customerNumber: 141,
              customerName: "Euro+ Shopping Channel",
              totalProducts: 6,
              orderValue: "45320.10",
              comments: "On hold for credit clearance",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("AVG(DATEDIFF(o.shippedDate, o.orderDate))")) {
        return [[{ avgLeadTime: "3.74" }], []] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("SELECT DATEDIFF(o.shippedDate, o.orderDate) AS leadTimeDays")) {
        return [[{ leadTimeDays: 2 }, { leadTimeDays: 3 }, { leadTimeDays: 4 }], []] as unknown as [
          unknown,
          unknown
        ];
      }

      if (sqlStr.includes("ORDER BY leadTimeDays DESC")) {
        return [
          [
            {
              orderNumber: 10165,
              customerName: "Dragon Souveniers, Ltd.",
              orderDate: "2003-10-22",
              shippedDate: "2003-11-11",
              leadTimeDays: 20,
              status: "Shipped",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("e.jobTitle LIKE '%Sales Rep%'")) {
        return [
          [
            {
              employeeNumber: 1370,
              fullName: "Gerard Hernandez",
              officeCode: "4",
              city: "Paris",
              totalAssignedCustomers: 11,
              totalOrdersGenerated: 42,
              totalRevenueGenerated: "1258230.15",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("GROUP BY p.productCode, p.productName, p.productLine, p.buyPrice")) {
        return [
          [
            {
              productCode: "S10_1949",
              productName: "1952 Alpine Renault 1300",
              productLine: "Classic Cars",
              quantitySold: 300,
              totalRevenue: "45000.00",
              buyPrice: "98.58",
              totalCost: "29574.00",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("COALESCE(SUM(od.quantityOrdered * p.buyPrice), 0) AS totalCost")) {
        return [
          [
            {
              totalRevenue: "150000.00",
              totalOrders: 75,
              totalQuantitySold: 2500,
              totalCustomers: 30,
              totalCost: "90000.00",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("GROUP BY DATE_FORMAT(o.orderDate, '%Y-%m')")) {
        return [
          [
            {
              period: "2004-01",
              revenue: "50000.00",
              orderCount: 25,
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      if (sqlStr.includes("GROUP BY p.productLine")) {
        return [
          [
            {
              productLine: "Classic Cars",
              revenue: "60000.00",
              quantitySold: 1200,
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

      if (sqlStr.includes("c.country")) {
        return [
          [
            {
              country: "USA",
              customerCount: 36,
              orderCount: 112,
              totalRevenue: "3410500.00",
            },
            {
              country: "Germany",
              customerCount: 13,
              orderCount: 40,
              totalRevenue: "1120400.00",
            },
          ],
          [],
        ] as unknown as [unknown, unknown];
      }

      return [[], []] as unknown as [unknown, unknown];
    });
  });

  describe("Authentication Gate (401)", () => {
    const endpoints = [
      "/api/v1/analytics/canvas/overview",
      "/api/v1/analytics/products/dead-stock",
      "/api/v1/analytics/vendors",
      "/api/v1/analytics/orders/on-hold",
      "/api/v1/analytics/orders/fulfillment-sla",
      "/api/v1/analytics/sales-reps/performance",
      "/api/v1/analytics/geography/distribution",
    ];

    endpoints.forEach((ep) => {
      it(`should reject unauthenticated call to ${ep} with 401`, async () => {
        const res = await request(app).get(ep);
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
      });
    });
  });

  describe("Role-Based Access Control (403 for STAFF on restricted endpoints)", () => {
    const restrictedForStaff = [
      "/api/v1/analytics/products/dead-stock",
      "/api/v1/analytics/vendors",
      "/api/v1/analytics/orders/fulfillment-sla",
      "/api/v1/analytics/sales-reps/performance",
      "/api/v1/analytics/geography/distribution",
    ];

    restrictedForStaff.forEach((ep) => {
      it(`should return 403 Forbidden for STAFF on ${ep}`, async () => {
        const staffToken = createToken("STAFF", 1165);
        const res = await request(app)
          .get(ep)
          .set("Cookie", [`axon_token=${staffToken}`]);

        expect(res.status).toBe(403);
        expect(res.body.success).toBe(false);
        expect(res.body.error.code).toBe("ForbiddenError");
      });
    });

    it("should allow STAFF to access /api/v1/analytics/orders/on-hold with 200", async () => {
      const staffToken = createToken("STAFF", 1165);
      const res = await request(app)
        .get("/api/v1/analytics/orders/on-hold")
        .set("Cookie", [`axon_token=${staffToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.blockedOrderCount).toBe(1);
    });

    it("should allow STAFF to access /api/v1/analytics/canvas/overview with 200 and masked financial metrics", async () => {
      const staffToken = createToken("STAFF", 1165);
      const res = await request(app)
        .get("/api/v1/analytics/canvas/overview")
        .set("Cookie", [`axon_token=${staffToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.kpi.totalRevenue).toBe(150000);
      // STAFF masking (SEC-10 & FR-06)
      expect(res.body.data.kpi.grossProfit).toBeNull();
      expect(res.body.data.kpi.profitMargin).toBeNull();
      expect(res.body.data.topProducts[0].buyPrice).toBeNull();
      expect(res.body.data.topProducts[0].grossProfit).toBeNull();
    });
  });

  describe("Authorized Access & Query Scenarios (200)", () => {
    it("should return canvas overview for ADMINISTRATOR with full financial metrics", async () => {
      const adminToken = createToken("ADMINISTRATOR");
      const res = await request(app)
        .get("/api/v1/analytics/canvas/overview?productLine=Classic%20Cars&country=USA")
        .set("Cookie", [`axon_token=${adminToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.kpi.totalRevenue).toBe(150000);
      expect(res.body.data.kpi.grossProfit).toBe(60000);
      expect(res.body.data.kpi.profitMargin).toBe(40);
      expect(res.body.data.topProducts[0].buyPrice).toBe(98.58);
      expect(res.body.data.appliedFilters.productLine).toBe("Classic Cars");
      expect(res.body.data.appliedFilters.country).toBe("USA");
      expect(res.body.data.metadata.availableProductLines.length).toBeGreaterThan(0);
    });

    it("should reject invalid query parameters for canvas overview with 422", async () => {
      const adminToken = createToken("ADMINISTRATOR");
      const res = await request(app)
        .get("/api/v1/analytics/canvas/overview?startDate=invalid-date")
        .set("Cookie", [`axon_token=${adminToken}`]);

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return dead stock items with productLine filter for ADMINISTRATOR", async () => {
      const adminToken = createToken("ADMINISTRATOR");
      const res = await request(app)
        .get("/api/v1/analytics/products/dead-stock?productLine=Classic%20Cars")
        .set("Cookie", [`axon_token=${adminToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalDeadStockItems).toBe(1);
      expect(res.body.data.items[0].productName).toBe("1985 Toyota Supra");
    });

    it("should return vendor performance for EXECUTIVE", async () => {
      const execToken = createToken("EXECUTIVE");
      const res = await request(app)
        .get("/api/v1/analytics/vendors?limit=5&sortBy=revenue")
        .set("Cookie", [`axon_token=${execToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.vendors.length).toBe(1);
      expect(res.body.data.vendors[0].vendorName).toBe("Min Lin Diecast");
    });

    it("should return fulfillment SLA metrics for ADMINISTRATOR", async () => {
      const adminToken = createToken("ADMINISTRATOR");
      const res = await request(app)
        .get("/api/v1/analytics/orders/fulfillment-sla?startDate=2003-01-01&endDate=2004-12-31")
        .set("Cookie", [`axon_token=${adminToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.averageFulfillmentDays).toBe(3.74);
      expect(res.body.data.medianFulfillmentDays).toBe(3);
      expect(res.body.data.slowestFulfillments.length).toBe(1);
    });

    it("should return sales representative performance for MANAGER", async () => {
      const mgrToken = createToken("MANAGER");
      const res = await request(app)
        .get("/api/v1/analytics/sales-reps/performance")
        .set("Cookie", [`axon_token=${mgrToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.representatives.length).toBe(1);
      expect(res.body.data.representatives[0].fullName).toBe("Gerard Hernandez");
    });

    it("should return geographic distribution for EXECUTIVE", async () => {
      const execToken = createToken("EXECUTIVE");
      const res = await request(app)
        .get("/api/v1/analytics/geography/distribution")
        .set("Cookie", [`axon_token=${execToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalCountries).toBe(2);
      expect(res.body.data.topMarkets[0].country).toBe("USA");
      expect(res.body.data.topMarkets[0].revenueSharePercentage).toBeGreaterThan(0);
    });
  });
});
