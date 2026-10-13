import { ApiResponse } from "../types/api";

export const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";
  }
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:5000/api/v1"
  );
};

export const API_BASE_URL = getBaseUrl();

const buildUrl = (endpoint: string): string => {
  const baseUrl = getBaseUrl();
  return `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
};

export const AUTH_TOKEN_STORAGE_KEY = "axon_auth_token";

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (typeof window !== "undefined" && !headers.has("Authorization")) {
    const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(buildUrl(endpoint), {
      credentials: "include",
      ...options,
      headers,
    });
    const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

    if (!response.ok) {
      return {
        success: false,
        error: payload?.error ?? {
          code: `HTTP_${response.status}`,
          message: response.statusText || "Request failed",
        },
      };
    }

    if (payload === null) {
      return {
        success: false,
        error: {
          code: "INVALID_RESPONSE",
          message: "Response body is not valid JSON",
        },
      };
    }

    return payload;
  } catch (error) {
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to communicate with API",
      },
    };
  }
}
