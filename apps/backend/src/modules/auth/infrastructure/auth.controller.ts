import { Request, Response, NextFunction } from "express";
import { LoginUseCase } from "../application/login.use-case";
import { GetCurrentUserUseCase } from "../application/get-current-user.use-case";
import { LoginInput } from "./auth.schema";
import { env } from "../../../core/config/env";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase
  ) {}

  public login = async (
    req: Request<unknown, unknown, LoginInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.loginUseCase.execute(req.body);

      const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
      res.cookie("axon_token", result.token, {
        httpOnly: true,
        secure: Boolean(isHttps),
        sameSite: isHttps ? "strict" : "lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/",
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  public logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
      res.clearCookie("axon_token", {
        httpOnly: true,
        secure: Boolean(isHttps),
        sameSite: isHttps ? "strict" : "lax",
        path: "/",
      });

      res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error) {
      next(error);
    }
  };

  public getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const user = await this.getCurrentUserUseCase.execute(req.user.userId);
      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  public getOidcConfig = (_req: Request, res: Response): void => {
    const issuerUrl = env.OIDC_PUBLIC_ISSUER ?? env.OIDC_ISSUER ?? null;
    res.status(200).json({
      success: true,
      data: {
        enabled: Boolean(issuerUrl),
        issuerUrl,
        clientId: env.OIDC_CLIENT_ID,
      },
    });
  };
}
