import { Router } from "express";
import { AuthController } from "./auth.controller";
import { LoginUseCase } from "../application/login.use-case";
import { GetCurrentUserUseCase } from "../application/get-current-user.use-case";
import { MysqlAuthRepository } from "./mysql-auth.repository";
import { BcryptPasswordHasher } from "./bcrypt-password-hasher";
import { JwtTokenService } from "./jwt-token-service";
import { loginSchema } from "./auth.schema";
import { validate } from "../../../core/middleware/validate.middleware";
import { authenticate } from "../../../core/middleware/auth.middleware";
import { authRateLimiter } from "../../../core/middleware/rate-limit.middleware";

export const createAuthRouter = (): Router => {
  const router = Router();

  const authRepository = new MysqlAuthRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService();

  const loginUseCase = new LoginUseCase(authRepository, passwordHasher, tokenService);
  const getCurrentUserUseCase = new GetCurrentUserUseCase(authRepository);

  const controller = new AuthController(loginUseCase, getCurrentUserUseCase);

  router.post("/login", authRateLimiter, validate({ body: loginSchema }), controller.login);
  router.post("/logout", controller.logout);
  router.get("/oidc-config", controller.getOidcConfig);
  router.get("/me", authenticate, controller.getMe);

  return router;
};
