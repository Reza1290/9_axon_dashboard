import { describe, it, expect, vi } from "vitest";
import { Request, Response, NextFunction } from "express";
import { createAuthMiddleware } from "./auth.middleware";
import { ITokenService, TokenPayload } from "../../modules/auth/domain/token-service.interface";
import { UnauthorizedError } from "../errors/app-error";

describe("AuthMiddleware", () => {
  const mockPayload: TokenPayload = {
    userId: "usr-1",
    email: "user@axon.internal",
    role: "STAFF",
    employeeNumber: 1165,
    officeCode: "1",
  };

  const createMocks = (
    cookieToken?: string,
    headerToken?: string,
    tokenServiceOverride?: Partial<ITokenService>
  ) => {
    const req = {
      cookies: cookieToken ? { axon_token: cookieToken } : {},
      headers: headerToken ? { authorization: headerToken } : {},
    } as unknown as Request;

    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    const tokenService: ITokenService = {
      signToken: vi.fn(),
      verifyToken: vi.fn().mockReturnValue(mockPayload),
      ...tokenServiceOverride,
    };

    const middleware = createAuthMiddleware(tokenService);

    return { req, res, next, tokenService, middleware };
  };

  it("should extract token from cookie, verify, and attach user to req", () => {
    const { req, res, next, middleware } = createMocks("valid_cookie_token");

    middleware(req, res, next);

    expect(req.user).toEqual(mockPayload);
    expect(next).toHaveBeenCalledWith();
  });

  it("should fallback to bearer authorization header when cookie is absent", () => {
    const { req, res, next, middleware } = createMocks(undefined, "Bearer valid_header_token");

    middleware(req, res, next);

    expect(req.user).toEqual(mockPayload);
    expect(next).toHaveBeenCalledWith();
  });

  it("should return UnauthorizedError when no token is present", () => {
    const { req, res, next, middleware } = createMocks();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it("should pass error to next when token verification fails", () => {
    const { req, res, next, middleware } = createMocks("tampered_token", undefined, {
      verifyToken: vi.fn().mockImplementation(() => {
        throw new UnauthorizedError("Invalid token");
      }),
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it("should delegate JWT with header kid to OidcTokenService when configured", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "kc-key-1" })).toString("base64url");
    const body = Buffer.from(JSON.stringify({ sub: "kc-1" })).toString("base64url");
    const oidcJwt = `${header}.${body}.signature`;

    const req = {
      cookies: {},
      headers: { authorization: `Bearer ${oidcJwt}` },
    } as unknown as Request;
    const res = {} as Response;
    const next = vi.fn();

    const localTokenService: ITokenService = {
      signToken: vi.fn(),
      verifyToken: vi.fn(),
    };
    const mockOidcService = {
      verifyTokenAsync: vi.fn().mockResolvedValue(mockPayload),
    };

    const middleware = createAuthMiddleware(localTokenService, mockOidcService as never);
    middleware(req, res, next);

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(mockOidcService.verifyTokenAsync).toHaveBeenCalledWith(oidcJwt);
    expect(localTokenService.verifyToken).not.toHaveBeenCalled();
    expect(req.user).toEqual(mockPayload);
    expect(next).toHaveBeenCalledWith();
  });
});
