export type UserRole = "ADMINISTRATOR" | "EXECUTIVE" | "MANAGER" | "STAFF";

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  employeeNumber: number | null;
  officeCode: string | null;
}
