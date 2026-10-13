import { Router } from "express";
import { SalesController } from "./sales.controller";
import { GetRevenueKPIUseCase } from "../application/get-revenue-kpi.use-case";
import { GetRevenueTrendUseCase } from "../application/get-revenue-trend.use-case";
import { MysqlSalesRepository } from "./mysql-sales.repository";
import { salesFilterQuerySchema } from "./sales.schema";
import { validate } from "../../../core/middleware/validate.middleware";
import { authenticate } from "../../../core/middleware/auth.middleware";
import { apiRateLimiter } from "../../../core/middleware/rate-limit.middleware";

export const createSalesRouter = (): Router => {
  const router = Router();

  const repository = new MysqlSalesRepository();
  const getRevenueKPIUseCase = new GetRevenueKPIUseCase(repository);
  const getRevenueTrendUseCase = new GetRevenueTrendUseCase(repository);

  const controller = new SalesController(getRevenueKPIUseCase, getRevenueTrendUseCase);

  router.use(authenticate);
  router.use(apiRateLimiter);

  router.get("/kpi", validate({ query: salesFilterQuerySchema }), controller.getKPI);
  router.get("/trend", validate({ query: salesFilterQuerySchema }), controller.getTrend);
  router.get("/export", validate({ query: salesFilterQuerySchema }), controller.exportTrend);

  return router;
};
