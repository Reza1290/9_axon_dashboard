import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { ITokenService, TokenPayload } from "../domain/token-service.interface";
import { UserRole } from "../domain/user.entity";
import { UnauthorizedError } from "../../../core/errors/app-error";

export interface JwkKey {
  kid: string;
  kty: string;
  alg?: string;
  use?: string;
  n?: string;
  e?: string;
  crv?: string;
  x?: string;
  y?: string;
}

interface JwksResponse {
  keys: JwkKey[];
}

interface OidcClaims extends jwt.JwtPayload {
  sub?: string;
  email?: string;
  realm_access?: {
    roles?: string[];
  };
  employee_number?: number | null;
  office_code?: string | null;
}

export interface OidcTokenServiceConfig {
  issuer: string;
  audience: string;
  jwksUri: string;
  fetchFn?: typeof fetch;
  cacheTtlMs?: number;
}

const VALID_ROLES: ReadonlySet<UserRole> = new Set([
  "ADMINISTRATOR",
  "EXECUTIVE",
  "MANAGER",
  "STAFF",
]);

export class OidcTokenService implements ITokenService {
  private cachedKeys = new Map<string, string>();
  private cacheExpiresAt = 0;

  constructor(private readonly config: OidcTokenServiceConfig) {}

  public signToken(): string {
    throw new Error("OidcTokenService does not issue local tokens; use Keycloak IdP");
  }

  public verifyToken(_token: string): TokenPayload {
    throw new Error("Use verifyTokenAsync for OIDC JWKS verification");
  }

  public async verifyTokenAsync(token: string): Promise<TokenPayload> {
    const decodedComplete = jwt.decode(token, { complete: true });
    if (!decodedComplete || typeof decodedComplete === "string" || !decodedComplete.header.kid) {
      throw new UnauthorizedError("Invalid OIDC token header");
    }

    const publicKeyPem = await this.getPublicKeyPem(decodedComplete.header.kid);

    try {
      const verified = jwt.verify(token, publicKeyPem, {
        issuer: this.config.issuer,
        audience: this.config.audience,
        algorithms: ["RS256", "ES256"],
      }) as OidcClaims;

      const roles = verified.realm_access?.roles ?? [];
      const mappedRole = roles.find((r): r is UserRole => VALID_ROLES.has(r as UserRole));
      if (!mappedRole || !verified.sub || !verified.email) {
        throw new UnauthorizedError("OIDC token missing required identity claims");
      }

      return {
        userId: verified.sub,
        email: verified.email,
        role: mappedRole,
        employeeNumber: verified.employee_number ?? null,
        officeCode: verified.office_code ?? null,
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError("Invalid or expired OIDC token");
    }
  }

  private async getPublicKeyPem(kid: string): Promise<string> {
    const now = Date.now();
    if (now < this.cacheExpiresAt && this.cachedKeys.has(kid)) {
      return this.cachedKeys.get(kid)!;
    }

    const fetchFn = this.config.fetchFn ?? fetch;
    const response = await fetchFn(this.config.jwksUri);
    if (!response.ok) {
      throw new UnauthorizedError("Unable to fetch OIDC JWKS keys");
    }

    const body = (await response.json()) as JwksResponse;
    this.cachedKeys.clear();
    for (const jwk of body.keys ?? []) {
      if (jwk.kid) {
        const keyObject = crypto.createPublicKey({
          key: jwk as unknown as crypto.JsonWebKey,
          format: "jwk",
        });
        this.cachedKeys.set(
          jwk.kid,
          keyObject.export({ type: "spki", format: "pem" }).toString()
        );
      }
    }
    this.cacheExpiresAt = now + (this.config.cacheTtlMs ?? 300_000);

    const pem = this.cachedKeys.get(kid);
    if (!pem) {
      throw new UnauthorizedError("Signing key not found in JWKS");
    }
    return pem;
  }
}
