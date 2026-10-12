import { IAuthRepository } from "../domain/auth.repository";
import { IPasswordHasher } from "../domain/password-hasher.interface";
import { ITokenService } from "../domain/token-service.interface";
import { LoginRequestDTO, AuthResponseDTO } from "./auth.dto";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class LoginUseCase {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService
  ) {}

  public async execute(dto: LoginRequestDTO): Promise<AuthResponseDTO> {
    const user = await this.authRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isPasswordValid = await this.passwordHasher.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = this.tokenService.signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      employeeNumber: user.employeeNumber,
      officeCode: user.officeCode,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employeeNumber: user.employeeNumber,
        officeCode: user.officeCode,
      },
    };
  }
}
