import { Request, Response, NextFunction } from "express";
import { LoginInput } from "./auth.schema";

export class AuthController {
  public login = async (
    req: Request<unknown, unknown, LoginInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email } = req.body;
      res.status(200).json({
        success: true,
        message: "Login endpoint operational",
        data: {
          token: "mock_jwt_token",
          user: {
            id: "usr_mock_1",
            email,
            name: "Axon Sales Executive",
            role: "admin",
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };

  public getMe = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({
        success: true,
        data: {
          id: "usr_mock_1",
          email: "admin@axon.local",
          name: "Axon Sales Executive",
          role: "admin",
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
