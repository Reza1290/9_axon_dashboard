import { describe, it, expect } from "vitest";
import { BcryptPasswordHasher } from "./bcrypt-password-hasher";

describe("BcryptPasswordHasher", () => {
  const hasher = new BcryptPasswordHasher();

  it("should generate a hash that successfully verifies against the original password", async () => {
    const rawPassword = "SecurePassword123!";
    const hash = await hasher.hash(rawPassword);

    expect(hash).toBeDefined();
    expect(hash).not.toBe(rawPassword);

    const isMatch = await hasher.compare(rawPassword, hash);
    expect(isMatch).toBe(true);
  });

  it("should return false when verifying an incorrect password", async () => {
    const rawPassword = "CorrectPassword123!";
    const hash = await hasher.hash(rawPassword);

    const isMatch = await hasher.compare("WrongPassword!", hash);
    expect(isMatch).toBe(false);
  });
});
