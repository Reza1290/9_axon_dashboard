import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { describe, it, expect, vi } from "vitest";
import { OidcTokenService } from "./oidc-token-service";
import { UnauthorizedError } from "../../../core/errors/app-error";

describe("OidcTokenService (JWKS Verification)", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });

  const publicJwk = publicKey.export({ format: "jwk" });
  const kid = "axon-test-key-1";
  const issuer = "http://keycloak.localhost:8085/realms/axon";
  const audience = "axon-backend";
  const jwksUri = `${issuer}/protocol/openid-connect/certs`;

  const mockFetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      keys: [{ ...publicJwk, kid, use: "sig", alg: "RS256" }],
    }),
  });

  it("verifies a valid RS256 OIDC token and maps Keycloak realm roles", async () => {
    const token = jwt.sign(
      {
        sub: "kc-usr-101",
        email: "manager.apac@axon.internal",
        realm_access: { roles: ["default-roles-axon", "MANAGER"] },
        employee_number: 1088,
        office_code: "6",
      },
      privateKey,
      {
        algorithm: "RS256",
        keyid: kid,
        issuer,
        audience,
        expiresIn: "15m",
      }
    );

    const service = new OidcTokenService({
      issuer,
      audience,
      jwksUri,
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    const payload = await service.verifyTokenAsync(token);

    expect(payload).toEqual({
      userId: "kc-usr-101",
      email: "manager.apac@axon.internal",
      role: "MANAGER",
      employeeNumber: 1088,
      officeCode: "6",
    });
  });

  it("rejects token with invalid issuer", async () => {
    const token = jwt.sign(
      {
        sub: "kc-usr-101",
        email: "manager.apac@axon.internal",
        realm_access: { roles: ["MANAGER"] },
      },
      privateKey,
      {
        algorithm: "RS256",
        keyid: kid,
        issuer: "https://untrusted-issuer.example",
        audience,
        expiresIn: "15m",
      }
    );

    const service = new OidcTokenService({
      issuer,
      audience,
      jwksUri,
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    await expect(service.verifyTokenAsync(token)).rejects.toThrow(UnauthorizedError);
  });

  it("rejects token missing a recognized Axon RBAC role", async () => {
    const token = jwt.sign(
      {
        sub: "kc-usr-999",
        email: "guest@axon.internal",
        realm_access: { roles: ["offline_access"] },
      },
      privateKey,
      {
        algorithm: "RS256",
        keyid: kid,
        issuer,
        audience,
        expiresIn: "15m",
      }
    );

    const service = new OidcTokenService({
      issuer,
      audience,
      jwksUri,
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    await expect(service.verifyTokenAsync(token)).rejects.toThrow(UnauthorizedError);
  });
});
