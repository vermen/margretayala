import { Injectable } from "@nestjs/common";
import { InvalidCredentialsError } from "../domain/authentication.errors.js";
import { Clock } from "../domain/clock.js";
import { PasswordHasher } from "../domain/password-hasher.js";
import { SessionTokenService } from "../domain/session-token-service.js";
import { normalizeEmail, StaffAccountRepository } from "../domain/staff-account.js";
import { StaffSessionRepository } from "../domain/staff-session.js";
import { SessionSettings } from "./session-settings.js";

export interface LoginCommand {
  email: string;
  password: string;
}

export interface AuthenticatedStaff {
  id: string;
  email: string;
}

export interface LoginResult {
  token: string;
  expiresAt: Date;
  account: AuthenticatedStaff;
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly accounts: StaffAccountRepository,
    private readonly sessions: StaffSessionRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionTokens: SessionTokenService,
    private readonly clock: Clock,
    private readonly settings: SessionSettings,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const account = await this.accounts.findByEmail(normalizeEmail(command.email));

    if (!account?.isActive) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.passwordHasher.verify(
      command.password,
      account.passwordHash,
    );

    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    const now = this.clock.now();
    const token = this.sessionTokens.generate();
    const expiresAt = new Date(now.getTime() + this.settings.ttlMs);

    await this.sessions.deleteExpired(now);
    await this.sessions.create({
      tokenHash: this.sessionTokens.hash(token),
      accountId: account.id,
      expiresAt,
    });

    return {
      token,
      expiresAt,
      account: { id: account.id, email: account.email },
    };
  }
}
