"use client";

import { useCallback, useState } from "react";
import { LoginRequest, LoginResult } from "../../types/auth";
import { login } from "./api";

export interface LoginState {
  isLoading: boolean;
  error: string | null;
  result: LoginResult | null;
  submit: (credentials: LoginRequest) => Promise<LoginResult | null>;
}

export function useLogin(): LoginState {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LoginResult | null>(null);

  const submit = useCallback(
    async (credentials: LoginRequest): Promise<LoginResult | null> => {
      setIsLoading(true);
      setError(null);

      const response = await login(credentials);
      setIsLoading(false);

      if (response.success && response.data !== undefined) {
        setResult(response.data);
        return response.data;
      }

      setError(response.error?.message ?? "Unable to sign in");
      return null;
    },
    []
  );

  return { isLoading, error, result, submit };
}
