import { AUTH_TOKEN_STORAGE_KEY, getBaseUrl } from "../../lib/api-client";
import { SalesOverviewQuery } from "../../types/sales";
import { buildSalesExportEndpoint } from "./api";

export interface CsvExportResult {
  ok: boolean;
  filename?: string;
  error?: string;
}

export function parseFilename(disposition: string | null): string | null {
  if (!disposition) {
    return null;
  }
  const match = /filename="?([^";]+)"?/.exec(disposition);
  return match ? match[1].trim() : null;
}

export function buildExportFilename(query: SalesOverviewQuery = {}): string {
  const parts = ["sales-trend"];
  if (query.startDate) {
    parts.push(query.startDate);
  }
  if (query.endDate) {
    parts.push(query.endDate);
  }
  return `${parts.join("-")}.csv`.replace(/[^A-Za-z0-9._-]/g, "-");
}

export async function downloadSalesTrendCsv(
  query: SalesOverviewQuery = {}
): Promise<CsvExportResult> {
  if (typeof window === "undefined") {
    return { ok: false, error: "CSV export is only available in the browser" };
  }

  const headers = new Headers();
  const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${getBaseUrl()}${buildSalesExportEndpoint(query)}`, {
      credentials: "include",
      headers,
    });

    if (!response.ok) {
      return { ok: false, error: `Export failed with status ${response.status}` };
    }

    const blob = await response.blob();
    const filename =
      parseFilename(response.headers.get("Content-Disposition")) ??
      buildExportFilename(query);
    const objectUrl = window.URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(objectUrl);

    return { ok: true, filename };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to export CSV",
    };
  }
}
