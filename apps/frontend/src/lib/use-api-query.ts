"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient } from "./api-client";
import { ApiResponse } from "../types/api";

export interface ApiQueryState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  refetch: () => void;
}

export function useApiQuery<T>(endpoint: string): ApiQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;

    const run = async (): Promise<void> => {
      const response: ApiResponse<T> = await apiClient<T>(endpoint);
      if (cancelled) {
        return;
      }

      if (response.success && response.data !== undefined) {
        setData(response.data);
        setError(null);
      } else {
        setError(response.error?.message ?? "Unexpected API error");
      }
      setIsLoading(false);
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [endpoint, reloadKey]);

  const refetch = useCallback((): void => {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, error, isLoading, refetch };
}
