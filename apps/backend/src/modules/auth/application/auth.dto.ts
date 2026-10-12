import { UserRole } from "../domain/user.entity";

export interface LoginRequestDTO {
  email: string;
  password: string;
}

export interface UserSummaryDTO {
  id: string;
  email: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
}

export interface AuthResponseDTO {
  token: string;
  user: UserSummaryDTO;
}
