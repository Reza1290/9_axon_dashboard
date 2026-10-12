import { Router } from "express";
import { ProductController } from "./product.controller";
import { GetProductsUseCase } from "../application/get-products.use-case";
import { MysqlProductRepository } from "./mysql-product.repository";
import { productFilterQuerySchema } from "./product.schema";
import { validate } from "../../../core/middleware/validate.middleware";
import { authenticate } from "../../../core/middleware/auth.middleware";
import { apiRateLimiter } from "../../../core/middleware/rate-limit.middleware";

export const createProductsRouter = (): Router => {
  const router = Router();

  const repository = new MysqlProductRepository();
  const getProductsUseCase = new GetProductsUseCase(repository);
  const controller = new ProductController(getProductsUseCase);

  router.use(authenticate);
  router.use(apiRateLimiter);

  router.get("/", validate({ query: productFilterQuerySchema }), controller.getProducts);
  router.get("/top-selling", controller.getTopSelling);
  router.get("/line-breakdown", controller.getLineBreakdown);

  return router;
};
