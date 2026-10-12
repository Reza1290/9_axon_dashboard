import { IAuthRepository } from "../domain/auth.repository";
import { UserSummaryDTO } from "./auth.dto";
import { UnauthorizedError } from "../../../core/errors/app-error";

export class GetCurrentUserUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  public async execute(userId: string): Promise<UserSummaryDTO> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User session not found or expired");
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeNumber: user.employeeNumber,
      officeCode: user.officeCode,
    };
  }
}
