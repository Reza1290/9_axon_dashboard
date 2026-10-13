import { describe, it, expect, vi } from "vitest";
import { Request, Response, NextFunction } from "express";
import { requireRoles } from "./rbac.middleware";
import { UserRole } from "../../modules/auth/domain/user.entity";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error";

describe("RbacMiddleware", () => {
  const createMocks = (role?: UserRole) => {
    const req = {
      user: role
        ? {
            userId: "usr-1",
            email: "user@axon.internal",
            role,
            employeeNumber: 1165,
            officeCode: "1",
          }
        : undefined,
    } as unknown as Request;

    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    return { req, res, next };
  };

  it("should return UnauthorizedError when user is not present on request", () => {
    const { req, res, next } = createMocks();
    const middleware = requireRoles("ADMINISTRATOR", "EXECUTIVE");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it("should return ForbiddenError when user role is not in allowed list", () => {
    const { req, res, next } = createMocks("STAFF");
    const middleware = requireRoles("EXECUTIVE", "MANAGER");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it("should call next with no error when user role is allowed", () => {
    const { req, res, next } = createMocks("MANAGER");
    const middleware = requireRoles("EXECUTIVE", "MANAGER");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });
});
