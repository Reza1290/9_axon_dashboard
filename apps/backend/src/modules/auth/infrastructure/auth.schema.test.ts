import { describe, it, expect } from "vitest";
import { loginSchema } from "./auth.schema";

describe("loginSchema validation", () => {
  it("should accept valid email and password", () => {
    const validData = {
      email: "admin@axon.local",
      password: "secure_password_123",
    };

    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("should reject invalid email format", () => {
    const invalidData = {
      email: "invalid-email-string",
      password: "secure_password_123",
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject password shorter than 8 characters", () => {
    const invalidData = {
      email: "admin@axon.local",
      password: "short",
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
