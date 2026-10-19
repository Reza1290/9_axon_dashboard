import { describe, expect, it, vi } from "vitest";
import { buildExportFilename, downloadSalesTrendCsv, parseFilename } from "./export-csv";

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

describe("downloadSalesTrendCsv", () => {
  it("returns error when invoked outside the browser", async () => {
    const result = await downloadSalesTrendCsv();
    expect(result).toEqual({
      ok: false,
      error: "CSV export is only available in the browser",
    });
  });

  it("downloads file and returns success in simulated browser environment", async () => {
    const originalWindow = globalThis.window;
    const mockAnchor = {
      href: "",
      download: "",
      click: vi.fn(),
      remove: vi.fn(),
    } as unknown as HTMLAnchorElement;

    const mockDocument = {
      createElement: vi.fn().mockReturnValue(mockAnchor),
      body: {
        appendChild: vi.fn(),
      },
    } as unknown as Document;

    const createObjectURLSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:http://localhost/test-uuid");
    const revokeObjectURLSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});

    const mockLocalStorage: Partial<Storage> = {
      getItem: vi.fn().mockReturnValue("mock-token"),
    };

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({
        "Content-Disposition": 'attachment; filename="server-trend.csv"',
      }),
      blob: () => Promise.resolve(new Blob(["Period,Revenue\r\n2024-01,100\r\n"])),
    });

    const mockWindow = {
      localStorage: mockLocalStorage as Storage,
      URL,
    } as unknown as Window & typeof globalThis;

    globalThis.window = mockWindow;
    globalThis.document = mockDocument;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;

    try {
      const result = await downloadSalesTrendCsv();
      expect(result).toEqual({ ok: true, filename: "server-trend.csv" });
      expect(mockFetch).toHaveBeenCalled();
      expect(mockAnchor.click).toHaveBeenCalled();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith("blob:http://localhost/test-uuid");
    } finally {
      globalThis.window = originalWindow;
      delete (globalThis as { document?: Document }).document;
      globalThis.fetch = originalFetch;
      createObjectURLSpy.mockRestore();
      revokeObjectURLSpy.mockRestore();
    }
  });

  it("handles non-200 responses in simulated browser environment", async () => {
    const originalWindow = globalThis.window;
    const mockLocalStorage: Partial<Storage> = {
      getItem: vi.fn().mockReturnValue(null),
    };

    const mockWindow = {
      localStorage: mockLocalStorage as Storage,
      URL,
    } as unknown as Window & typeof globalThis;

    globalThis.window = mockWindow;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    try {
      const result = await downloadSalesTrendCsv();
      expect(result.ok).toBe(false);
      expect(result.error).toBe("Export failed with status 500");
    } finally {
      globalThis.window = originalWindow;
      globalThis.fetch = originalFetch;
    }
  });
});
