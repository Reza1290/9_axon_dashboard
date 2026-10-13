import { describe, it, expect } from "vitest";
import { JwtTokenService } from "./jwt-token-service";
import { TokenPayload } from "../domain/token-service.interface";
import { UnauthorizedError } from "../../../core/errors/app-error";

describe("JwtTokenService", () => {
  const secret = "test_super_secret_key_minimum_32_chars";
  const tokenService = new JwtTokenService(secret, "1h");

  const mockPayload: TokenPayload = {
    userId: "usr-staff-01",
    email: "staff@axon.internal",
    role: "STAFF",
    employeeNumber: 1165,
    officeCode: "1",
  };

  it("should sign and verify token payload accurately", () => {
    const token = tokenService.signToken(mockPayload);
    expect(typeof token).toBe("string");

    const decoded = tokenService.verifyToken(token);
    expect(decoded.userId).toBe(mockPayload.userId);
    expect(decoded.email).toBe(mockPayload.email);
    expect(decoded.role).toBe(mockPayload.role);
    expect(decoded.employeeNumber).toBe(mockPayload.employeeNumber);
    expect(decoded.officeCode).toBe(mockPayload.officeCode);
  });

  it("should throw UnauthorizedError when verifying an invalid or tampered token", () => {
    const invalidToken = "invalid.token.payload";
    expect(() => tokenService.verifyToken(invalidToken)).toThrow(UnauthorizedError);
  });
});
