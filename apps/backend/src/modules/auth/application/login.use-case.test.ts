import { describe, it, expect, vi } from "vitest";
import { LoginUseCase } from "./login.use-case";
import { IAuthRepository } from "../domain/auth.repository";
import { IPasswordHasher } from "../domain/password-hasher.interface";
import { ITokenService } from "../domain/token-service.interface";
import { UserEntity } from "../domain/user.entity";
import { UnauthorizedError } from "../../../core/errors/app-error";

describe("LoginUseCase", () => {
  const mockUser: UserEntity = {
    id: "usr-1",
    email: "test@axon.internal",
    passwordHash: "hashed_pwd",
    role: "STAFF",
    employeeNumber: 1165,
    officeCode: "1",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createUseCase = (
    repoOverrides: Partial<IAuthRepository> = {},
    hasherOverrides: Partial<IPasswordHasher> = {},
    tokenOverrides: Partial<ITokenService> = {}
  ) => {
    const authRepo: IAuthRepository = {
      findByEmail: vi.fn().mockResolvedValue(mockUser),
      findById: vi.fn().mockResolvedValue(mockUser),
      ...repoOverrides,
    };

    const passwordHasher: IPasswordHasher = {
      hash: vi.fn().mockResolvedValue("hashed_pwd"),
      compare: vi.fn().mockResolvedValue(true),
      ...hasherOverrides,
    };

    const tokenService: ITokenService = {
      signToken: vi.fn().mockReturnValue("signed_jwt_token"),
      verifyToken: vi.fn().mockReturnValue({
        userId: "usr-1",
        email: "test@axon.internal",
        role: "STAFF",
        employeeNumber: 1165,
        officeCode: "1",
      }),
      ...tokenOverrides,
    };

    return {
      useCase: new LoginUseCase(authRepo, passwordHasher, tokenService),
      authRepo,
      passwordHasher,
      tokenService,
    };
  };

  it("should successfully authenticate valid credentials and return JWT with user summary", async () => {
    const { useCase, tokenService } = createUseCase();

    const result = await useCase.execute({
      email: "test@axon.internal",
      password: "CorrectPassword123!",
    });

    expect(result.token).toBe("signed_jwt_token");
    expect(result.user.email).toBe("test@axon.internal");
    expect(result.user.role).toBe("STAFF");
    expect(result.user.employeeNumber).toBe(1165);
    expect(tokenService.signToken).toHaveBeenCalledWith({
      userId: "usr-1",
      email: "test@axon.internal",
      role: "STAFF",
      employeeNumber: 1165,
      officeCode: "1",
    });
  });

  it("should throw UnauthorizedError when user email is not found", async () => {
    const { useCase } = createUseCase({
      findByEmail: vi.fn().mockResolvedValue(null),
    });

    await expect(
      useCase.execute({
        email: "unknown@axon.internal",
        password: "AnyPassword123!",
      })
    ).rejects.toThrow(UnauthorizedError);
  });

  it("should throw UnauthorizedError when password comparison fails", async () => {
    const { useCase } = createUseCase(
      {},
      { compare: vi.fn().mockResolvedValue(false) }
    );

    await expect(
      useCase.execute({
        email: "test@axon.internal",
        password: "WrongPassword123!",
      })
    ).rejects.toThrow(UnauthorizedError);
  });
});
