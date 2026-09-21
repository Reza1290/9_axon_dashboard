import { Request, Response, NextFunction } from "express";
import { SalesFilterQuery } from "./sales.schema";

export class SalesController {
  public getOverview = async (
    req: Request<unknown, unknown, unknown, SalesFilterQuery>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;

      res.status(200).json({
        success: true,
        data: {
          metrics: {
            totalRevenue: 1250000.5,
            totalOrders: 326,
            averageOrderValue: 3834.35,
            totalCustomers: 98,
          },
          period: {
            startDate: startDate || "2024-01-01",
            endDate: endDate || "2024-12-31",
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
