import jwt from "jsonwebtoken";
import { ITokenService, TokenPayload } from "../domain/token-service.interface";
import { env } from "../../../core/config/env";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class JwtTokenService implements ITokenService {
  constructor(
    private readonly secret: string = env.JWT_SECRET,
    private readonly expiresIn: string = env.JWT_EXPIRES_IN
  ) {}

  public signToken(payload: TokenPayload): string {
    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn as jwt.SignOptions["expiresIn"],
    });
  }

  public verifyToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret) as TokenPayload;
      return decoded;
    } catch {
      throw new UnauthorizedError("Invalid or expired session token");
    }
  }
}
