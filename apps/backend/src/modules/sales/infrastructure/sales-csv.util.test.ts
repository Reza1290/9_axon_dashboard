import { describe, expect, it } from "vitest";
import {
  buildExportFilename,
  buildTrendCsv,
  escapeCsvCell,
  toCsv,
} from "./sales-csv.util";

describe("escapeCsvCell", () => {
  it("passes through safe alphanumeric values", () => {
    expect(escapeCsvCell("2024-01")).toBe("2024-01");
    expect(escapeCsvCell(1500)).toBe("1500");
  });

  it("neutralizes spreadsheet formula prefixes", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+1")).toBe("'+1");
    expect(escapeCsvCell("-1")).toBe("'-1");
    expect(escapeCsvCell("@cmd")).toBe("'@cmd");
    expect(escapeCsvCell("|cmd")).toBe("'|cmd");
    expect(escapeCsvCell("%total")).toBe("'%total");
    expect(escapeCsvCell("  =SUM(A1:A2)")).toBe("'  =SUM(A1:A2)");
    expect(escapeCsvCell("\t=cmd")).toBe("'\t=cmd");
    expect(escapeCsvCell("\r=cmd")).toBe("\"'\r=cmd\"");
  });

  it("treats empty values as blank cells", () => {
    expect(escapeCsvCell(null)).toBe("");
    expect(escapeCsvCell(undefined)).toBe("");
  });

  it("quotes cells containing commas, quotes, or newlines", () => {
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell("line1\nline2")).toBe('"line1\nline2"');
  });

  it("neutralizes and quotes a formula carrying delimiters", () => {
    expect(escapeCsvCell('=HYPERLINK("http://evil","x")')).toBe(
      '"\'=HYPERLINK(""http://evil"",""x"")"'
    );
  });
});

describe("toCsv", () => {
  it("joins headers and rows with CRLF and a trailing newline", () => {
    const csv = toCsv(["a", "b"], [[1, 2], [3, 4]]);
    expect(csv).toBe("a,b\r\n1,2\r\n3,4\r\n");
  });
});

describe("buildTrendCsv", () => {
  it("renders the trend header and rows", () => {
    const csv = buildTrendCsv([
      { period: "2024-01", revenue: 1000, orderCount: 5 },
      { period: "2024-02", revenue: 2500.5, orderCount: 8 },
    ]);

    expect(csv).toBe(
      "Period,Revenue,Orders\r\n2024-01,1000,5\r\n2024-02,2500.5,8\r\n"
    );
  });
});

describe("buildExportFilename", () => {
  it("defaults to sales-trend when no filters are present", () => {
    expect(buildExportFilename({})).toBe("sales-trend.csv");
  });

  it("includes the requested period and strips unsafe characters", () => {
    expect(buildExportFilename({ startDate: "2024-01-01", endDate: "2024/02/02" })).toBe(
      "sales-trend-2024-01-01-2024-02-02.csv"
    );
  });
});
