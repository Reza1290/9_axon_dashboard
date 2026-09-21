import { Router } from "express";
import { SalesController } from "./sales.controller";
import { salesFilterQuerySchema } from "./sales.schema";
import { validate } from "../../../core/middleware/validate.middleware";

export const createSalesRouter = (): Router => {
  const router = Router();
  const controller = new SalesController();

  router.get(
    "/overview",
    validate({ query: salesFilterQuerySchema }),
    controller.getOverview
  );

  return router;
};
