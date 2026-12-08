import { Injectable } from "@nestjs/common";
import { Clock } from "../domain/clock.js";
import { SessionTokenService } from "../domain/session-token-service.js";
import { StaffSessionRepository } from "../domain/staff-session.js";
import { type AuthenticatedStaff } from "./login.use-case.js";

@Injectable()
export class VerifySessionUseCase {
  constructor(
    private readonly sessions: StaffSessionRepository,
    private readonly sessionTokens: SessionTokenService,
    private readonly clock: Clock,
  ) {}

  async execute(token: string | null): Promise<AuthenticatedStaff | null> {
    if (!token) {
      return null;
    }

    const session = await this.sessions.findActive(
      this.sessionTokens.hash(token),
      this.clock.now(),
    );

    return session ? { id: session.accountId, email: session.email } : null;
  }
}
