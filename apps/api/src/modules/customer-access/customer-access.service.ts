import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import oracledb, { type BindParameters } from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../infrastructure/database/sql-database.js";
import { PasswordHasher } from "../auth/domain/password-hasher.js";
import type { CustomerContact } from "../customers/domain/customer.js";
import { QuoteRequestValidationError, readWhatsApp } from "../quote-requests/domain/quote-request-draft.js";
import { createCode, createToken, digest, digestCode, isCustomerPassword, matchesDigest, normalizeEmail } from "./access-credentials.js";
import { CustomerCodeMailer } from "./customer-code-mailer.js";

type LinkKind = "activate" | "recover";
type LinkRow = { CUSTOMER_ID: string; EMAIL: string; KIND: LinkKind; ORDER_ID: string | null };
type CodeRow = { CODE_HASH: string; ATTEMPTS: number; USABLE: number };
type LoginRow = { CUSTOMER_ID: string; PASSWORD_HASH: string | null; RECENT_FAILURES: number };
type LinkTarget = { kind: "activate"; orderId: string } | { kind: "recover"; email: string };

const codeWindow = "NUMTODSINTERVAL(1, 'DAY')";
const loginWindow = "NUMTODSINTERVAL(15, 'MINUTE')";
const maxLoginFailures = 5;
const clearLoginFailures = "login_failures = 0, login_window_until = NULL";
const eligibleOrder = `SELECT o.customer_id FROM orders o
  WHERE o.id = :orderId AND o.customer_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM order_advances a WHERE a.order_id = o.id AND a.voided_at IS NULL)`;

@Injectable()
export class CustomerAccessService {
  constructor(
    private readonly database: SqlDatabase,
    private readonly mailer: CustomerCodeMailer,
    private readonly passwords: PasswordHasher,
  ) {}

  async status(customerId: string) {
    const [status] = await this.database.query<{ ACTIVE: number; PENDING: string | null }>(`
      SELECT CASE WHEN a.customer_id IS NULL THEN 0 ELSE 1 END AS active, l.kind AS pending
      FROM customers c LEFT JOIN customer_accounts a ON a.customer_id = c.id
      LEFT JOIN customer_access_links l ON l.customer_id = c.id AND l.expires_at > SYSTIMESTAMP
      WHERE c.id = :customerId`, { customerId });
    return { active: status?.ACTIVE === 1, pending: status?.PENDING ?? null, deliveryReady: this.mailer.deliveryReady() };
  }

  async invitationStatus(orderId: string) {
    const customerId = await this.eligibleCustomerId(orderId);
    const status = await this.status(customerId);
    const email = status.active ? null : await this.database.withConnection(
      (connection) => readInvitationEmail(connection, orderId, customerId),
    );
    return { ...status, email };
  }

  async invite(orderId: string) {
    const customerId = await this.eligibleCustomerId(orderId);
    return this.issueLink(customerId, { kind: "activate", orderId });
  }

  recover(customerId: string, email: string) {
    return this.issueLink(customerId, { kind: "recover", email });
  }

  async revoke(customerId: string): Promise<void> {
    await this.database.withTransaction(async (connection) => {
      await lockCustomer(connection, customerId);
      await deleteLink(connection, customerId);
    });
  }

  async requestCode(token: string): Promise<void> {
    const secret = this.mailer.secret();
    const code = createCode();
    const target = await this.database.withTransaction(async (connection) => {
      const access = await findLink(connection, token);
      if (!access || (access.link.KIND === "activate" && !(await canActivate(connection, access.link)))) return null;
      if (!(await reserveCode(connection, access.key, digestCode(secret, access.key, code)))) return null;
      return access.link.EMAIL;
    });
    if (target) {
      try {
        await this.mailer.send(target, code);
      } catch {
        throw new ServiceUnavailableException("No pudimos enviar el código. Inténtalo de nuevo en unos minutos.");
      }
    }
  }

  async createAcceptanceAccount(publicationId: string, email: string, password: string) {
    const passwordHash = await this.passwords.hash(password);
    return this.database.withTransaction(async (connection) => {
      const acceptance = await fetchOne<{
        CUSTOMER_ID: string; ORDER_ID: string; INVITATION_EMAIL: string | null;
      }>(connection, `SELECT q.customer_id AS "CUSTOMER_ID", a.order_id AS "ORDER_ID",
                         a.invitation_email AS "INVITATION_EMAIL"
                    FROM quote_acceptances a JOIN quotes q ON q.id = a.quote_id
                   WHERE a.publication_id = :publicationId`, { publicationId });
      if (!acceptance) return { status: "missing" as const };

      const customerId = acceptance.CUSTOMER_ID;
      await lockCustomer(connection, customerId);
      const accountExists = await fetchOne(connection,
        "SELECT 1 FROM customer_accounts WHERE customer_id = :customerId", { customerId });
      if (accountExists) return { status: "account-exists" as const };

      const savedEmail = acceptance.INVITATION_EMAIL ? normalizeEmail(acceptance.INVITATION_EMAIL) : null;
      if (savedEmail && savedEmail !== email) return { status: "email-mismatch" as const };
      if (await emailInUse(connection, email, customerId)) return { status: "email-in-use" as const };

      try {
        await connection.execute(`INSERT INTO customer_accounts (customer_id, email, invited_order_id, password_hash)
          VALUES (:customerId, :email, :orderId, :passwordHash)`,
        { customerId, email, orderId: acceptance.ORDER_ID, passwordHash });
      } catch (error) {
        if (isUniqueConflict(error)) return { status: "email-in-use" as const };
        throw error;
      }
      await connection.execute(`UPDATE quote_acceptances SET invitation_email = :email
        WHERE publication_id = :publicationId AND invitation_email IS NULL`, { publicationId, email });
      await deleteLink(connection, customerId);
      return { status: "created" as const, session: await createSession(connection, customerId) };
    });
  }

  async completeLink(token: string, code: string, password: string) {
    const secret = this.mailer.secret();

    try {
      return await this.database.withTransaction(async (connection) => {
        const access = await findLink(connection, token);
        if (!access || !(await consumeCode(connection, access.key, digestCode(secret, access.key, code)))) return null;
        const passwordHash = await this.passwords.hash(password);
        if (!(await applyLink(connection, access.link, passwordHash))) return null;
        await deleteLink(connection, access.link.CUSTOMER_ID);
        return createSession(connection, access.link.CUSTOMER_ID);
      });
    } catch (error) {
      if (isUniqueConflict(error)) return null;
      throw error;
    }
  }

  async signIn(email: string, password: string) {
    return this.database.withTransaction(async (connection) => {
      const account = await findLoginAccount(connection, email);
      if (!account?.PASSWORD_HASH || account.RECENT_FAILURES >= maxLoginFailures) {
        await this.passwords.hash(password);
        return null;
      }

      const customerId = account.CUSTOMER_ID;
      if (!(await this.passwords.verify(password, account.PASSWORD_HASH))) {
        await connection.execute(`UPDATE customer_accounts SET login_failures = :failures,
          login_window_until = CASE WHEN login_window_until > SYSTIMESTAMP THEN login_window_until
            ELSE SYSTIMESTAMP + ${loginWindow} END WHERE customer_id = :customerId`,
        { customerId, failures: account.RECENT_FAILURES + 1 });
        return null;
      }
      if (account.RECENT_FAILURES > 0) {
        await connection.execute(`UPDATE customer_accounts SET ${clearLoginFailures}
          WHERE customer_id = :customerId`, { customerId });
      }
      return createSession(connection, customerId);
    });
  }

  async signOut(token: string): Promise<void> {
    await this.database.execute("DELETE FROM customer_sessions WHERE token_hash = :hash", { hash: digest(token) });
  }

  async profile(token: string) {
    const profile = await this.database.withConnection((connection) => readSessionProfile(connection, token));
    if (!profile) throw new UnauthorizedException("Sesión no válida.");
    return profile;
  }

  async updateProfile(token: string, input: Record<string, unknown>) {
    const contact = parseOwnContact(input.name, input.whatsapp);
    const version = input.version;
    if (typeof version !== "number" || !Number.isSafeInteger(version) || version < 1) {
      throw new BadRequestException("No se pudo identificar la versión de tus datos. Recarga la página.");
    }

    return this.database.withTransaction(async (connection) => {
      const customerId = await findSessionCustomer(connection, token);
      if (!customerId) return { status: "unauthorized" as const };
      await lockCustomer(connection, customerId);
      const current = await fetchOne<{ VERSION: number }>(connection,
        'SELECT version AS "VERSION" FROM customers WHERE id = :customerId', { customerId });
      if (!current || current.VERSION !== version) return { status: "conflict" as const };

      try {
        const updated = await connection.execute(
          `UPDATE customers SET name = :name, whatsapp = :whatsapp, version = version + 1
            WHERE id = :customerId AND version = :version`,
          { ...contact, customerId, version },
        );
        if (updated.rowsAffected !== 1) return { status: "conflict" as const };
      } catch (error) {
        if (isUniqueConflict(error)) return { status: "whatsapp-in-use" as const };
        throw error;
      }
      return { status: "updated" as const, profile: { ...contact, version: version + 1 } };
    });
  }

  async changePassword(token: string, currentPassword: unknown, nextPassword: unknown) {
    if (!isCustomerPassword(nextPassword)) {
      throw new BadRequestException("La contraseña nueva debe tener entre 12 y 128 caracteres.");
    }
    if (!isCustomerPassword(currentPassword)) {
      return { status: "invalid-current" as const };
    }
    return this.database.withTransaction(async (connection) => {
      const customerId = await findSessionCustomer(connection, token);
      if (!customerId) return { status: "unauthorized" as const };
      await lockCustomer(connection, customerId);
      if (!(await findSessionCustomer(connection, token))) return { status: "unauthorized" as const };
      const account = await fetchOne<{ PASSWORD_HASH: string | null }>(connection,
        'SELECT password_hash AS "PASSWORD_HASH" FROM customer_accounts WHERE customer_id = :customerId', { customerId });
      if (!account?.PASSWORD_HASH || !(await this.passwords.verify(currentPassword, account.PASSWORD_HASH))) {
        return { status: "invalid-current" as const };
      }
      const nextHash = await this.passwords.hash(nextPassword);
      await connection.execute(`UPDATE customer_accounts SET password_hash = :nextHash,
        ${clearLoginFailures} WHERE customer_id = :customerId`, { customerId, nextHash });
      // La sesión actual sigue abierta; las demás se cierran.
      await connection.execute(
        "DELETE FROM customer_sessions WHERE customer_id = :customerId AND token_hash <> :hash",
        { customerId, hash: digest(token) },
      );
      return { status: "updated" as const };
    });
  }

  private async eligibleCustomerId(orderId: string): Promise<string> {
    const [order] = await this.database.query<{ CUSTOMER_ID: string }>(eligibleOrder, { orderId });
    if (!order) throw new ConflictException("El pedido necesita una ficha y un abono confirmado.");
    return order.CUSTOMER_ID;
  }

  private async issueLink(customerId: string, target: LinkTarget) {
    const { kind } = target;
    const orderId = kind === "activate" ? target.orderId : null;
    const token = createToken();
    return this.database.withTransaction(async (connection) => {
      const customer = await lockCustomer(connection, customerId);
      const account = await fetchOne<{ CUSTOMER_ID: string }>(connection,
        "SELECT customer_id FROM customer_accounts WHERE customer_id = :customerId", { customerId });
      if ((kind === "activate" && account) || (kind === "recover" && !account)) {
        throw new ConflictException("La cuenta no está en el estado esperado.");
      }
      if (orderId && !(await ownsEligibleOrder(connection, orderId, customerId))) {
        throw new ConflictException("El pedido necesita una ficha y un abono confirmado.");
      }
      const email = kind === "activate"
        ? await readInvitationEmail(connection, target.orderId, customerId)
        : target.email;
      if (!email) throw new ConflictException("No hay un único correo compartido al aceptar esta cotización.");
      if (await emailInUse(connection, email, customerId)) {
        throw new ConflictException("Este correo ya está vinculado a otra ficha. Revisa el caso antes de continuar.");
      }
      await deleteLink(connection, customerId);
      await connection.execute(`INSERT INTO customer_access_links
        (customer_id, token_hash, email, kind, order_id, expires_at)
        VALUES (:customerId, :hash, :email, :kind, :orderId, SYSTIMESTAMP + NUMTODSINTERVAL(48, 'HOUR'))`,
      { customerId, hash: digest(token), email, kind, orderId });
      return { token, whatsapp: customer.WHATSAPP, deliveryReady: this.mailer.deliveryReady() };
    });
  }
}

async function fetchOne<Row>(connection: Connection, sql: string, binds: BindParameters): Promise<Row | undefined> {
  return (await connection.execute<Row>(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows?.[0];
}

async function lockCustomer(connection: Connection, customerId: string) {
  const customer = await fetchOne<{ WHATSAPP: string }>(connection,
    "SELECT whatsapp FROM customers WHERE id = :customerId FOR UPDATE", { customerId });
  if (!customer) throw new ConflictException("No se encontró la ficha.");
  return customer;
}

function parseOwnContact(name: unknown, whatsapp: unknown): CustomerContact {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length > 200) {
    throw new BadRequestException("Escribe tu nombre (máximo 200 caracteres).");
  }
  try {
    return { name: cleanName, whatsapp: readWhatsApp(whatsapp) };
  } catch (error) {
    if (error instanceof QuoteRequestValidationError) throw new BadRequestException(error.message);
    throw error;
  }
}

async function findSessionCustomer(connection: Connection, token: string): Promise<string | null> {
  const session = await fetchOne<{ CUSTOMER_ID: string }>(connection, `SELECT customer_id AS "CUSTOMER_ID"
    FROM customer_sessions WHERE token_hash = :hash AND expires_at > SYSTIMESTAMP`, { hash: digest(token) });
  return session?.CUSTOMER_ID ?? null;
}

async function readSessionProfile(connection: Connection, token: string) {
  const profile = await fetchOne<{ NAME: string; WHATSAPP: string; VERSION: number }>(connection, `
    SELECT c.name AS "NAME", c.whatsapp AS "WHATSAPP", c.version AS "VERSION"
      FROM customer_sessions s JOIN customers c ON c.id = s.customer_id
     WHERE s.token_hash = :hash AND s.expires_at > SYSTIMESTAMP`, { hash: digest(token) });
  return profile ? { name: profile.NAME, whatsapp: profile.WHATSAPP, version: profile.VERSION } : null;
}

async function ownsEligibleOrder(connection: Connection, orderId: string, customerId: string) {
  const order = await fetchOne<{ CUSTOMER_ID: string }>(connection, eligibleOrder, { orderId });
  return order?.CUSTOMER_ID === customerId;
}

async function readInvitationEmail(connection: Connection, orderId: string, customerId: string) {
  const { rows } = await connection.execute<{ INVITATION_EMAIL: string }>(`
    SELECT DISTINCT a.invitation_email
    FROM quote_acceptances a JOIN quotes q ON q.id = a.quote_id
    WHERE a.order_id = :orderId AND q.customer_id = :customerId AND a.invitation_email IS NOT NULL`,
  { orderId, customerId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
  return rows?.length === 1 ? normalizeEmail(rows[0].INVITATION_EMAIL) : null;
}

async function canActivate(connection: Connection, link: LinkRow) {
  const { ORDER_ID: orderId, CUSTOMER_ID: customerId } = link;
  if (!orderId || !(await ownsEligibleOrder(connection, orderId, customerId))) return false;
  return (await readInvitationEmail(connection, orderId, customerId)) === link.EMAIL;
}

function emailInUse(connection: Connection, email: string, customerId: string) {
  return fetchOne(connection,
    "SELECT 1 FROM customer_accounts WHERE email = :email AND customer_id <> :customerId", { email, customerId });
}

async function deleteLink(connection: Connection, customerId: string) {
  await connection.execute(`DELETE FROM customer_access_codes WHERE challenge_key IN
    (SELECT token_hash FROM customer_access_links WHERE customer_id = :customerId)`, { customerId });
  await connection.execute("DELETE FROM customer_access_links WHERE customer_id = :customerId", { customerId });
}

const openLink = `SELECT customer_id, email, kind, order_id FROM customer_access_links
  WHERE token_hash = :hash AND expires_at > SYSTIMESTAMP`;

async function findLink(connection: Connection, token: string) {
  const key = digest(token);
  const initial = await fetchOne<LinkRow>(connection, openLink, { hash: key });
  if (!initial) return null;
  await lockCustomer(connection, initial.CUSTOMER_ID);
  const link = await fetchOne<LinkRow>(connection, openLink, { hash: key });
  return link ? { key, link } : null;
}

async function findLoginAccount(connection: Connection, email: string) {
  const account = await fetchOne<{ CUSTOMER_ID: string }>(connection,
    "SELECT customer_id FROM customer_accounts WHERE email = :email", { email });
  if (!account) return null;
  await lockCustomer(connection, account.CUSTOMER_ID);
  return fetchOne<LoginRow>(connection, `SELECT customer_id, password_hash,
    CASE WHEN login_window_until > SYSTIMESTAMP THEN login_failures ELSE 0 END AS recent_failures
    FROM customer_accounts WHERE customer_id = :customerId AND email = :email`,
  { customerId: account.CUSTOMER_ID, email });
}

async function createSession(connection: Connection, customerId: string) {
  const token = createToken();
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1_000).toISOString();
  await connection.execute(`INSERT INTO customer_sessions (token_hash, customer_id, expires_at)
    VALUES (:hash, :customerId, SYSTIMESTAMP + NUMTODSINTERVAL(12, 'HOUR'))`,
  { hash: digest(token), customerId });
  return { token, expiresAt };
}

async function reserveCode(connection: Connection, key: string, hash: string) {
  // La ficha ya está bloqueada por findLink, incluso cuando el código aún no existe.
  const existing = await fetchOne(connection, "SELECT 1 FROM customer_access_codes WHERE challenge_key = :key", { key });
  if (!existing) {
    await connection.execute(`INSERT INTO customer_access_codes (challenge_key, code_hash, expires_at)
      VALUES (:key, :hash, SYSTIMESTAMP + NUMTODSINTERVAL(10, 'MINUTE'))`, { key, hash });
    return true;
  }
  const result = await connection.execute(`UPDATE customer_access_codes SET code_hash = :hash, sent_at = SYSTIMESTAMP,
    expires_at = SYSTIMESTAMP + NUMTODSINTERVAL(10, 'MINUTE'), attempts = 0, consumed_at = NULL,
    sends = CASE WHEN window_started_at <= SYSTIMESTAMP - ${codeWindow} THEN 1 ELSE sends + 1 END,
    window_started_at = CASE WHEN window_started_at <= SYSTIMESTAMP - ${codeWindow}
      THEN SYSTIMESTAMP ELSE window_started_at END
    WHERE challenge_key = :key AND sent_at <= SYSTIMESTAMP - NUMTODSINTERVAL(2, 'MINUTE')
      AND (sends < 5 OR window_started_at <= SYSTIMESTAMP - ${codeWindow})`, { key, hash });
  return result.rowsAffected === 1;
}

async function consumeCode(connection: Connection, key: string, expected: string) {
  const code = await fetchOne<CodeRow>(connection, `SELECT code_hash, attempts,
    CASE WHEN consumed_at IS NULL AND expires_at > SYSTIMESTAMP THEN 1 ELSE 0 END AS usable
    FROM customer_access_codes WHERE challenge_key = :key`, { key });
  if (!code || !code.USABLE || code.ATTEMPTS >= 5) return false;
  const matches = matchesDigest(code.CODE_HASH, expected);
  await connection.execute(matches
    ? "UPDATE customer_access_codes SET consumed_at = SYSTIMESTAMP WHERE challenge_key = :key"
    : "UPDATE customer_access_codes SET attempts = attempts + 1 WHERE challenge_key = :key", { key });
  return matches;
}

async function applyLink(connection: Connection, link: LinkRow, passwordHash: string) {
  const customerId = link.CUSTOMER_ID;
  const email = link.EMAIL;
  if (await emailInUse(connection, email, customerId)) return false;
  if (link.KIND === "activate") {
    if (!(await canActivate(connection, link))) return false;
    await connection.execute(`INSERT INTO customer_accounts (customer_id, email, invited_order_id, password_hash)
      VALUES (:customerId, :email, :orderId, :passwordHash)`, { customerId, email, orderId: link.ORDER_ID, passwordHash });
  } else {
    const update = await connection.execute(`UPDATE customer_accounts SET email = :email,
      password_hash = :passwordHash, ${clearLoginFailures} WHERE customer_id = :customerId`,
    { customerId, email, passwordHash });
    if (update.rowsAffected !== 1) return false;
    await connection.execute("DELETE FROM customer_sessions WHERE customer_id = :customerId", { customerId });
  }
  return true;
}

function isUniqueConflict(error: unknown): boolean {
  return typeof error === "object" && error !== null
    && (("errorNum" in error && error.errorNum === 1) || ("code" in error && error.code === "23505"));
}
