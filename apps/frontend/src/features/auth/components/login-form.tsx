"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Alert } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { useLogin } from "../use-login";
import { fetchOidcConfig, OidcClientConfig } from "../api";
import {
  buildOidcAuthorizeUrl,
  exchangeOidcCodeForToken,
  generatePkceChallenge,
  generatePkceVerifier,
} from "../oidc-pkce";
import { AUTH_TOKEN_STORAGE_KEY } from "../../../lib/api-client";

export { AUTH_TOKEN_STORAGE_KEY };

const PKCE_VERIFIER_KEY = "axon_oidc_verifier";
const PKCE_STATE_KEY = "axon_oidc_state";

const persistSessionAndRedirect = (token: string): void => {
  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  const isHttps = window.location.protocol === "https:";
  const secureFlag = isHttps ? "; Secure; SameSite=Strict" : "; SameSite=Lax";
  document.cookie = `axon_token=${token}; path=/; max-age=86400${secureFlag}`;
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/";
};

export function LoginForm() {
  const { submit, isLoading, error } = useLogin();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [oidcConfig, setOidcConfig] = useState<OidcClientConfig | null>(null);
  const [oidcError, setOidcError] = useState<string | null>(null);
  const [isOidcPending, setIsOidcPending] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    const initOidc = async (): Promise<void> => {
      const configRes = await fetchOidcConfig();
      if (cancelled || !configRes.success || !configRes.data) {
        return;
      }
      setOidcConfig(configRes.data);

      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const state = params.get("state");
      if (!code || !configRes.data.enabled || !configRes.data.issuerUrl) {
        return;
      }

      const expectedState = window.sessionStorage.getItem(PKCE_STATE_KEY);
      const codeVerifier = window.sessionStorage.getItem(PKCE_VERIFIER_KEY);
      window.sessionStorage.removeItem(PKCE_STATE_KEY);
      window.sessionStorage.removeItem(PKCE_VERIFIER_KEY);

      if (!codeVerifier || !state || state !== expectedState) {
        setOidcError("Invalid OIDC state or missing PKCE verifier");
        return;
      }

      setIsOidcPending(true);
      try {
        const redirectUri = `${window.location.origin}/login`;
        const tokens = await exchangeOidcCodeForToken({
          issuerUrl: configRes.data.issuerUrl,
          clientId: configRes.data.clientId,
          code,
          redirectUri,
          codeVerifier,
        });
        persistSessionAndRedirect(tokens.access_token);
      } catch {
        setOidcError("Unable to complete Keycloak SSO sign-in");
        setIsOidcPending(false);
      }
    };

    void initOidc();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOidcLogin = async (): Promise<void> => {
    if (!oidcConfig?.enabled || !oidcConfig.issuerUrl) {
      return;
    }
    setOidcError(null);
    setIsOidcPending(true);
    const verifier = generatePkceVerifier();
    const state = generatePkceVerifier(24);
    const challenge = await generatePkceChallenge(verifier);
    window.sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    window.sessionStorage.setItem(PKCE_STATE_KEY, state);

    const authorizeUrl = buildOidcAuthorizeUrl({
      issuerUrl: oidcConfig.issuerUrl,
      clientId: oidcConfig.clientId,
      redirectUri: `${window.location.origin}/login`,
      codeChallenge: challenge,
      state,
    });
    window.location.assign(authorizeUrl);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const result = await submit({ email, password });
    if (result) {
      persistSessionAndRedirect(result.token);
    }
  };

  const activeError = oidcError ?? error;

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
          <p className="text-sm text-slate-500">Secure JWT / OIDC RBAC Authentication Tier</p>
        </div>

        {activeError ? <Alert variant="error">{activeError}</Alert> : null}

        {oidcConfig?.enabled ? (
          <div className="space-y-4">
            <Button
              type="button"
              variant="secondary"
              className="w-full flex items-center justify-center gap-2 border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100"
              disabled={isOidcPending}
              onClick={handleOidcLogin}
            >
              <KeyRound className="h-4 w-4" />
              {isOidcPending ? "Connecting to Keycloak..." : "Sign In with Keycloak SSO"}
            </Button>
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 shrink text-xs uppercase text-slate-400">
                or corporate credentials
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>
          </div>
        ) : null}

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

          <Button type="submit" className="w-full" disabled={isLoading || isOidcPending}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}
