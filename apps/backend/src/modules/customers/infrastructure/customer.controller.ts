import { Request, Response, NextFunction } from "express";
import { GetCustomersUseCase } from "../application/get-customers.use-case";
import { CustomerFilterQuery } from "./customer.schema";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class CustomerController {
  constructor(private readonly getCustomersUseCase: GetCustomersUseCase) {}

  public getCustomers = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Authentication required");
      }

      const filter = req.query as unknown as CustomerFilterQuery;
      const result = await this.getCustomersUseCase.execute(req.user, filter);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
