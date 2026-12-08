export interface NewStaffSession {
  tokenHash: string;
  accountId: string;
  expiresAt: Date;
}

export interface ActiveStaffSession {
  accountId: string;
  email: string;
}

export abstract class StaffSessionRepository {
  abstract create(session: NewStaffSession): Promise<void>;

  abstract findActive(tokenHash: string, now: Date): Promise<ActiveStaffSession | null>;

  abstract revoke(tokenHash: string): Promise<void>;

  abstract deleteExpired(now: Date): Promise<void>;
}
