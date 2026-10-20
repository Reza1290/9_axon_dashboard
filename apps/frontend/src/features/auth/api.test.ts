import { afterEach, describe, expect, it, vi } from "vitest";
import { API_BASE_URL } from "../../lib/api-client";
import { login, logout } from "./api";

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

describe("login", () => {
  it("posts the credentials to the auth login endpoint", async () => {
    mockFetch({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({ success: true, data: { token: "t", user: {} } }),
    });

    await login({ email: "admin@axon.internal", password: "secret" });

    expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/auth/login`, {
      credentials: "include",
      method: "POST",
      headers: expect.any(Headers),
      body: JSON.stringify({ email: "admin@axon.internal", password: "secret" }),
    });
  });
});

describe("logout", () => {
  it("sends a POST request to the auth logout endpoint", async () => {
    mockFetch({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({ success: true, message: "Logged out successfully" }),
    });

    const response = await logout();

    expect(response.success).toBe(true);
    expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/auth/logout`, {
      credentials: "include",
      method: "POST",
      headers: expect.any(Headers),
    });
  });
});
