import { Request, Response, NextFunction } from "express";
import { GetProductsUseCase } from "../application/get-products.use-case";
import { ProductFilterQuery } from "./product.schema";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class ProductController {
  constructor(private readonly getProductsUseCase: GetProductsUseCase) {}

  public getProducts = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const filter = req.query as unknown as ProductFilterQuery;
      const result = await this.getProductsUseCase.getList(req.user, filter);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  public getTopSelling = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const result = await this.getProductsUseCase.getTopSelling(req.user, limit);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  public getLineBreakdown = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const result = await this.getProductsUseCase.getProductLineBreakdown(req.user);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
