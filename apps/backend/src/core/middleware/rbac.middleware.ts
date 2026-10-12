import { Request, Response, NextFunction } from "express";
import { UserRole } from "../../modules/auth/domain/user.entity";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error";

export const requireRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError("Access forbidden: insufficient role permissions"));
      return;
    }

    next();
  };
};
