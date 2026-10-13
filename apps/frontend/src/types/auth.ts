export type UserRole = "ADMINISTRATOR" | "EXECUTIVE" | "MANAGER" | "STAFF";

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: User;
}
