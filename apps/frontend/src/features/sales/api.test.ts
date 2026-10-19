import { describe, expect, it } from "vitest";
import {
  buildSalesExportEndpoint,
  buildSalesOverviewEndpoint,
  buildSalesTrendEndpoint,
} from "./api";

describe("buildSalesOverviewEndpoint", () => {
  it("returns the base path when no filters are provided", () => {
    expect(buildSalesOverviewEndpoint()).toBe("/sales/kpi");
  });

  it("serializes provided filters as query parameters", () => {
    const endpoint = buildSalesOverviewEndpoint({
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      productLine: "Classic Cars",
    });

    expect(endpoint).toBe(
      "/sales/kpi?startDate=2024-01-01&endDate=2024-12-31&productLine=Classic+Cars"
    );
  });
});

describe("buildSalesTrendEndpoint", () => {
  it("returns the base path when no filters are provided", () => {
    expect(buildSalesTrendEndpoint()).toBe("/sales/trend");
  });

  it("serializes provided filters as query parameters", () => {
    const endpoint = buildSalesTrendEndpoint({
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      officeCode: "1",
      productLine: "Ships",
    });

    expect(endpoint).toBe(
      "/sales/trend?startDate=2024-01-01&endDate=2024-12-31&officeCode=1&productLine=Ships"
    );
  });
});

describe("buildSalesExportEndpoint", () => {
  it("returns the export base path when no filters are provided", () => {
    expect(buildSalesExportEndpoint()).toBe("/sales/export");
  });

  it("serializes provided filters as query parameters", () => {
    const endpoint = buildSalesExportEndpoint({
      startDate: "2024-01-01T00:00:00.000Z",
      endDate: "2024-12-31T00:00:00.000Z",
      productLine: "Classic Cars",
    });

    expect(endpoint).toBe(
      "/sales/export?startDate=2024-01-01T00%3A00%3A00.000Z&endDate=2024-12-31T00%3A00%3A00.000Z&productLine=Classic+Cars"
    );
  });
});
