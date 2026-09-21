export type UserRole = "admin" | "sales_rep" | "manager";

export interface UserEntity {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  employeeNumber?: number;
  createdAt: Date;
  updatedAt: Date;
}
