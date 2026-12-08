import { Injectable } from "@nestjs/common";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import {
  type ActiveStaffSession,
  type NewStaffSession,
  StaffSessionRepository,
} from "../domain/staff-session.js";

interface ActiveSessionRow {
  accountId: string;
  email: string;
}

@Injectable()
export class OracleStaffSessionRepository extends StaffSessionRepository {
  constructor(private readonly database: OracleDatabase) {
    super();
  }

  async create(session: NewStaffSession): Promise<void> {
    await this.database.execute(
      `INSERT INTO staff_sessions (token_hash, staff_account_id, expires_at)
       VALUES (:tokenHash, :accountId, :expiresAt)`,
      {
        tokenHash: session.tokenHash,
        accountId: session.accountId,
        expiresAt: session.expiresAt,
      },
    );
  }

  async findActive(tokenHash: string, now: Date): Promise<ActiveStaffSession | null> {
    const rows = await this.database.query<ActiveSessionRow>(
      `SELECT account.id AS "accountId",
              account.email AS "email"
         FROM staff_sessions staff_session
         JOIN staff_accounts account ON account.id = staff_session.staff_account_id
        WHERE staff_session.token_hash = :tokenHash
          AND staff_session.expires_at > :now
          AND account.is_active = 1`,
      { tokenHash, now },
    );

    return rows[0] ?? null;
  }

  async revoke(tokenHash: string): Promise<void> {
    await this.database.execute(
      `DELETE FROM staff_sessions WHERE token_hash = :tokenHash`,
      { tokenHash },
    );
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.database.execute(
      `DELETE FROM staff_sessions WHERE expires_at <= :now`,
      { now },
    );
  }
}
