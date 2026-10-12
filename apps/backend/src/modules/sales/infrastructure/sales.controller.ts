import { Request, Response, NextFunction } from "express";
import { GetRevenueKPIUseCase } from "../application/get-revenue-kpi.use-case";
import { GetRevenueTrendUseCase } from "../application/get-revenue-trend.use-case";
import { SalesFilterQuery } from "./sales.schema";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class SalesController {
  constructor(
    private readonly getRevenueKPIUseCase: GetRevenueKPIUseCase,
    private readonly getRevenueTrendUseCase: GetRevenueTrendUseCase
  ) {}

  public getKPI = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const query = req.query as unknown as SalesFilterQuery;
      const result = await this.getRevenueKPIUseCase.execute(req.user, query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  public getTrend = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const query = req.query as unknown as SalesFilterQuery;
      const result = await this.getRevenueTrendUseCase.execute(req.user, query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
