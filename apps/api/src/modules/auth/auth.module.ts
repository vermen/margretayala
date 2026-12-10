import { Module } from "@nestjs/common";
import { LoginUseCase } from "./application/login.use-case.js";
import { LogoutUseCase } from "./application/logout.use-case.js";
import { SessionSettings } from "./application/session-settings.js";
import { VerifySessionUseCase } from "./application/verify-session.use-case.js";
import { Clock } from "./domain/clock.js";
import { PasswordHasher } from "./domain/password-hasher.js";
import { SessionTokenService } from "./domain/session-token-service.js";
import { StaffAccountRepository } from "./domain/staff-account.js";
import { StaffSessionRepository } from "./domain/staff-session.js";
import { AuthController } from "./http/auth.controller.js";
import { SessionAuthGuard } from "./http/session-auth.guard.js";
import { CryptoSessionTokenService } from "./infrastructure/crypto-session-token-service.js";
import { OracleStaffAccountRepository } from "./infrastructure/oracle-staff-account.repository.js";
import { OracleStaffSessionRepository } from "./infrastructure/oracle-staff-session.repository.js";
import { ScryptPasswordHasher } from "./infrastructure/scrypt-password-hasher.js";
import { SystemClock } from "./infrastructure/system-clock.js";

@Module({
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    LogoutUseCase,
    VerifySessionUseCase,
    SessionAuthGuard,
    { provide: StaffAccountRepository, useClass: OracleStaffAccountRepository },
    { provide: StaffSessionRepository, useClass: OracleStaffSessionRepository },
    { provide: PasswordHasher, useClass: ScryptPasswordHasher },
    { provide: SessionTokenService, useClass: CryptoSessionTokenService },
    { provide: Clock, useClass: SystemClock },
    { provide: SessionSettings, useFactory: readSessionSettings },
  ],
  exports: [PasswordHasher, SessionAuthGuard, VerifySessionUseCase, SessionSettings],
})
export class AuthModule {}

function readSessionSettings(): SessionSettings {
  const ttlHours = Number(process.env.SESSION_TTL_HOURS ?? 12);

  if (!Number.isFinite(ttlHours) || ttlHours <= 0) {
    throw new Error("SESSION_TTL_HOURS debe ser un número positivo.");
  }

  return new SessionSettings(
    process.env.SESSION_COOKIE_NAME ?? "margret_session",
    ttlHours * 60 * 60 * 1000,
    process.env.NODE_ENV === "production",
  );
}
