import { Router } from "express";
import { AuthController } from "./auth.controller";
import { loginSchema } from "./auth.schema";
import { validate } from "../../../core/middleware/validate.middleware";

export const createAuthRouter = (): Router => {
  const router = Router();
  const controller = new AuthController();

  router.post("/login", validate({ body: loginSchema }), controller.login);
  router.get("/me", controller.getMe);

  return router;
};
