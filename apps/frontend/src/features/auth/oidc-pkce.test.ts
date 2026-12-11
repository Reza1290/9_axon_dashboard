import { describe, it, expect } from "vitest";
import {
  buildOidcAuthorizeUrl,
  generatePkceChallenge,
  generatePkceVerifier,
} from "./oidc-pkce";

describe("OIDC PKCE S256 Helpers", () => {
  it("generates a URL-safe code verifier and deterministic S256 challenge", async () => {
    const verifier = generatePkceVerifier(32);
    expect(verifier).toMatch(/^[A-Za-z0-9_-]+$/);

    const challengeA = await generatePkceChallenge(verifier);
    const challengeB = await generatePkceChallenge(verifier);

    expect(challengeA).toBe(challengeB);
    expect(challengeA).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(challengeA).not.toBe(verifier);
  });

  it("builds a valid Keycloak OIDC authorization URL with S256 challenge", async () => {
    const challenge = await generatePkceChallenge("sample-verifier");
    const url = buildOidcAuthorizeUrl({
      issuerUrl: "http://keycloak.localhost:8085/realms/axon/",
      clientId: "axon-frontend",
      redirectUri: "http://localhost:3000/login",
      codeChallenge: challenge,
      state: "state-123",
    });

    const parsed = new URL(url);
    expect(parsed.pathname).toBe("/realms/axon/protocol/openid-connect/auth");
    expect(parsed.searchParams.get("response_type")).toBe("code");
    expect(parsed.searchParams.get("code_challenge_method")).toBe("S256");
    expect(parsed.searchParams.get("code_challenge")).toBe(challenge);
    expect(parsed.searchParams.get("client_id")).toBe("axon-frontend");
  });
});
