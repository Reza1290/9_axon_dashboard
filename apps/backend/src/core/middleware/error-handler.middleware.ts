import { ErrorRequestHandler, Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error";
import { logger } from "../logger/logger";
import { env } from "../config/env";

const handleZodError = (err: ZodError, res: Response): void => {
  const formattedErrors = err.errors.map((e) => ({
    field: e.path.join("."),
    message: e.message,
  }));

  res.status(422).json({
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message: "Request validation failed",
      details: formattedErrors,
    },
  });
};

const handleAppError = (err: AppError, res: Response): void => {
  logger.warn({ err }, `Operational Error: ${err.message}`);
  res.status(err.statusCode).json({
    success: false,
    error: {
      code: err.constructor.name,
      message: err.message,
      details: err.details,
    },
  });
};

const handleGenericError = (err: Error, res: Response): void => {
  logger.error({ err }, `Unexpected Error: ${err.message}`);
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: env.NODE_ENV === "production" ? "Internal server error" : err.message,
      ...(env.NODE_ENV !== "production" && { stack: err.stack }),
    },
  });
};

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ZodError) {
    handleZodError(err, res);
    return;
  }

  if (err instanceof AppError) {
    handleAppError(err, res);
    return;
  }

  handleGenericError(err, res);
};
