import { Request, Response, NextFunction } from "express";
import { GetDeadStockUseCase } from "../application/get-dead-stock.use-case";
import { GetVendorPerformanceUseCase } from "../application/get-vendor-performance.use-case";
import { GetOnHoldOrdersUseCase } from "../application/get-on-hold-orders.use-case";
import { GetFulfillmentSLAUseCase } from "../application/get-fulfillment-sla.use-case";
import { GetSalesRepPerformanceUseCase } from "../application/get-sales-rep-performance.use-case";
import { GetGeographicDistributionUseCase } from "../application/get-geographic-distribution.use-case";
import { GetCanvasOverviewUseCase } from "../application/get-canvas-overview.use-case";
import {
  DeadStockQueryInput,
  VendorQueryInput,
  FulfillmentSlaQueryInput,
  CanvasOverviewQueryInput,
} from "./analytics.schema";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class AnalyticsController {
  constructor(
    private readonly getDeadStockUseCase: GetDeadStockUseCase,
    private readonly getVendorPerformanceUseCase: GetVendorPerformanceUseCase,
    private readonly getOnHoldOrdersUseCase: GetOnHoldOrdersUseCase,
    private readonly getFulfillmentSLAUseCase: GetFulfillmentSLAUseCase,
    private readonly getSalesRepPerformanceUseCase: GetSalesRepPerformanceUseCase,
    private readonly getGeographicDistributionUseCase: GetGeographicDistributionUseCase,
    private readonly getCanvasOverviewUseCase: GetCanvasOverviewUseCase
  ) {}

  public getDeadStock = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const query = req.query as unknown as DeadStockQueryInput;
      const data = await this.getDeadStockUseCase.execute(query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getVendorPerformance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const query = req.query as unknown as VendorQueryInput;
      const data = await this.getVendorPerformanceUseCase.execute(query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getOnHoldOrders = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const data = await this.getOnHoldOrdersUseCase.execute(req.user);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getFulfillmentSLA = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const query = req.query as unknown as FulfillmentSlaQueryInput;
      const data = await this.getFulfillmentSLAUseCase.execute(query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getSalesRepPerformance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const data = await this.getSalesRepPerformanceUseCase.execute(req.user);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getGeographicDistribution = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const data = await this.getGeographicDistributionUseCase.execute();
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getCanvasOverview = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }
      const query = req.query as unknown as CanvasOverviewQueryInput;
      const data = await this.getCanvasOverviewUseCase.execute(req.user, query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}
