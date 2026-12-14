const toBase64Url = (bytes: Uint8Array): string => {
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export const generatePkceVerifier = (length = 64): string => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
};

export const generatePkceChallenge = async (verifier: string): Promise<string> => {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return toBase64Url(new Uint8Array(digest));
};

export interface OidcAuthorizeParams {
  issuerUrl: string;
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  state: string;
  scope?: string;
}

export const buildOidcAuthorizeUrl = (params: OidcAuthorizeParams): string => {
  const base = params.issuerUrl.replace(/\/$/, "");
  const query = new URLSearchParams({
    client_id: params.clientId,
    redirect_uri: params.redirectUri,
    response_type: "code",
    scope: params.scope ?? "openid profile email",
    code_challenge: params.codeChallenge,
    code_challenge_method: "S256",
    state: params.state,
  });
  return `${base}/protocol/openid-connect/auth?${query.toString()}`;
};

export interface OidcTokenExchangeParams {
  issuerUrl: string;
  clientId: string;
  code: string;
  redirectUri: string;
  codeVerifier: string;
}

export interface OidcTokenResponse {
  access_token: string;
  id_token?: string;
  expires_in?: number;
  token_type?: string;
}

export const exchangeOidcCodeForToken = async (
  params: OidcTokenExchangeParams
): Promise<OidcTokenResponse> => {
  const base = params.issuerUrl.replace(/\/$/, "");
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: params.clientId,
    code: params.code,
    redirect_uri: params.redirectUri,
    code_verifier: params.codeVerifier,
  });

  const response = await fetch(`${base}/protocol/openid-connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error("Failed to exchange OIDC authorization code");
  }

  return (await response.json()) as OidcTokenResponse;
};
