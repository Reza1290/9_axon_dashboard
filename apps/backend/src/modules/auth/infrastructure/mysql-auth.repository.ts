import { Pool, RowDataPacket } from "mysql2/promise";
import { IAuthRepository } from "../domain/auth.repository";
import { UserEntity } from "../domain/user.entity";
import { dbPool } from "../../../core/database/connection";

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  password_hash: string;
  role: "ADMINISTRATOR" | "EXECUTIVE" | "MANAGER" | "STAFF";
  employee_number: number | null;
  office_code: string | null;
  created_at: Date;
  updated_at: Date;
}

export class MysqlAuthRepository implements IAuthRepository {
  constructor(private readonly pool: Pool = dbPool) {}

  private mapRowToEntity(row: UserRow): UserEntity {
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      employeeNumber: row.employee_number,
      officeCode: row.office_code,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const [rows] = await this.pool.execute<UserRow[]>(
      "SELECT id, email, password_hash, role, employee_number, office_code, created_at, updated_at FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToEntity(rows[0]);
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const [rows] = await this.pool.execute<UserRow[]>(
      "SELECT id, email, password_hash, role, employee_number, office_code, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToEntity(rows[0]);
  }
}
