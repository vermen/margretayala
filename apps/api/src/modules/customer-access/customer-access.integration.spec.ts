import { randomInt, randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { loadEnvironment } from "../../configuration/environment.js";
import { OracleDatabase } from "../../infrastructure/database/oracle-database.js";
import { ScryptPasswordHasher } from "../auth/infrastructure/scrypt-password-hasher.js";
import { digest } from "./access-credentials.js";
import { CustomerAccessService } from "./customer-access.service.js";
import { CustomerCodeMailer } from "./customer-code-mailer.js";
import { CustomerOrdersService } from "./customer-orders.service.js";

const enabled = process.env.TEST_CUSTOMER_ACCESS_ORACLE === "1";

describe.skipIf(!enabled)("Mis pedidos con Oracle", () => {
  const database = new OracleDatabase();
  const mailer = new CustomerCodeMailer();
  const access = new CustomerAccessService(database, mailer, new ScryptPasswordHasher());
  const orders = new CustomerOrdersService(database);
  const first = randomUUID();
  const second = randomUUID();
  const current = randomUUID();
  const previous = randomUUID();
  const foreign = randomUUID();
  const quoteId = randomUUID();
  const publicationId = randomUUID();
  const originalEmail = `${first}@example.test`;
  const replacementEmail = `new-${first}@example.test`;
  const legacyEmail = `${second}@example.test`;
  const initialPassword = "Vestido de prueba 123";
  const newPassword = "Nueva contraseña de prueba 456";
  const inbox = new Map<string, string>();

  beforeAll(async () => {
    loadEnvironment();
    vi.spyOn(mailer, "secret").mockReturnValue(randomUUID());
    vi.spyOn(mailer, "send").mockImplementation(async (email, code) => { inbox.set(email, code); });
    await database.withTransaction(async (connection) => {
      for (const customerId of [first, second]) {
        await connection.execute("INSERT INTO customers (id, name, whatsapp) VALUES (:id, 'Ana Ficticia', :phone)",
          { id: customerId, phone: `+573${randomInt(100_000_000, 999_999_999)}` });
      }
      for (const [id, customerId] of [[current, first], [previous, first], [foreign, second]]) {
        await connection.execute(`INSERT INTO orders (id, customer_id, customer_name, customer_email, source)
          VALUES (:id, :customerId, 'Ana Ficticia', :email, 'other')`, { id, customerId, email: originalEmail });
        await connection.execute(`INSERT INTO order_items (order_id, position, description, quantity)
          VALUES (:id, 1, 'Vestido ficticio', 1)`, { id });
      }
      await connection.execute(`INSERT INTO quotes (id, customer_id, order_id, description, price_cop, valid_until, measurement_source)
        VALUES (:quoteId, :customerId, :orderId, 'Vestido ficticio', 999999, '2099-01-01', 'none')`,
      { quoteId, customerId: first, orderId: current });
      await connection.execute(`INSERT INTO quote_publications (id, quote_id, version, draft_version, whatsapp,
        description, price_cop, valid_until, measurement_source)
        VALUES (:publicationId, :quoteId, 1, 1, '+573001234567', 'Vestido ficticio', 250000, '2099-01-01', 'none')`,
      { publicationId, quoteId });
      await connection.execute(`INSERT INTO quote_acceptances (quote_id, publication_id, order_id)
        VALUES (:quoteId, :publicationId, :orderId)`, { quoteId, publicationId, orderId: current });
    });
  }, 30_000);

  afterAll(async () => {
    try {
      for (const customerId of [first, second]) {
        const binds = { customerId };
        await database.execute(`DELETE FROM customer_access_codes WHERE challenge_key IN
          (SELECT token_hash FROM customer_access_links WHERE customer_id = :customerId)`, binds);
        await database.execute("DELETE FROM customer_access_links WHERE customer_id = :customerId", binds);
        await database.execute("DELETE FROM customer_sessions WHERE customer_id = :customerId", binds);
        await database.execute("DELETE FROM customer_accounts WHERE customer_id = :customerId", binds);
      }
      await database.execute("DELETE FROM quote_acceptances WHERE quote_id = :quoteId", { quoteId });
      await database.execute("DELETE FROM quote_publications WHERE id = :publicationId", { publicationId });
      await database.execute("DELETE FROM quotes WHERE id = :quoteId", { quoteId });
      for (const id of [current, previous, foreign]) await database.execute("DELETE FROM orders WHERE id = :id", { id });
      for (const id of [first, second]) await database.execute("DELETE FROM customers WHERE id = :id", { id });
    } finally {
      await database.onApplicationShutdown();
    }
  }, 30_000);

  it("vincula una sola vez, aísla pedidos y recupera el mismo historial con otro correo", async () => {
    await expect(access.invite(current, originalEmail)).rejects.toThrow("abono confirmado");
    await database.execute(`INSERT INTO order_advances (id, order_id, amount_cop, paid_date, method)
      VALUES (:id, :orderId, 120000, '2026-12-10', 'cash')`, { id: randomUUID(), orderId: current });

    const expired = await access.invite(current, originalEmail);
    await database.execute("UPDATE customer_access_links SET expires_at = SYSTIMESTAMP WHERE token_hash = :hash",
      { hash: digest(expired.token) });
    await access.requestCode(expired.token);
    expect(inbox.size).toBe(0);

    const revoked = await access.invite(current, originalEmail);
    await access.revoke(first);
    await access.requestCode(revoked.token);
    expect(inbox.size).toBe(0);

    const invitation = await access.invite(current, originalEmail);
    await access.requestCode(invitation.token);
    expect(inbox.has(replacementEmail)).toBe(false);
    const activationCode = inbox.get(originalEmail)!;
    await access.requestCode(invitation.token);
    expect(mailer.send).toHaveBeenCalledTimes(1);
    const sessions = await Promise.all([
      access.completeLink(invitation.token, activationCode, initialPassword),
      access.completeLink(invitation.token, activationCode, initialPassword),
    ]);
    expect(sessions.filter(Boolean)).toHaveLength(1);
    const activated = sessions.find((session) => session !== null)!;
    const originalView = await orders.view(activated.token);
    expect(originalView.orders).toEqual([{
      id: current, garments: ["Vestido ficticio"], confirmedDate: null,
      acceptedPriceCop: 250_000, confirmedAdvancesCop: [120_000],
    }]);
    expect(originalView.previousOrders.map((order) => order.id)).toEqual([previous]);
    await expect(orders.view(activated.token, foreign)).rejects.toThrow("No se encontró el pedido");

    const signedIn = await access.signIn(originalEmail, initialPassword);
    expect(signedIn).not.toBeNull();
    expect(await orders.view(signedIn!.token)).toEqual(originalView);
    expect(await access.signIn(replacementEmail, initialPassword)).toBeNull();
    expect(mailer.send).toHaveBeenCalledTimes(1);

    for (let attempt = 0; attempt < 5; attempt++) {
      expect(await access.signIn(originalEmail, "Contraseña incorrecta")).toBeNull();
    }
    expect(await access.signIn(originalEmail, initialPassword)).toBeNull();
    await database.execute("UPDATE customer_accounts SET login_window_until = SYSTIMESTAMP WHERE customer_id = :id",
      { id: first });
    expect(await access.signIn(originalEmail, initialPassword)).not.toBeNull();

    const recovery = await access.recover(first, replacementEmail);
    await access.requestCode(recovery.token);
    const recoveryCode = inbox.get(replacementEmail)!;
    const badCode = recoveryCode === "999999" ? "000000" : "999999";
    expect(await access.completeLink(recovery.token, badCode, newPassword)).toBeNull();
    const recovered = await access.completeLink(recovery.token, recoveryCode, newPassword);
    expect(recovered).not.toBeNull();
    await expect(orders.view(activated.token)).rejects.toThrow("Sesión no válida");
    await expect(orders.view(signedIn!.token)).rejects.toThrow("Sesión no válida");
    expect(await orders.view(recovered!.token)).toEqual(originalView);

    expect(await access.signIn(originalEmail, newPassword)).toBeNull();
    expect(await access.signIn(replacementEmail, initialPassword)).toBeNull();
    const signedInAgain = await access.signIn(replacementEmail, newPassword);
    expect(signedInAgain).not.toBeNull();
    expect(mailer.send).toHaveBeenCalledTimes(2);
    await access.signOut(signedInAgain!.token);
    await expect(orders.view(signedInAgain!.token)).rejects.toThrow("Sesión no válida");
  }, 30_000);

  it("permite crear contraseña para una cuenta anterior sin duplicar la ficha ni reactivar el pedido", async () => {
    await database.execute(`INSERT INTO customer_accounts (customer_id, email, invited_order_id)
      VALUES (:customerId, :email, :orderId)`, { customerId: second, email: legacyEmail, orderId: foreign });
    expect(await access.signIn(legacyEmail, newPassword)).toBeNull();
    const link = await access.recover(second, legacyEmail);
    await access.requestCode(link.token);
    const recovered = await access.completeLink(link.token, inbox.get(legacyEmail)!, newPassword);
    expect(recovered).not.toBeNull();
    const signedIn = await access.signIn(legacyEmail, newPassword);
    expect(signedIn).not.toBeNull();
    expect((await orders.view(signedIn!.token)).orders.map((order) => order.id)).toEqual([foreign]);
  }, 30_000);
});
