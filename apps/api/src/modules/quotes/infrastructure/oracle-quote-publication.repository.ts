import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import oracledb, { type Connection } from "oracledb";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import { CustomerConflictError } from "../../customers/domain/customer.js";
import { calendarDateInBogota } from "../../orders/domain/calendar-date.js";
import type { QuotePublication, QuoteTerms } from "../domain/quote-publication.js";

const publicationColumns = `id AS "id", quote_id AS "quoteId", version AS "version",
  draft_version AS "draftVersion", whatsapp AS "whatsapp", description AS "description",
  price_cop AS "priceCop", valid_until AS "validUntil", reported_sent_at AS "reportedSentAt"`;

@Injectable()
export class OracleQuotePublicationRepository {
  constructor(private readonly database: OracleDatabase) {}

  async latest(quoteId: string): Promise<QuotePublication | null> {
    return this.database.withConnection((connection) => this.readLatest(connection, quoteId));
  }

  async findPublic(id: string) {
    const [publication] = await this.database.query<QuoteTerms & { version: number; latestVersion: number }>(
      `SELECT p.description AS "description", p.price_cop AS "priceCop", p.valid_until AS "validUntil",
              p.version AS "version",
              (SELECT MAX(r.version) FROM quote_publications r WHERE r.quote_id = p.quote_id) AS "latestVersion"
         FROM quote_publications p
        WHERE p.id = :id`,
      { id },
    );
    return publication ?? null;
  }

  publish(quoteId: string, expectedRevision: number): Promise<QuotePublication | null> {
    return this.database.withTransaction(async (connection) => {
      const draft = await this.lockDraft(connection, quoteId);
      if (!draft) return null;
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
    const affected = await this.database.execute(
      `UPDATE quotes SET description = :description, price_cop = :priceCop, valid_until = :validUntil,
                         version = version + 1
        WHERE id = :quoteId AND version = :revision`,
      { quoteId, revision, ...terms },
    );
    if (affected !== 1) {
      throw new CustomerConflictError("El borrador cambió. Recarga la página antes de editarlo.");
    }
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

  private async readLatest(connection: Connection, quoteId: string) {
    const result = await connection.execute<QuotePublication>(
      `SELECT ${publicationColumns} FROM quote_publications WHERE quote_id = :quoteId
        ORDER BY version DESC FETCH FIRST 1 ROW ONLY`,
      { quoteId }, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return result.rows?.[0] ?? null;
  }
}
