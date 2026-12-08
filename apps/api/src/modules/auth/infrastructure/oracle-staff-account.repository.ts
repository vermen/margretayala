import { Injectable } from "@nestjs/common";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import { type StaffAccount, StaffAccountRepository } from "../domain/staff-account.js";

interface StaffAccountRow {
  id: string;
  email: string;
  passwordHash: string;
  isActive: number;
}

@Injectable()
export class OracleStaffAccountRepository extends StaffAccountRepository {
  constructor(private readonly database: OracleDatabase) {
    super();
  }

  async findByEmail(email: string): Promise<StaffAccount | null> {
    const rows = await this.database.query<StaffAccountRow>(
      `SELECT id AS "id",
              email AS "email",
              password_hash AS "passwordHash",
              is_active AS "isActive"
         FROM staff_accounts
        WHERE LOWER(email) = :email`,
      { email },
    );

    const row = rows[0];
    if (!row) {
      return null;
    }

    return {
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      isActive: row.isActive === 1,
    };
  }
}
