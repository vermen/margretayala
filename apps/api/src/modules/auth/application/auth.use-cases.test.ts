import { beforeEach, describe, expect, it } from "vitest";
import { Clock } from "../domain/clock.js";
import { type StaffAccount, StaffAccountRepository } from "../domain/staff-account.js";
import {
  type ActiveStaffSession,
  type NewStaffSession,
  StaffSessionRepository,
} from "../domain/staff-session.js";
import { CryptoSessionTokenService } from "../infrastructure/crypto-session-token-service.js";
import { ScryptPasswordHasher } from "../infrastructure/scrypt-password-hasher.js";
import { LoginUseCase } from "./login.use-case.js";
import { LogoutUseCase } from "./logout.use-case.js";
import { SessionSettings } from "./session-settings.js";
import { VerifySessionUseCase } from "./verify-session.use-case.js";

const TTL_MS = 60 * 60 * 1000;
const PASSWORD = "clave-ficticia-2026";
const KNOWN_EMAIL = "operaciones@example.com";
const INVALID_CREDENTIALS = {
  name: "InvalidCredentialsError",
  message: "Credenciales inválidas",
};

class InMemoryStaffAccountRepository extends StaffAccountRepository {
  private readonly byEmail = new Map<string, StaffAccount>();
  private readonly byId = new Map<string, StaffAccount>();

  seed(account: StaffAccount): void {
    this.byEmail.set(account.email, account);
    this.byId.set(account.id, account);
  }

  async findByEmail(email: string): Promise<StaffAccount | null> {
    return this.byEmail.get(email) ?? null;
  }

  findById(id: string): StaffAccount | undefined {
    return this.byId.get(id);
  }
}

class InMemoryStaffSessionRepository extends StaffSessionRepository {
  private readonly sessions = new Map<string, NewStaffSession>();

  constructor(private readonly accounts: InMemoryStaffAccountRepository) {
    super();
  }

  async create(session: NewStaffSession): Promise<void> {
    this.sessions.set(session.tokenHash, session);
  }

  async findActive(tokenHash: string, now: Date): Promise<ActiveStaffSession | null> {
    const session = this.sessions.get(tokenHash);
    if (!session || session.expiresAt <= now) {
      return null;
    }

    const account = this.accounts.findById(session.accountId);
    if (!account?.isActive) {
      return null;
    }

    return { accountId: account.id, email: account.email };
  }

  async revoke(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, session] of this.sessions) {
      if (session.expiresAt <= now) {
        this.sessions.delete(tokenHash);
      }
    }
  }
}

class FixedClock extends Clock {
  constructor(private current: Date) {
    super();
  }

  now(): Date {
    return this.current;
  }

  advance(milliseconds: number): void {
    this.current = new Date(this.current.getTime() + milliseconds);
  }
}

async function createFixture() {
  const accounts = new InMemoryStaffAccountRepository();
  const sessions = new InMemoryStaffSessionRepository(accounts);
  const passwordHasher = new ScryptPasswordHasher();
  const sessionTokens = new CryptoSessionTokenService();
  const clock = new FixedClock(new Date("2026-12-08T10:00:00.000Z"));
  const settings = new SessionSettings("margret_session", TTL_MS, false);

  accounts.seed({
    id: "11111111-1111-4111-8111-111111111111",
    email: KNOWN_EMAIL,
    passwordHash: await passwordHasher.hash(PASSWORD),
    isActive: true,
  });

  return {
    accounts,
    clock,
    login: new LoginUseCase(accounts, sessions, passwordHasher, sessionTokens, clock, settings),
    logout: new LogoutUseCase(sessions, sessionTokens),
    verify: new VerifySessionUseCase(sessions, sessionTokens, clock),
  };
}

describe("sesiones de cuentas internas", () => {
  let fixture: Awaited<ReturnType<typeof createFixture>>;

  beforeEach(async () => {
    fixture = await createFixture();
  });

  it("abre una sesión válida con credenciales correctas", async () => {
    const result = await fixture.login.execute({ email: KNOWN_EMAIL, password: PASSWORD });

    expect(result.token).not.toBe("");
    expect(result.account.email).toBe(KNOWN_EMAIL);
    expect(result.expiresAt.getTime()).toBe(fixture.clock.now().getTime() + TTL_MS);
    await expect(fixture.verify.execute(result.token)).resolves.toEqual(result.account);
  });

  it("normaliza el correo antes de buscar la cuenta", async () => {
    const result = await fixture.login.execute({
      email: `  ${KNOWN_EMAIL.toUpperCase()} `,
      password: PASSWORD,
    });

    expect(result.account.email).toBe(KNOWN_EMAIL);
  });

  it("rechaza una contraseña incorrecta sin abrir sesión", async () => {
    await expect(
      fixture.login.execute({ email: KNOWN_EMAIL, password: "otra-clave" }),
    ).rejects.toMatchObject(INVALID_CREDENTIALS);
  });

  it("rechaza una cuenta desconocida", async () => {
    await expect(
      fixture.login.execute({ email: "nadie@example.com", password: PASSWORD }),
    ).rejects.toMatchObject(INVALID_CREDENTIALS);
  });

  it("rechaza una cuenta desactivada", async () => {
    fixture.accounts.seed({
      id: "22222222-2222-4222-8222-222222222222",
      email: "inactiva@example.com",
      passwordHash: await new ScryptPasswordHasher().hash(PASSWORD),
      isActive: false,
    });

    await expect(
      fixture.login.execute({ email: "inactiva@example.com", password: PASSWORD }),
    ).rejects.toMatchObject(INVALID_CREDENTIALS);
  });

  it("revoca la sesión al cerrar sesión", async () => {
    const { token } = await fixture.login.execute({ email: KNOWN_EMAIL, password: PASSWORD });

    await fixture.logout.execute(token);

    await expect(fixture.verify.execute(token)).resolves.toBeNull();
  });

  it("no concede acceso a una sesión vencida", async () => {
    const { token } = await fixture.login.execute({ email: KNOWN_EMAIL, password: PASSWORD });

    fixture.clock.advance(TTL_MS + 1);

    await expect(fixture.verify.execute(token)).resolves.toBeNull();
  });

  it("no concede acceso sin token", async () => {
    await expect(fixture.verify.execute(null)).resolves.toBeNull();
  });
});
