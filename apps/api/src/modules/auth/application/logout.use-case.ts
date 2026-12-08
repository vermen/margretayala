import { Injectable } from "@nestjs/common";
import { SessionTokenService } from "../domain/session-token-service.js";
import { StaffSessionRepository } from "../domain/staff-session.js";

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly sessions: StaffSessionRepository,
    private readonly sessionTokens: SessionTokenService,
  ) {}

  async execute(token: string | null): Promise<void> {
    if (!token) {
      return;
    }

    await this.sessions.revoke(this.sessionTokens.hash(token));
  }
}
