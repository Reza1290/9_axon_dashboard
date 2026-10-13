import { describe, expect, it } from "vitest";
import { buildExportFilename, parseFilename } from "./export-csv";

describe("parseFilename", () => {
  it("returns null when the header is missing", () => {
    expect(parseFilename(null)).toBeNull();
    expect(parseFilename("")).toBeNull();
  });

  it("extracts a quoted filename", () => {
    expect(parseFilename('attachment; filename="sales-trend.csv"')).toBe("sales-trend.csv");
  });

  it("extracts an unquoted filename", () => {
    expect(parseFilename("attachment; filename=sales-trend.csv")).toBe("sales-trend.csv");
  });

  it("ignores trailing directives", () => {
    expect(parseFilename('attachment; filename="report.csv"; size=10')).toBe("report.csv");
  });
});

describe("buildExportFilename", () => {
  it("defaults to sales-trend when no filters are present", () => {
    expect(buildExportFilename()).toBe("sales-trend.csv");
  });

  it("includes the requested period and strips unsafe characters", () => {
    expect(buildExportFilename({ startDate: "2024-01-01", endDate: "2024/02/02" })).toBe(
      "sales-trend-2024-01-01-2024-02-02.csv"
    );
  });
});
