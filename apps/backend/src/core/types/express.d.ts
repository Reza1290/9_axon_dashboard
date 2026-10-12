import { TokenPayload } from "../../modules/auth/domain/token-service.interface";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export {};
