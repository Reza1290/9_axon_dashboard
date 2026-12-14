import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { LoginRequest, LoginResult } from "../../types/auth";

export interface OidcClientConfig {
  enabled: boolean;
  issuerUrl: string | null;
  clientId: string;
}

export function login(request: LoginRequest): Promise<ApiResponse<LoginResult>> {
  return apiClient<LoginResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function logout(): Promise<ApiResponse<null | undefined>> {
  return apiClient<null | undefined>("/auth/logout", {
    method: "POST",
  });
}

export function fetchOidcConfig(): Promise<ApiResponse<OidcClientConfig>> {
  return apiClient<OidcClientConfig>("/auth/oidc-config", {
    method: "GET",
  });
}
