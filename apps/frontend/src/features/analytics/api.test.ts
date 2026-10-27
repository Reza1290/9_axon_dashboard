import { describe, expect, it } from "vitest";
import {
  buildDeadStockEndpoint,
  buildFulfillmentSlaEndpoint,
  buildMarketDistributionEndpoint,
  buildOnHoldOrdersEndpoint,
  buildSalesRepPerformanceEndpoint,
  buildVendorsEndpoint,
  buildCanvasOverviewEndpoint,
} from "./api";

describe("buildDeadStockEndpoint", () => {
  it("returns the base path when no query is provided", () => {
    expect(buildDeadStockEndpoint()).toBe("/analytics/products/dead-stock");
  });

  it("serializes the product line filter as a query parameter", () => {
    expect(buildDeadStockEndpoint({ productLine: "Classic Cars" })).toBe(
      "/analytics/products/dead-stock?productLine=Classic+Cars"
    );
  });
});

describe("buildVendorsEndpoint", () => {
  it("returns the base path when no query is provided", () => {
    expect(buildVendorsEndpoint()).toBe("/analytics/vendors");
  });

  it("serializes sortBy and limit as query parameters", () => {
    expect(buildVendorsEndpoint({ sortBy: "quantity", limit: 5 })).toBe(
      "/analytics/vendors?limit=5&sortBy=quantity"
    );
  });

  it("serializes sortBy alone without limit", () => {
    expect(buildVendorsEndpoint({ sortBy: "revenue" })).toBe(
      "/analytics/vendors?sortBy=revenue"
    );
  });
});

describe("buildOnHoldOrdersEndpoint", () => {
  it("returns the on hold orders base path", () => {
    expect(buildOnHoldOrdersEndpoint()).toBe("/analytics/orders/on-hold");
  });
});

describe("buildFulfillmentSlaEndpoint", () => {
  it("returns the base path when no dates are provided", () => {
    expect(buildFulfillmentSlaEndpoint()).toBe(
      "/analytics/orders/fulfillment-sla"
    );
  });

  it("serializes the date range as query parameters", () => {
    expect(
      buildFulfillmentSlaEndpoint({ startDate: "2004-01-01", endDate: "2004-12-31" })
    ).toBe("/analytics/orders/fulfillment-sla?startDate=2004-01-01&endDate=2004-12-31");
  });
});

describe("buildSalesRepPerformanceEndpoint", () => {
  it("returns the sales reps base path", () => {
    expect(buildSalesRepPerformanceEndpoint()).toBe(
      "/analytics/sales-reps/performance"
    );
  });
});

describe("buildMarketDistributionEndpoint", () => {
  it("returns the geography base path", () => {
    expect(buildMarketDistributionEndpoint()).toBe(
      "/analytics/geography/distribution"
    );
  });
});

describe("buildCanvasOverviewEndpoint", () => {
  it("returns base path when no filters provided", () => {
    expect(buildCanvasOverviewEndpoint()).toBe("/analytics/canvas/overview");
  });

  it("serializes multiple dimensional filter parameters", () => {
    expect(
      buildCanvasOverviewEndpoint({
        startDate: "2004-01-01",
        endDate: "2004-12-31",
        officeCode: "1",
        productLine: "Classic Cars",
        country: "USA",
      })
    ).toBe(
      "/analytics/canvas/overview?startDate=2004-01-01&endDate=2004-12-31&officeCode=1&productLine=Classic+Cars&country=USA"
    );
  });
});
