import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { VerifySessionUseCase } from "../application/verify-session.use-case.js";
import { SessionSettings } from "../application/session-settings.js";
import type { AuthenticatedRequest } from "./authenticated-request.js";
import { readSessionToken } from "./session-cookie.js";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly verifySession: VerifySessionUseCase,
    private readonly settings: SessionSettings,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const account = await this.verifySession.execute(
      readSessionToken(request, this.settings.cookieName),
    );

    if (!account) {
      throw new UnauthorizedException("Sesión no válida");
    }

    request.staffAccount = account;
    return true;
  }
}
