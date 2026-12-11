import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ReceiveAdvanceReportUseCase } from "../../modules/advance-reports/application/receive-advance-report.use-case.js";
import { CustomerAdvanceReportGuard, type CustomerAdvanceReportRequest } from "../../modules/advance-reports/http/customer-advance-report.guard.js";
import { CustomerAdvanceReportsController } from "../../modules/advance-reports/http/advance-reports.controller.js";
import type { ExecutionContext } from "@nestjs/common";
import { OracleAdvanceReportRepository } from "../../modules/advance-reports/infrastructure/oracle-advance-report.repository.js";
import { OracleAdvanceReportResolutionRepository } from "../../modules/advance-reports/infrastructure/oracle-advance-report-resolution.repository.js";
import { OracleStaffAccountRepository } from "../../modules/auth/infrastructure/oracle-staff-account.repository.js";
import { OracleStaffSessionRepository } from "../../modules/auth/infrastructure/oracle-staff-session.repository.js";
import { ScryptPasswordHasher } from "../../modules/auth/infrastructure/scrypt-password-hasher.js";
import { CustomerAccessService } from "../../modules/customer-access/customer-access.service.js";
import { CustomerCodeMailer } from "../../modules/customer-access/customer-code-mailer.js";
import { CustomerOrdersService } from "../../modules/customer-access/customer-orders.service.js";
import { OracleCustomerRepository } from "../../modules/customers/infrastructure/oracle-customer.repository.js";
import { HealthController } from "../../modules/health/health.controller.js";
import { OracleOrderAdvanceRepository } from "../../modules/orders/infrastructure/oracle-order-advance.repository.js";
import { OracleOrderRepository } from "../../modules/orders/infrastructure/oracle-order.repository.js";
import { OracleQuoteRequestRepository } from "../../modules/quote-requests/infrastructure/oracle-quote-request.repository.js";
import { parseQuoteDraft } from "../../modules/quotes/domain/quote.js";
import { OracleQuotePublicationRepository } from "../../modules/quotes/infrastructure/oracle-quote-publication.repository.js";
import { OracleQuoteRepository } from "../../modules/quotes/infrastructure/oracle-quote.repository.js";
import { PostgresDatabase } from "./postgres-database.js";
import { demoAccounts, seedPostgresDemo } from "./postgres-demo-fixtures.js";
import { migratePostgres } from "./postgres-migrations.js";
import { createPostgresStatement } from "./postgres-sql.js";

const passwords = { staff: "Contraseña ficticia equipo.", customer: "Contraseña ficticia Luis." };

describe("Demo PostgreSQL aislada", () => {
  const engine = new PGlite();
  const execute = async (sql: string, parameters?: string[]) => {
    if (parameters) await engine.query(sql, parameters);
    else await engine.exec(sql);
  };
  const database = new PostgresDatabase({
    async connect() {
      return {
        async query(text, values) {
          const result = await engine.query<unknown[]>(text, values, { rowMode: "array" });
          return { ...result, rowCount: result.affectedRows ?? null };
        },
        release() {},
      };
    },
    end: () => engine.close(),
  });
  const customers = new OracleCustomerRepository(database);
  const orders = new OracleOrderRepository(database, customers);
  const advances = new OracleOrderAdvanceRepository(database);
  const quotes = new OracleQuoteRepository(database, customers);
  const publications = new OracleQuotePublicationRepository(database, orders);
  const reports = new OracleAdvanceReportRepository(database);
  const hasher = new ScryptPasswordHasher();
  const mailer = new CustomerCodeMailer();
  const access = new CustomerAccessService(database, mailer, hasher);
  const customerOrders = new CustomerOrdersService(database);
  const staffAccounts = new OracleStaffAccountRepository(database);
  const staffSessions = new OracleStaffSessionRepository(database);

  beforeAll(async () => {
    const connection = {
      execute,
      async list(sql: string) { return (await engine.query<{ filename: string }>(sql)).rows; },
    };
    expect(await migratePostgres(connection)).toHaveLength(5);
    expect(await migratePostgres(connection)).toEqual([]);
    await seedPostgresDemo(execute, passwords);
    await seedPostgresDemo(execute, { ...passwords, customer: "Otra contraseña no aplicada." });
  }, 60_000);

  afterAll(() => database.onApplicationShutdown(), 30_000);

  it("conserva credenciales al repetir la carga y separa al equipo de Luis", async () => {
    expect(await new HealthController(database).checkDatabase()).toEqual({ status: "ready" });
    const staff = await staffAccounts.findByEmail(demoAccounts.staff);
    expect(staff?.isActive).toBe(true);
    expect(await hasher.verify(passwords.staff, staff!.passwordHash)).toBe(true);
    expect(await staffAccounts.findByEmail(demoAccounts.customer)).toBeNull();
    const staffHash = "f".repeat(64);
    await staffSessions.create({ tokenHash: staffHash, accountId: staff!.id, expiresAt: new Date(Date.now() + 60_000) });
    expect(await staffSessions.findActive(staffHash, new Date())).toMatchObject({ email: demoAccounts.staff });

    const session = await access.signIn(demoAccounts.customer, passwords.customer);
    expect(session).not.toBeNull();
    expect(await access.signIn(demoAccounts.staff, passwords.staff)).toBeNull();
    expect(await customerOrders.view(session!.token)).toMatchObject({
      firstName: "Luis",
      orders: [{
        garments: ["Camisa a medida"], acceptedDescription: "Camisa a medida",
        acceptedPriceCop: 150000, confirmedAdvancesCop: [40000], advanceReportingOpen: true,
      }],
      previousOrders: [],
    });
    await expect(customerOrders.view(session!.token, randomUUID())).rejects.toThrow("No se encontró el pedido");
    await expect(customerOrders.view(staffHash)).rejects.toThrow("Sesión no válida");
    expect(await staffSessions.findActive(session!.token, new Date())).toBeNull();
    await staffSessions.revoke(staffHash);
    await access.signOut(session!.token);
  });

  it("consulta una cotización privada, registra evidencia y confirma el abono", async () => {
    const [order] = await orders.listRecent(50);
    const [row] = await database.query<{ id: string }>('SELECT id AS "id" FROM quotes');
    const publication = await publications.latest(row.id);
    expect(await publications.findPublic(publication!.id)).toMatchObject({ priceCop: 150000, accepted: true });
    expect(await reports.publicAccess(publication!.id)).toBe("open");
    expect(await quotes.list({ orderId: order.id })).toHaveLength(1);
    const evidence = { mediaType: "application/pdf" as const, content: Buffer.from("%PDF-1.7\nDemo ficticia") };
    const report = {
      id: randomUUID(), submissionKey: randomUUID(), amountCop: 20000,
      paidDate: "2026-12-01", method: "cash" as const, evidence,
    };
    const target = { source: "client_link" as const, publicationId: publication!.id };
    expect(await reports.receive(target, report)).toBe("received");
    expect(await reports.receive(target, report)).toBe("received");
    expect((await reports.list(order.id))?.reports).toHaveLength(1);
    expect(await reports.findEvidence(order.id, report.id)).toEqual(evidence);

    const staff = await staffAccounts.findByEmail(demoAccounts.staff);
    const reviews = new OracleAdvanceReportResolutionRepository(database, advances);
    const [existingAdvance] = (await advances.listByOrderId(order.id)) ?? [];
    const outcome = await reviews.resolve({ orderId: order.id, reportId: report.id, staffId: staff!.id },
      () => ({ action: "link", advanceId: existingAdvance.id }));
    expect(outcome).toEqual({ status: "confirmed", advanceId: existingAdvance.id });
  });

  it("guarda solicitudes, aplica la versión del pedido y recupera una cuenta con un código", async () => {
    const requests = new OracleQuoteRequestRepository(database);
    const requestId = randomUUID();
    await requests.create({
      id: requestId, whatsapp: "+573000000001", description: "Falda ficticia",
      measurementPreference: "help", measurementProfile: null, garmentType: "lower",
      bustCm: null, waistCm: null, hipCm: null,
    });
    expect(await requests.findById(requestId)).toMatchObject({ description: "Falda ficticia" });
    const [order] = await orders.listRecent(50);
    const stored = await orders.findById(order.id);
    const result = await orders.setConfirmedDate({ id: order.id, version: stored!.version, confirmedDate: "2099-12-10" });
    expect(result).toMatchObject({ status: "updated", order: { confirmedDate: "2099-12-10" } });
    const session = await access.signIn(demoAccounts.customer, passwords.customer);
    vi.spyOn(mailer, "secret").mockReturnValue("only-a-demo-secret-never-used-in-production");
    const mail = vi.spyOn(mailer, "send").mockResolvedValue(undefined);
    const link = await access.recover(stored!.customerId!, demoAccounts.customer);
    await access.requestCode(link.token);
    await access.requestCode(link.token);
    expect(mail).toHaveBeenCalledTimes(1);
    const code = mail.mock.calls[0][1];
    const recovered = await access.completeLink(link.token, code, "Nueva contraseña únicamente de prueba.");
    expect(recovered).not.toBeNull();
    await expect(customerOrders.view(session!.token)).rejects.toThrow("Sesión no válida");
  });

  it("publica y acepta una cotización nueva sin duplicar el pedido", async () => {
    const quoteId = await quotes.create(parseQuoteDraft({
      customerChoice: "new", customerName: "Ana Demo", whatsapp: "+573000000002",
      description: "Vestido de prueba", priceCop: 200000, validUntil: "2099-12-31", measurementSource: "none",
    }));
    const publication = await publications.publish(quoteId, 1);
    expect(publication?.version).toBe(1);
    expect(await publications.findPublic(publication!.id)).toMatchObject({ accepted: false });
    expect(await publications.accept(publication!.id)).toBe("accepted");
    expect(await publications.accept(publication!.id)).toBe("accepted");
    expect(await publications.findPublic(publication!.id)).toMatchObject({ accepted: true, accountActive: false });
    const account = await access.createAcceptanceAccount(publication!.id, "cliente@example.test", "Clave segura de prueba 2026");
    expect(account).toMatchObject({ status: "created" });
    expect(await publications.findPublic(publication!.id)).toMatchObject({ accountActive: true });
    expect(await access.createAcceptanceAccount(publication!.id, "otro@example.test", "Clave segura de prueba 2026"))
      .toEqual({ status: "account-exists" });
    expect(await access.createAcceptanceAccount(randomUUID(), "otro@example.test", "Clave segura de prueba 2026"))
      .toEqual({ status: "missing" });
    expect(await access.signIn("cliente@example.test", "Clave segura de prueba 2026")).not.toBeNull();
    expect(await reports.publicAccess(publication!.id)).toBe("open");
    expect(await orders.listRecent(50)).toHaveLength(2);
  });

  it("rechaza correos ya usados o distintos al compartido al aceptar", async () => {
    const [seeded] = await database.query<{ id: string }>('SELECT id AS "id" FROM quotes');
    const seededPublication = await publications.latest(seeded.id);
    expect(await access.createAcceptanceAccount(seededPublication!.id, "luis@example.test", "Clave segura de prueba 2026"))
      .toEqual({ status: "account-exists" });

    const acceptances: { customerId: string; name: string; phone: string; email: string; publicationId: string }[] = [
      { customerId: randomUUID(), name: "Titular A", phone: "+573000000010", email: "titular-a@example.test", publicationId: "" },
      { customerId: randomUUID(), name: "Titular B", phone: "+573000000011", email: "titular-a@example.test", publicationId: "" },
    ];
    for (const person of acceptances) {
      const orderId = randomUUID();
      const quoteId = randomUUID();
      const publicationId = randomUUID();
      await database.execute("INSERT INTO customers (id, name, whatsapp) VALUES (:customerId, :name, :phone)",
        { customerId: person.customerId, name: person.name, phone: person.phone });
      await database.execute(`INSERT INTO orders (id, customer_id, customer_name, customer_phone, source)
        VALUES (:orderId, :customerId, :name, :phone, 'other')`,
      { orderId, customerId: person.customerId, name: person.name, phone: person.phone });
      await database.execute(`INSERT INTO quotes (id, customer_id, order_id, description, price_cop, valid_until, measurement_source)
        VALUES (:quoteId, :customerId, :orderId, 'Vestido', 300000, '2099-12-31', 'none')`,
      { quoteId, customerId: person.customerId, orderId });
      await database.execute(`INSERT INTO quote_publications (id, quote_id, version, draft_version, whatsapp,
        description, price_cop, valid_until, measurement_source)
        VALUES (:publicationId, :quoteId, 1, 1, :phone, 'Vestido', 300000, '2099-12-31', 'none')`,
      { publicationId, quoteId, phone: person.phone });
      await database.execute(`INSERT INTO quote_acceptances (quote_id, publication_id, order_id, invitation_email)
        VALUES (:quoteId, :publicationId, :orderId, :email)`,
      { quoteId, publicationId, orderId, email: person.email });
      person.publicationId = publicationId;
    }

    const [first, second] = acceptances;
    expect(await access.createAcceptanceAccount(first.publicationId, first.email, "Clave segura de prueba 2026"))
      .toMatchObject({ status: "created" });
    expect(await access.createAcceptanceAccount(second.publicationId, first.email, "Clave segura de prueba 2026"))
      .toEqual({ status: "email-in-use" });
    expect(await access.createAcceptanceAccount(second.publicationId, "otro@example.test", "Clave segura de prueba 2026"))
      .toEqual({ status: "email-mismatch" });
  });

  it("invita con el correo que el cliente dejó al aceptar la cotización", async () => {
    const customerId = randomUUID();
    const orderId = randomUUID();
    const quoteId = randomUUID();
    const publicationId = randomUUID();
    const invitationEmail = "Titular@Example.test";
    await database.execute("INSERT INTO customers (id, name, whatsapp) VALUES (:customerId, 'Titular', :phone)",
      { customerId, phone: "+573000000099" });
    await database.execute(`INSERT INTO orders (id, customer_id, customer_name, customer_email, source)
      VALUES (:orderId, :customerId, 'Titular', :email, 'other')`, { orderId, customerId, email: invitationEmail });
    await database.execute(`INSERT INTO order_advances (id, order_id, amount_cop, paid_date, method)
      VALUES (:id, :orderId, 50000, '2026-12-01', 'cash')`, { id: randomUUID(), orderId });
    await database.execute(`INSERT INTO quotes (id, customer_id, order_id, description, price_cop, valid_until, measurement_source)
      VALUES (:quoteId, :customerId, :orderId, 'Vestido', 300000, '2099-12-31', 'none')`, { quoteId, customerId, orderId });
    await database.execute(`INSERT INTO quote_publications (id, quote_id, version, draft_version, whatsapp,
      description, price_cop, valid_until, measurement_source)
      VALUES (:publicationId, :quoteId, 1, 1, '+573000000004', 'Vestido', 300000, '2099-12-31', 'none')`,
    { publicationId, quoteId });
    await database.execute(`INSERT INTO quote_acceptances (quote_id, publication_id, order_id, invitation_email)
      VALUES (:quoteId, :publicationId, :orderId, :email)`, { quoteId, publicationId, orderId, email: invitationEmail });

    expect(await access.invitationStatus(orderId)).toMatchObject({ active: false, email: "titular@example.test" });
    const invitation = await access.invite(orderId);
    expect(invitation).toMatchObject({ deliveryReady: false });
    expect(await access.invitationStatus(orderId)).toMatchObject({ pending: "activate" });

    vi.spyOn(mailer, "secret").mockReturnValue("only-a-demo-secret-never-used-in-production");
    const send = vi.spyOn(mailer, "send").mockResolvedValue(undefined);
    await database.execute("UPDATE customer_access_links SET email = :other WHERE customer_id = :customerId",
      { other: "otro@example.test", customerId });
    await access.requestCode(invitation.token);
    expect(send).not.toHaveBeenCalled();

    await database.execute("UPDATE customer_access_links SET email = :email WHERE customer_id = :customerId",
      { email: "titular@example.test", customerId });
    await access.requestCode(invitation.token);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toBe("titular@example.test");
  });

  it("protege comprobantes y cambios de cuenta con la sesión de la ficha", async () => {
    const customerId = randomUUID();
    const orderId = randomUUID();
    const email = "portal@example.test";
    const password = "Contraseña ficticia de portal.";
    await database.execute("INSERT INTO customers (id, name, whatsapp) VALUES (:customerId, 'Portal', '+573000000077')", { customerId });
    await database.execute(`INSERT INTO orders (id, customer_id, customer_name, customer_email, source)
      VALUES (:orderId, :customerId, 'Portal', :email, 'other')`, { orderId, customerId, email });
    await database.execute(`INSERT INTO customer_accounts (customer_id, email, invited_order_id, password_hash)
      VALUES (:customerId, :email, :orderId, :passwordHash)`,
    { customerId, email, orderId, passwordHash: await hasher.hash(password) });
    const own = (await access.signIn(email, password))!;
    const otherSession = (await access.signIn(email, password))!;
    const [foreign] = await database.query<{ id: string }>(`SELECT id AS "id" FROM orders
      WHERE customer_id <> :customerId FETCH FIRST 1 ROW ONLY`, { customerId });
    const requestFor = (id: string, token = own.token): CustomerAdvanceReportRequest => ({
      params: { orderId: id }, headers: { authorization: `Bearer ${token}` }, customerId: "",
    });
    const guard = new CustomerAdvanceReportGuard(customerOrders, reports);
    const check = (request: CustomerAdvanceReportRequest) => guard.canActivate({
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext);
    const receive = new ReceiveAdvanceReportUseCase(reports, async (content) => ({
      content, mediaType: "application/pdf",
    }), () => new Date("2026-12-10T15:00:00Z"));
    const controller = new CustomerAdvanceReportsController(customerOrders, reports, receive);
    await expect(check(requestFor(foreign.id))).rejects.toThrow("Pedido no encontrado");
    await expect(controller.list(requestFor(foreign.id), foreign.id)).rejects.toThrow("Pedido no encontrado");
    const request = requestFor(orderId);
    expect(await check(request)).toBe(true);
    const body = { amountCop: "50000", paidDate: "2026-12-09", method: "digital_wallet", submissionKey: randomUUID() };
    const file = { buffer: Buffer.from("%PDF-1.7\nComprobante ficticio") };
    await expect(controller.create(request, orderId, body, file)).resolves.toEqual({ received: true });
    await expect(controller.create(request, orderId, body, file)).resolves.toEqual({ received: true });
    const history = await controller.list(request, orderId);
    expect(history.reports).toHaveLength(1);
    expect(history.reports[0]).toMatchObject({ amountCop: 50000, status: "pending" });
    expect(history.reports[0]).not.toHaveProperty("reviewedByStaffId");
    expect(await customerOrders.view(own.token)).toMatchObject({ orders: [{ confirmedAdvancesCop: [] }] });
    await reports.setReception(orderId, false);
    await expect(check(requestFor(orderId))).rejects.toThrow("recepción de comprobantes está cerrada");
    await expect(controller.create(request, orderId, body, file)).rejects.toThrow("recepción de comprobantes está cerrada");

    const profile = await access.profile(own.token);
    const contact = { ...profile, name: "Portal Demo", whatsapp: "3000000078" };
    await expect(access.updateProfile(own.token, { ...contact, whatsapp: "+573000000000" }))
      .resolves.toEqual({ status: "whatsapp-in-use" });
    await expect(access.updateProfile(own.token, contact)).resolves.toMatchObject({
      status: "updated", profile: { name: "Portal Demo", whatsapp: "+573000000078", version: profile.version + 1 },
    });
    await expect(access.updateProfile(otherSession.token, contact)).resolves.toEqual({ status: "conflict" });
    const newPassword = "Nueva contraseña ficticia de portal.";
    await expect(access.changePassword(own.token, "Credencial ficticia incorrecta.", newPassword))
      .resolves.toEqual({ status: "invalid-current" });
    await expect(access.changePassword(own.token, password, newPassword)).resolves.toEqual({ status: "updated" });
    await expect(access.profile(own.token)).resolves.toMatchObject({ name: "Portal Demo" });
    await expect(check(requestFor(orderId, otherSession.token))).rejects.toThrow("Sesión no válida");
    await expect(controller.list(requestFor(orderId, otherSession.token), orderId)).rejects.toThrow("Sesión no válida");
    await expect(access.signIn(email, newPassword)).resolves.not.toBeNull();
  }, 30_000);
});

it("traduce solo SQL estático y entrega los valores por separado", () => {
  const statement = createPostgresStatement(
    `SELECT ':id', SYSTIMESTAMP + NUMTODSINTERVAL(10, 'MINUTE'), :id, :id AS "id" -- :hidden`,
    { id: "texto con comillas ' y :otro" },
  );
  expect(statement.text).toBe(`SELECT ':id', clock_timestamp() + INTERVAL '10 MINUTE', $1, $1 AS "id" -- :hidden`);
  expect(statement.values).toEqual(["texto con comillas ' y :otro"]);
});
