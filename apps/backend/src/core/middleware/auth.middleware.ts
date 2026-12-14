import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ITokenService } from "../../modules/auth/domain/token-service.interface";
import { JwtTokenService } from "../../modules/auth/infrastructure/jwt-token-service";
import { OidcTokenService } from "../../modules/auth/infrastructure/oidc-token-service";
import { env } from "../config/env";
import { UnauthorizedError } from "../errors/app-error";

const createConfiguredOidcService = (): OidcTokenService | undefined => {
  if (env.OIDC_ISSUER && env.OIDC_AUDIENCE && env.OIDC_JWKS_URI) {
    return new OidcTokenService({
      issuer: env.OIDC_ISSUER,
      audience: env.OIDC_AUDIENCE,
      jwksUri: env.OIDC_JWKS_URI,
    });
  }
  return undefined;
};

export const createAuthMiddleware = (
  tokenService: ITokenService = new JwtTokenService(),
  oidcTokenService: OidcTokenService | undefined = createConfiguredOidcService()
) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const cookieToken = req.cookies?.axon_token as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : undefined;

    const token = cookieToken || bearerToken;

    if (!token) {
      next(new UnauthorizedError("Authentication token is required"));
      return;
    }

    if (oidcTokenService) {
      const decoded = jwt.decode(token, { complete: true });
      const hasKid = typeof decoded === "object" && decoded !== null && Boolean(decoded.header?.kid);
      if (hasKid) {
        oidcTokenService
          .verifyTokenAsync(token)
          .then((payload) => {
            req.user = payload;
            next();
          })
          .catch((error) => {
            next(error);
          });
        return;
      }
    }

    try {
      const payload = tokenService.verifyToken(token);
      req.user = payload;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authenticate = createAuthMiddleware();
