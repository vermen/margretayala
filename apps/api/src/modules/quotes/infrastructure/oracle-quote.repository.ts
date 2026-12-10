import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import { CustomerConflictError } from "../../customers/domain/customer.js";
import { OracleCustomerRepository } from "../../customers/infrastructure/oracle-customer.repository.js";
import { QuoteRequestValidationError, readWhatsApp } from "../../quote-requests/domain/quote-request-draft.js";
import { takeMeasurementSnapshot, type QuoteDraft } from "../domain/quote.js";

const columns = `q.id AS "id", q.customer_id AS "customerId", c.name AS "customerName",
  q.description AS "description", q.price_cop AS "priceCop", q.valid_until AS "validUntil"`;

@Injectable()
export class OracleQuoteRepository {
  constructor(private readonly database: SqlDatabase, private readonly customers: OracleCustomerRepository) {}

  create(draft: QuoteDraft): Promise<string> {
    return this.database.withTransaction(async (connection) => {
      const customer = await this.customers.selectForTransaction(connection, draft.customer);
      const { requestId, orderId, description, priceCop, validUntil } = draft;
      if (requestId) await this.checkRequest(connection, requestId, customer.whatsapp);
      if (orderId) await this.linkOrder(connection, orderId, customer.id, customer.whatsapp);
      const snapshot = takeMeasurementSnapshot(draft, customer);
      const id = randomUUID();
      await connection.execute(
        `INSERT INTO quotes (
           id, customer_id, request_id, order_id, description, price_cop, valid_until,
           bust_cm, waist_cm, hip_cm, measurement_source
         ) VALUES (
           :id, :customerId, :requestId, :orderId, :description, :priceCop, :validUntil,
           :bustCm, :waistCm, :hipCm, :measurementSource
         )`,
        { id, customerId: customer.id, requestId, orderId, description, priceCop, validUntil, ...snapshot },
      );
      return id;
    });
  }

  list({ orderId, requestId }: { orderId?: string; requestId?: string } = {}) {
    const filters = [orderId && "q.order_id = :orderId", requestId && "q.request_id = :requestId"].filter(Boolean);
    return this.database.query(
      `SELECT q.id AS "id", q.customer_id AS "customerId", c.name AS "customerName",
              COALESCE(accepted.description, q.description) AS "description",
              COALESCE(accepted.price_cop, q.price_cop) AS "priceCop",
              COALESCE(accepted.valid_until, q.valid_until) AS "validUntil",
              (SELECT MAX(p.version) FROM quote_publications p WHERE p.quote_id = q.id) AS "publishedVersion",
              a.accepted_at AS "acceptedAt", q.order_id AS "orderId", q.request_id AS "requestId"
         FROM quotes q JOIN customers c ON c.id = q.customer_id
         LEFT JOIN quote_acceptances a ON a.quote_id = q.id
          LEFT JOIN quote_publications accepted ON accepted.id = a.publication_id
         ${filters.length ? `WHERE ${filters.join(" AND ")}` : ""}
        ORDER BY q.created_at DESC, q.id DESC`,
       { ...(orderId ? { orderId } : {}), ...(requestId ? { requestId } : {}) },
    );
  }

  async findById(id: string) {
    const [quote] = await this.database.query(
      `SELECT ${columns}, c.whatsapp AS "whatsapp", q.request_id AS "requestId", q.order_id AS "orderId",
              r.measurement_profile AS "measurementProfile",
              q.bust_cm AS "bustCm", q.waist_cm AS "waistCm", q.hip_cm AS "hipCm",
              q.measurement_source AS "measurementSource", q.version AS "revision",
              a.accepted_at AS "acceptedAt"
         FROM quotes q JOIN customers c ON c.id = q.customer_id
          LEFT JOIN quote_requests r ON r.id = q.request_id
          LEFT JOIN quote_acceptances a ON a.quote_id = q.id
        WHERE q.id = :id`,
      { id },
    );
    return quote ?? null;
  }

  private async checkRequest(connection: Connection, requestId: string, whatsapp: string) {
    const result = await connection.execute(
      "SELECT 1 FROM quote_requests WHERE id = :requestId AND whatsapp = :whatsapp", { requestId, whatsapp },
    );
    if (!result.rows?.length) {
      throw new CustomerConflictError("La ficha no coincide con el WhatsApp de la solicitud.");
    }
  }

  private async linkOrder(connection: Connection, orderId: string, customerId: string, whatsapp: string) {
    const result = await connection.execute<{ customerId: string | null; phone: string | null }>(
      `SELECT customer_id AS "customerId", customer_phone AS "phone" FROM orders WHERE id = :orderId FOR UPDATE`,
      { orderId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    const order = result.rows?.[0];
    if (!order || (order.customerId && order.customerId !== customerId)) {
      throw new CustomerConflictError("El pedido no existe o está vinculado a una ficha diferente.");
    }
    if (order.customerId === customerId) return;
    const orderWhatsApp = this.tryReadWhatsApp(order.phone);
    if (orderWhatsApp && orderWhatsApp !== whatsapp) {
      throw new CustomerConflictError("El WhatsApp no coincide con el teléfono del pedido. Revisa el pedido antes de asociarlo.");
    }
    await connection.execute("UPDATE orders SET customer_id = :customerId WHERE id = :orderId", { orderId, customerId });
  }

  private tryReadWhatsApp(phone: string | null): string | null {
    try {
      return readWhatsApp(phone);
    } catch (error) {
      if (error instanceof QuoteRequestValidationError) return null;
      throw error;
    }
  }
}
