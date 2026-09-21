import { describe, it, expect } from "vitest";
import {
  AppError,
  NotFoundError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
} from "./app-error";

describe("AppError Hierarchy", () => {
  it("should create AppError with default values", () => {
    const error = new AppError("Internal error");
    expect(error.message).toBe("Internal error");
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(true);
  });

  it("should create NotFoundError with 404 status code", () => {
    const error = new NotFoundError("User not found");
    expect(error.message).toBe("User not found");
    expect(error.statusCode).toBe(404);
  });

  it("should create BadRequestError with 400 status code", () => {
    const error = new BadRequestError("Invalid parameter");
    expect(error.message).toBe("Invalid parameter");
    expect(error.statusCode).toBe(400);
  });

  it("should create UnauthorizedError with 401 status code", () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
  });

  it("should create ForbiddenError with 403 status code", () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(403);
  });

  it("should create ValidationError with details and 422 status code", () => {
    const details = [{ field: "email", message: "Invalid email" }];
    const error = new ValidationError("Validation failed", details);
    expect(error.statusCode).toBe(422);
    expect(error.details).toEqual(details);
  });
});
