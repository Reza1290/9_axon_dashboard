import { describe, expect, it } from "vitest";
import { SalesMetrics, SalesTrendPoint } from "../../types/sales";
import {
  buildKpiItems,
  computeTrendGeometry,
  formatTrendValue,
  toTrendSeries,
} from "./mappers";

const METRICS: SalesMetrics = {
  totalRevenue: 1250000.5,
  totalOrders: 326,
  averageOrderValue: 3834.35,
  totalCustomers: 98,
};

const TREND: SalesTrendPoint[] = [
  { period: "2024-01", revenue: 1000, orderCount: 10 },
  { period: "2024-02", revenue: 3000, orderCount: 25 },
  { period: "2024-03", revenue: 2000, orderCount: 18 },
];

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

describe("toTrendSeries", () => {
  it("extracts revenue values", () => {
    expect(toTrendSeries(TREND, "revenue").map((point) => point.value)).toEqual([
      1000, 3000, 2000,
    ]);
  });

  it("extracts order count values", () => {
    expect(toTrendSeries(TREND, "orderCount").map((point) => point.value)).toEqual([
      10, 25, 18,
    ]);
  });
});

describe("formatTrendValue", () => {
  it("formats revenue as currency", () => {
    expect(formatTrendValue(1500, "revenue")).toBe("$1,500.00");
  });

  it("formats order counts as plain numbers", () => {
    expect(formatTrendValue(1250, "orderCount")).toBe("1,250");
  });
});

describe("computeTrendGeometry", () => {
  it("returns empty geometry for an empty series", () => {
    const geometry = computeTrendGeometry([]);

    expect(geometry.points).toEqual([]);
    expect(geometry.linePath).toBe("");
    expect(geometry.areaPath).toBe("");
    expect(geometry.maxValue).toBe(0);
  });

  it("places the highest value at the top of the plot", () => {
    const geometry = computeTrendGeometry(toTrendSeries(TREND, "revenue"));

    expect(geometry.maxValue).toBe(3000);
    expect(geometry.points).toHaveLength(3);
    expect(geometry.points[1].y).toBeLessThan(geometry.points[0].y);
    expect(geometry.points[1].y).toBeLessThan(geometry.points[2].y);
  });

  it("spreads points evenly from left to right", () => {
    const geometry = computeTrendGeometry(toTrendSeries(TREND, "revenue"));

    expect(geometry.points[0].x).toBeLessThan(geometry.points[1].x);
    expect(geometry.points[1].x).toBeLessThan(geometry.points[2].x);
  });

  it("builds a closed area path derived from the line", () => {
    const geometry = computeTrendGeometry(toTrendSeries(TREND, "revenue"));

    expect(geometry.linePath.startsWith("M")).toBe(true);
    expect(geometry.areaPath.endsWith("Z")).toBe(true);
  });

  it("handles a single zero-valued point without dividing by zero", () => {
    const geometry = computeTrendGeometry([{ period: "2024-01", value: 0 }]);

    expect(geometry.points).toHaveLength(1);
    expect(Number.isFinite(geometry.points[0].y)).toBe(true);
  });
});
