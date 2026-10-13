import { Router } from "express";
import { CustomerController } from "./customer.controller";
import { GetCustomersUseCase } from "../application/get-customers.use-case";
import { MysqlCustomerRepository } from "./mysql-customer.repository";
import { customerFilterQuerySchema } from "./customer.schema";
import { validate } from "../../../core/middleware/validate.middleware";
import { authenticate } from "../../../core/middleware/auth.middleware";
import { apiRateLimiter } from "../../../core/middleware/rate-limit.middleware";

export const createCustomersRouter = (): Router => {
  const router = Router();

  const repository = new MysqlCustomerRepository();
  const getCustomersUseCase = new GetCustomersUseCase(repository);
  const controller = new CustomerController(getCustomersUseCase);

  router.use(authenticate);
  router.use(apiRateLimiter);

  router.get("/", validate({ query: customerFilterQuerySchema }), controller.getCustomers);

  return router;
};
