import { SalesTrendPoint } from "../domain/sales.repository";

const FORMULA_PREFIX = /^[ \t\r\n]*[=+\-@|%\t\r]/;
const NEEDS_QUOTING = /[",\r\n]/;

export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const neutralized = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;

  if (NEEDS_QUOTING.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  return neutralized;
}

export function toCsv(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>
): string {
  const allRows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>> = [
    headers,
    ...rows,
  ];
  const lines = allRows.map((row) => row.map(escapeCsvCell).join(","));
  return `${lines.join("\r\n")}\r\n`;
}

export const TREND_CSV_HEADERS = ["Period", "Revenue", "Orders"] as const;

export function buildTrendCsv(trends: readonly SalesTrendPoint[]): string {
  return toCsv(
    TREND_CSV_HEADERS,
    trends.map((trend) => [trend.period, trend.revenue, trend.orderCount])
  );
}

export function buildExportFilename(query: {
  startDate?: string;
  endDate?: string;
}): string {
  const parts = ["sales-trend"];
  if (query.startDate) {
    parts.push(query.startDate);
  }
  if (query.endDate) {
    parts.push(query.endDate);
  }
  return `${parts.join("-")}.csv`.replace(/[^A-Za-z0-9._-]/g, "-");
}
