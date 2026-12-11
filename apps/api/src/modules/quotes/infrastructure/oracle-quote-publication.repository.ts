import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import { CustomerConflictError } from "../../customers/domain/customer.js";
import { calendarDateInBogota } from "../../orders/domain/calendar-date.js";
import { OracleOrderRepository } from "../../orders/infrastructure/oracle-order.repository.js";
import { getPublicationStatus, type QuotePublication, type QuoteTerms } from "../domain/quote-publication.js";

interface AcceptanceDraft {
  quoteId: string;
  customerId: string;
  customerName: string;
  orderId: string | null;
}

const publicationColumns = `id AS "id", quote_id AS "quoteId", version AS "version",
  draft_version AS "draftVersion", whatsapp AS "whatsapp", description AS "description",
  price_cop AS "priceCop", valid_until AS "validUntil", reported_sent_at AS "reportedSentAt"`;

@Injectable()
export class OracleQuotePublicationRepository {
  constructor(private readonly database: SqlDatabase, private readonly orders: OracleOrderRepository) {}

  async latest(quoteId: string): Promise<QuotePublication | null> {
    return this.database.withConnection((connection) => this.readLatest(connection, quoteId));
  }

  async findPublic(id: string) {
    const [publication] = await this.database.query<QuoteTerms & {
      version: number; latestVersion: number; accepted: number; advanceReportingOpen: number | null;
      emailSaved: number;
    }>(
      `SELECT p.description AS "description", p.price_cop AS "priceCop", p.valid_until AS "validUntil",
              p.version AS "version",
               CASE WHEN a.publication_id = p.id THEN 1 ELSE 0 END AS "accepted",
               o.advance_reporting_open AS "advanceReportingOpen",
               CASE WHEN a.invitation_email IS NOT NULL THEN 1 ELSE 0 END AS "emailSaved",
              (SELECT MAX(r.version) FROM quote_publications r WHERE r.quote_id = p.quote_id) AS "latestVersion"
         FROM quote_publications p
          LEFT JOIN quote_acceptances a ON a.quote_id = p.quote_id
          LEFT JOIN orders o ON o.id = a.order_id AND a.publication_id = p.id
        WHERE p.id = :id`,
      { id },
    );
    return publication ? {
      ...publication, accepted: publication.accepted === 1,
      advanceReportingOpen: publication.advanceReportingOpen === 1, emailSaved: publication.emailSaved === 1,
    } : null;
  }

  async saveInvitationEmail(publicationId: string, email: string) {
    return this.database.withConnection(async (connection) => {
      const update = await connection.execute(
        `UPDATE quote_acceptances SET invitation_email = :email
          WHERE publication_id = :publicationId AND invitation_email IS NULL`,
        { publicationId, email },
      );
      if (update.rowsAffected === 1) return "saved";
      const [existing] = (await connection.execute<[string]>(
        "SELECT quote_id FROM quote_acceptances WHERE publication_id = :publicationId", { publicationId },
      )).rows?.[0] ?? [];
      return existing ? "already-saved" : "missing";
    });
  }

  accept(publicationId: string, invitationEmail: string | null = null) {
    return this.database.withTransaction(async (connection) => {
      const [quoteId] = (await connection.execute<[string]>(
        "SELECT quote_id FROM quote_publications WHERE id = :publicationId", { publicationId },
      )).rows?.[0] ?? [];
      if (!quoteId || !(await this.lockDraft(connection, quoteId))) return "missing";

      const latest = await this.readLatest(connection, quoteId);
      if (!latest || latest.id !== publicationId) return "replaced";
      const status = getPublicationStatus({
        version: latest.version, latestVersion: latest.version, validUntil: latest.validUntil,
        accepted: await this.hasAcceptance(connection, quoteId),
      }, new Date());
      if (status !== "available") return status;

      const orderId = await this.resolveOrder(connection, latest);
      await connection.execute(
        `INSERT INTO quote_acceptances (quote_id, publication_id, order_id, invitation_email)
         VALUES (:quoteId, :publicationId, :orderId, :invitationEmail)`,
        { quoteId, publicationId, orderId, invitationEmail },
      );
      return "accepted";
    });
  }

  publish(quoteId: string, expectedRevision: number): Promise<QuotePublication | null> {
    return this.database.withTransaction(async (connection) => {
      const draft = await this.lockDraft(connection, quoteId);
      if (!draft) return null;
      if (await this.hasAcceptance(connection, quoteId)) {
        throw new CustomerConflictError("La cotización ya fue aceptada y no se puede volver a publicar.");
      }
      if (draft.version !== expectedRevision) {
        throw new CustomerConflictError("El borrador cambió. Recarga la cotización antes de publicar.");
      }
      if (draft.validUntil < calendarDateInBogota(new Date())) {
        throw new CustomerConflictError("El borrador está vencido. Actualiza su vigencia antes de publicar.");
      }
      const previous = await this.readLatest(connection, quoteId);
      if (previous?.draftVersion === expectedRevision) return previous;

      const id = randomUUID();
      const version = (previous?.version ?? 0) + 1;
      await connection.execute(
        `INSERT INTO quote_publications (
           id, quote_id, version, draft_version, whatsapp, description, price_cop, valid_until,
           bust_cm, waist_cm, hip_cm, measurement_source
         ) SELECT :id, q.id, :version, q.version, c.whatsapp, q.description, q.price_cop, q.valid_until,
                  q.bust_cm, q.waist_cm, q.hip_cm, q.measurement_source
             FROM quotes q JOIN customers c ON c.id = q.customer_id WHERE q.id = :quoteId`,
        { id, version, quoteId },
      );
      return this.readLatest(connection, quoteId);
    });
  }

  async updateDraft(quoteId: string, revision: number, terms: QuoteTerms): Promise<void> {
    await this.database.withTransaction(async (connection) => {
      const draft = await this.lockDraft(connection, quoteId);
      if (!draft || draft.version !== revision) {
        throw new CustomerConflictError("El borrador cambió. Recarga la página antes de editarlo.");
      }
      if (await this.hasAcceptance(connection, quoteId)) {
        throw new CustomerConflictError("La cotización ya fue aceptada y no se puede editar.");
      }
      await connection.execute(
        `UPDATE quotes SET description = :description, price_cop = :priceCop, valid_until = :validUntil,
                           version = version + 1
          WHERE id = :quoteId AND version = :revision`,
        { quoteId, revision, ...terms },
      );
    });
  }

  async markSent(quoteId: string, version: number): Promise<void> {
    await this.database.withTransaction(async (connection) => {
      await this.lockDraft(connection, quoteId);
      const publication = await this.readLatest(connection, quoteId);
      if (!publication || publication.version !== version || publication.validUntil < calendarDateInBogota(new Date())) {
        throw new CustomerConflictError("Solo se puede marcar el envío de la versión publicada vigente.");
      }
      await connection.execute(
        `UPDATE quote_publications SET reported_sent_at = SYSTIMESTAMP
          WHERE id = :id AND reported_sent_at IS NULL`,
        { id: publication.id },
      );
    });
  }

  private async lockDraft(connection: Connection, quoteId: string) {
    const result = await connection.execute<{ version: number; validUntil: string }>(
      'SELECT version AS "version", valid_until AS "validUntil" FROM quotes WHERE id = :quoteId FOR UPDATE',
      { quoteId }, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return result.rows?.[0] ?? null;
  }

  private async hasAcceptance(connection: Connection, quoteId: string): Promise<boolean> {
    const result = await connection.execute("SELECT 1 FROM quote_acceptances WHERE quote_id = :quoteId", { quoteId });
    return !!result.rows?.length;
  }

  private async resolveOrder(connection: Connection, publication: QuotePublication): Promise<string> {
    const { quoteId, description, whatsapp } = publication;
    const result = await connection.execute<AcceptanceDraft>(
      `SELECT q.id AS "quoteId", q.order_id AS "orderId", q.customer_id AS "customerId", c.name AS "customerName"
         FROM quotes q JOIN customers c ON c.id = q.customer_id WHERE q.id = :quoteId`,
      { quoteId }, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    const draft = result.rows?.[0];
    if (!draft) throw new Error("No se encontró la cotización que se está aceptando.");
    if (draft.orderId) return draft.orderId;

    const orderId = randomUUID();
    await this.orders.insertInTransaction(connection, {
      id: orderId, customerName: draft.customerName, customerPhone: whatsapp, customerEmail: null,
      requestedDate: null, source: "whatsapp", items: [{ position: 1, description, quantity: 1 }],
    }, draft.customerId);
    await connection.execute("UPDATE quotes SET order_id = :orderId WHERE id = :quoteId", { orderId, quoteId });
    return orderId;
  }

  private async readLatest(connection: Connection, quoteId: string) {
    const result = await connection.execute<QuotePublication>(
      `SELECT ${publicationColumns} FROM quote_publications WHERE quote_id = :quoteId
        ORDER BY version DESC FETCH FIRST 1 ROW ONLY`,
      { quoteId }, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return result.rows?.[0] ?? null;
  }
}
