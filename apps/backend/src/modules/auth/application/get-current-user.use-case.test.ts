import { describe, it, expect, vi } from "vitest";
import { GetCurrentUserUseCase } from "./get-current-user.use-case";
import { IAuthRepository } from "../domain/auth.repository";
import { UserEntity } from "../domain/user.entity";
import { UnauthorizedError } from "../../../core/errors/app-error";

describe("GetCurrentUserUseCase", () => {
  const mockUser: UserEntity = {
    id: "usr-admin-01",
    email: "admin@axon.internal",
    passwordHash: "hash",
    role: "ADMINISTRATOR",
    employeeNumber: null,
    officeCode: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it("should return UserSummaryDTO when user exists", async () => {
    const authRepo: IAuthRepository = {
      findByEmail: vi.fn(),
      findById: vi.fn().mockResolvedValue(mockUser),
    };

    const useCase = new GetCurrentUserUseCase(authRepo);
    const result = await useCase.execute("usr-admin-01");

    expect(result.id).toBe("usr-admin-01");
    expect(result.email).toBe("admin@axon.internal");
    expect(result.role).toBe("ADMINISTRATOR");
    expect(result.employeeNumber).toBeNull();
  });

  it("should throw UnauthorizedError when user does not exist", async () => {
    const authRepo: IAuthRepository = {
      findByEmail: vi.fn(),
      findById: vi.fn().mockResolvedValue(null),
    };

    const useCase = new GetCurrentUserUseCase(authRepo);
    await expect(useCase.execute("non-existent")).rejects.toThrow(UnauthorizedError);
  });
});
