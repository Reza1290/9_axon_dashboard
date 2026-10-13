import { afterEach, describe, expect, it, vi } from "vitest";
import { API_BASE_URL, apiClient } from "./api-client";

interface FakeResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}

function mockFetch(response: FakeResponse | Error): void {
  const fetchMock = vi.fn();
  if (response instanceof Error) {
    fetchMock.mockRejectedValue(response);
  } else {
    fetchMock.mockResolvedValue(response);
  }
  vi.stubGlobal("fetch", fetchMock);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("apiClient", () => {
  it("returns the parsed payload on a successful response", async () => {
    mockFetch({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({ success: true, data: { value: 1 } }),
    });

    const response = await apiClient<{ value: number }>("/test");

    expect(response).toEqual({ success: true, data: { value: 1 } });
    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/test`,
      expect.objectContaining({ headers: expect.any(Headers) })
    );
  });

  it("returns the error envelope for a failed HTTP response", async () => {
    mockFetch({
      ok: false,
      status: 404,
      statusText: "Not Found",
      json: async () => ({
        success: false,
        error: { code: "NOT_FOUND", message: "missing resource" },
      }),
    });

    const response = await apiClient("/missing");

    expect(response.success).toBe(false);
    expect(response.error?.code).toBe("NOT_FOUND");
  });

  it("falls back to an HTTP status code when the error body is not JSON", async () => {
    mockFetch({
      ok: false,
      status: 500,
      statusText: "Server Error",
      json: async () => {
        throw new Error("invalid body");
      },
    });

    const response = await apiClient("/failure");

    expect(response.error?.code).toBe("HTTP_500");
  });

  it("reports INVALID_RESPONSE when a success body is not JSON", async () => {
    mockFetch({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => {
        throw new Error("invalid body");
      },
    });

    const response = await apiClient("/invalid");

    expect(response.error?.code).toBe("INVALID_RESPONSE");
  });

  it("reports NETWORK_ERROR when the request rejects", async () => {
    mockFetch(new Error("connection refused"));

    const response = await apiClient("/offline");

    expect(response.success).toBe(false);
    expect(response.error?.code).toBe("NETWORK_ERROR");
    expect(response.error?.message).toBe("connection refused");
  });

  it("passes credentials include and attaches authorization header from storage", async () => {
    const fakeStorage: Record<string, string> = { axon_auth_token: "test_jwt_token" };
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => fakeStorage[key] ?? null,
      },
    });

    mockFetch({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({ success: true, data: {} }),
    });

    await apiClient("/secure");

    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/secure",
      expect.objectContaining({
        credentials: "include",
        headers: expect.any(Headers),
      })
    );

    const callArgs = vi.mocked(fetch).mock.calls[0];
    const headers = callArgs[1]?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer test_jwt_token");
  });
});
