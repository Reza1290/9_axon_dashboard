import { UserRole } from "./user.entity";

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
}

export interface ITokenService {
  signToken(payload: TokenPayload): string;
  verifyToken(token: string): TokenPayload;
}
