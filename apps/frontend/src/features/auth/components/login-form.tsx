"use client";

import React, { FormEvent, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { useLogin } from "../use-login";
import { AUTH_TOKEN_STORAGE_KEY } from "../../../lib/api-client";

export { AUTH_TOKEN_STORAGE_KEY };

export function LoginForm() {
  const { submit, isLoading, error } = useLogin();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const result = await submit({ email, password });
    if (result) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, result.token);
      document.cookie = `axon_token=${result.token}; path=/; max-age=86400; SameSite=Lax`;
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="space-y-2 text-center">
          <div className="mb-2 inline-flex rounded-xl bg-sky-50 p-3 text-sky-600">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Axon Sales Portal
          </h1>
          <p className="text-sm text-slate-500">Secure JWT / RBAC Authentication Tier</p>
        </div>

        {error ? <Alert variant="error">{error}</Alert> : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1 block text-xs font-semibold uppercase text-slate-600"
              htmlFor="email"
            >
              Corporate Email
            </label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="user@axon.local"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-semibold uppercase text-slate-600"
              htmlFor="password"
            >
              Password
            </label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}
