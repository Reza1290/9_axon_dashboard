import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { LoginRequest, LoginResult } from "../../types/auth";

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
