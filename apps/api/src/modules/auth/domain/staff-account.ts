export interface StaffAccount {
  id: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
}

export abstract class StaffAccountRepository {
  abstract findByEmail(email: string): Promise<StaffAccount | null>;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
