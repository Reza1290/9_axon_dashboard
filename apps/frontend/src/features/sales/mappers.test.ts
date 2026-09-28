import { describe, expect, it } from "vitest";
import { SalesMetrics } from "../../types/sales";
import { buildKpiItems } from "./mappers";

const METRICS: SalesMetrics = {
  totalRevenue: 1250000.5,
  totalOrders: 326,
  averageOrderValue: 3834.35,
  totalCustomers: 98,
};

describe("buildKpiItems", () => {
  it("maps every sales metric to a labelled KPI", () => {
    const items = buildKpiItems(METRICS);

    expect(items.map((item) => item.title)).toEqual([
      "Total Revenue",
      "Active Customers",
      "Total Orders",
      "Avg Order Value",
    ]);
  });

  it("formats monetary and count metrics correctly", () => {
    const items = buildKpiItems(METRICS);

    expect(items[0].value).toBe("$1,250,000.50");
    expect(items[1].value).toBe("98");
    expect(items[2].value).toBe("326");
    expect(items[3].value).toBe("$3,834.35");
  });
});
