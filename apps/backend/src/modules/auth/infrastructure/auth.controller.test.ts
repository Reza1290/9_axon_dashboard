import { describe, it, expect, vi } from "vitest";
import { Request, Response } from "express";
import { AuthController } from "./auth.controller";
import { LoginUseCase } from "../application/login.use-case";
import { GetCurrentUserUseCase } from "../application/get-current-user.use-case";

describe("AuthController Cookie and Protocol Handling", () => {
  const mockLoginResult = {
    token: "mock_jwt_token",
    user: {
      id: "usr-1",
      email: "admin@axon.internal",
      role: "ADMINISTRATOR" as const,
      employeeNumber: null,
      officeCode: null,
    },
  };

  const mockLoginUseCase = {
    execute: vi.fn().mockResolvedValue(mockLoginResult),
  } as unknown as LoginUseCase;

  const mockGetCurrentUserUseCase = {
    execute: vi.fn(),
  } as unknown as GetCurrentUserUseCase;

  it("sets secure=false and sameSite=lax when request is over plain HTTP", async () => {
    const controller = new AuthController(mockLoginUseCase, mockGetCurrentUserUseCase);

    const req = {
      body: { email: "admin@axon.internal", password: "Password123!" },
      secure: false,
      headers: {},
    } as unknown as Request;

    const res = {
      cookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn();

    await controller.login(req as any, res, next);

    expect(res.cookie).toHaveBeenCalledWith(
      "axon_token",
      "mock_jwt_token",
      expect.objectContaining({
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      })
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockLoginResult,
    });
  });

  it("sets secure=true and sameSite=strict when request is forwarded as HTTPS", async () => {
    const controller = new AuthController(mockLoginUseCase, mockGetCurrentUserUseCase);

    const req = {
      body: { email: "admin@axon.internal", password: "Password123!" },
      secure: false,
      headers: { "x-forwarded-proto": "https" },
    } as unknown as Request;

    const res = {
      cookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn();

    await controller.login(req as any, res, next);

    expect(res.cookie).toHaveBeenCalledWith(
      "axon_token",
      "mock_jwt_token",
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "strict",
      })
    );
  });

  it("clears cookie on logout matching request protocol", async () => {
    const controller = new AuthController(mockLoginUseCase, mockGetCurrentUserUseCase);

    const req = {
      secure: false,
      headers: {},
    } as unknown as Request;

    const res = {
      clearCookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn();

    await controller.logout(req, res, next);

    expect(res.clearCookie).toHaveBeenCalledWith(
      "axon_token",
      expect.objectContaining({
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      })
    );
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("returns OIDC config payload", () => {
    const controller = new AuthController(mockLoginUseCase, mockGetCurrentUserUseCase);
    const req = {} as Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    controller.getOidcConfig(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({
        clientId: expect.any(String),
      }),
    });
  });
});
