import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./core/config/env";
import { requestLogger } from "./core/middleware/request-logger.middleware";
import { errorHandler } from "./core/middleware/error-handler.middleware";
import { NotFoundError } from "./core/errors/app-error";
import { checkDatabaseConnection } from "./core/database/connection";
import { createAuthRouter } from "./modules/auth";
import { createSalesRouter } from "./modules/sales";
import { createCustomersRouter } from "./modules/customers";
import { createProductsRouter } from "./modules/products";
import { createOrdersRouter } from "./modules/orders";
import { createAnalyticsRouter } from "./modules/analytics";

const registerSecurityMiddleware = (app: Application): void => {
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const allowed = env.CORS_ORIGIN.split(",").map((s) => s.trim());
        if (allowed.includes("*") || allowed.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      exposedHeaders: ["Content-Disposition"],
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(requestLogger);
};

const registerHealthRoutes = (app: Application): void => {
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "UP",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.NODE_ENV,
    });
  });

  app.get("/health/ready", async (_req: Request, res: Response) => {
    const isDbConnected = await checkDatabaseConnection();
    if (isDbConnected) {
      res.status(200).json({ status: "READY", database: "CONNECTED" });
      return;
    }
    res.status(503).json({ status: "NOT_READY", database: "DISCONNECTED" });
  });
};

const registerApiRoutes = (app: Application): void => {
  const apiV1Router = express.Router();
  apiV1Router.use("/auth", createAuthRouter());
  apiV1Router.use("/sales", createSalesRouter());
  apiV1Router.use("/customers", createCustomersRouter());
  apiV1Router.use("/products", createProductsRouter());
  apiV1Router.use("/orders", createOrdersRouter());
  apiV1Router.use("/analytics", createAnalyticsRouter());

  app.use("/api/v1", apiV1Router);
};

const registerErrorHandlers = (app: Application): void => {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
  });

  app.use(errorHandler);
};

export const createApp = (): Application => {
  const app = express();

  registerSecurityMiddleware(app);
  registerHealthRoutes(app);
  registerApiRoutes(app);
  registerErrorHandlers(app);

  return app;
};
