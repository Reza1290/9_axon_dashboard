import { Router } from "express";
import { AnalyticsController } from "./analytics.controller";
import { MysqlAnalyticsRepository } from "./mysql-analytics.repository";
import { GetDeadStockUseCase } from "../application/get-dead-stock.use-case";
import { GetVendorPerformanceUseCase } from "../application/get-vendor-performance.use-case";
import { GetOnHoldOrdersUseCase } from "../application/get-on-hold-orders.use-case";
import { GetFulfillmentSLAUseCase } from "../application/get-fulfillment-sla.use-case";
import { GetSalesRepPerformanceUseCase } from "../application/get-sales-rep-performance.use-case";
import { GetGeographicDistributionUseCase } from "../application/get-geographic-distribution.use-case";
import { GetCanvasOverviewUseCase } from "../application/get-canvas-overview.use-case";
import {
  deadStockQuerySchema,
  vendorQuerySchema,
  fulfillmentSlaQuerySchema,
  canvasOverviewQuerySchema,
} from "./analytics.schema";
import { validate } from "../../../core/middleware/validate.middleware";
import { authenticate } from "../../../core/middleware/auth.middleware";
import { requireRoles } from "../../../core/middleware/rbac.middleware";
import { apiRateLimiter } from "../../../core/middleware/rate-limit.middleware";

export const createAnalyticsRouter = (): Router => {
  const router = Router();

  const repository = new MysqlAnalyticsRepository();
  const getDeadStockUseCase = new GetDeadStockUseCase(repository);
  const getVendorPerformanceUseCase = new GetVendorPerformanceUseCase(repository);
  const getOnHoldOrdersUseCase = new GetOnHoldOrdersUseCase(repository);
  const getFulfillmentSLAUseCase = new GetFulfillmentSLAUseCase(repository);
  const getSalesRepPerformanceUseCase = new GetSalesRepPerformanceUseCase(repository);
  const getGeographicDistributionUseCase = new GetGeographicDistributionUseCase(repository);
  const getCanvasOverviewUseCase = new GetCanvasOverviewUseCase(repository);

  const controller = new AnalyticsController(
    getDeadStockUseCase,
    getVendorPerformanceUseCase,
    getOnHoldOrdersUseCase,
    getFulfillmentSLAUseCase,
    getSalesRepPerformanceUseCase,
    getGeographicDistributionUseCase,
    getCanvasOverviewUseCase
  );

  router.use(authenticate);
  router.use(apiRateLimiter);

  router.get(
    "/canvas/overview",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER", "STAFF"),
    validate({ query: canvasOverviewQuerySchema }),
    controller.getCanvasOverview
  );

  router.get(
    "/products/dead-stock",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER"),
    validate({ query: deadStockQuerySchema }),
    controller.getDeadStock
  );

  router.get(
    "/vendors",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER"),
    validate({ query: vendorQuerySchema }),
    controller.getVendorPerformance
  );

  router.get(
    "/orders/on-hold",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER", "STAFF"),
    controller.getOnHoldOrders
  );

  router.get(
    "/orders/fulfillment-sla",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER"),
    validate({ query: fulfillmentSlaQuerySchema }),
    controller.getFulfillmentSLA
  );

  router.get(
    "/sales-reps/performance",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER"),
    controller.getSalesRepPerformance
  );

  router.get(
    "/geography/distribution",
    requireRoles("ADMINISTRATOR", "EXECUTIVE", "MANAGER"),
    controller.getGeographicDistribution
  );

  return router;
};
