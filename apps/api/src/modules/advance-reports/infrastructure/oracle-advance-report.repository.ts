import { Injectable } from "@nestjs/common";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import type {
  AdvanceEvidence,
  AdvanceReportRepository,
  AdvanceReportSource,
  AdvanceReportSummary,
  AdvanceReportTarget,
  NewAdvanceReport,
  ReceiptAccess,
  ReportReceipt,
} from "../domain/advance-report.js";

const publicOrder = `SELECT o.id, o.advance_reporting_open
  FROM quote_acceptances a
  JOIN quote_publications p ON p.id = a.publication_id AND p.quote_id = a.quote_id
  JOIN orders o ON o.id = a.order_id
  WHERE a.publication_id = :publicationId
    AND NOT EXISTS (
      SELECT 1 FROM quote_publications newer WHERE newer.quote_id = p.quote_id AND newer.version > p.version
    )`;

@Injectable()
export class OracleAdvanceReportRepository implements AdvanceReportRepository {
  constructor(private readonly database: SqlDatabase) {}

  publicAccess(publicationId: string): Promise<ReceiptAccess> {
    return this.database.withConnection(async (connection) => {
      const [order] = (await connection.execute<[string, number]>(publicOrder, { publicationId })).rows ?? [];
      if (!order) return "not-found";
      return order[1] === 1 ? "open" : "closed";
    });
  }

  receive(target: AdvanceReportTarget, draft: NewAdvanceReport): Promise<ReportReceipt> {
    return this.database.withTransaction(async (connection) => {
      const orderId = target.source === "client_link"
        ? await this.findAcceptedOrder(connection, target.publicationId) : target.orderId;
      const customerId = target.source === "customer" ? target.customerId : null;
      if (!orderId || !(await this.lockOrder(connection, orderId, customerId))) return "not-found";

      if (target.source !== "staff" && !(await this.readReception(connection, orderId))) return "closed";
      // El portal de la clienta se registra como enlace del cliente: comparte origen y deduplicación.
      const source: AdvanceReportSource = target.source === "staff" ? "staff" : "client_link";
      if (await this.alreadyReceived(connection, orderId, source, draft.submissionKey)) return "received";

      const { evidence, ...report } = draft;
      await connection.execute(
        `INSERT INTO order_advance_reports (
           id, order_id, source, created_by_staff_id, amount_cop, paid_date, method, submission_key
         ) VALUES (:id, :orderId, :source, :staffId, :amountCop, :paidDate, :method, :submissionKey)`,
        { ...report, orderId, source, staffId: target.source === "staff" ? target.staffId : null },
      );
      await connection.execute(
        `INSERT INTO order_advance_evidence (report_id, media_type, size_bytes, file_content)
         VALUES (:reportId, :mediaType, :sizeBytes, :content)`,
        {
          reportId: draft.id,
          mediaType: evidence.mediaType,
          sizeBytes: evidence.content.length,
          content: { val: evidence.content, type: oracledb.BLOB },
        },
      );
      return "received";
    });
  }

  async list(orderId: string) {
    return this.database.withConnection(async (connection) => {
      const advanceReportingOpen = await this.readReception(connection, orderId);
      if (advanceReportingOpen === null) return null;
      return { advanceReportingOpen, reports: await this.readReports(connection, orderId) };
    });
  }

  async listForCustomer(orderId: string, customerId: string) {
    return this.database.withConnection(async (connection) => {
      const advanceReportingOpen = await this.readReception(connection, orderId, customerId);
      if (advanceReportingOpen === null) return null;
      return { advanceReportingOpen, reports: await this.readReports(connection, orderId, customerId) };
    });
  }

  async customerAccess(orderId: string, customerId: string): Promise<ReceiptAccess> {
    const open = await this.database.withConnection((connection) => this.readReception(connection, orderId, customerId));
    return open === null ? "not-found" : open ? "open" : "closed";
  }

  findEvidence(orderId: string, reportId: string): Promise<AdvanceEvidence | null> {
    return this.database.withConnection(async (connection) => {
      const result = await connection.execute<AdvanceEvidence>(
        `SELECT e.media_type AS "mediaType", e.file_content AS "content"
           FROM order_advance_reports r JOIN order_advance_evidence e ON e.report_id = r.id
          WHERE r.order_id = :orderId AND r.id = :reportId`,
        { orderId, reportId },
        {
          outFormat: oracledb.OUT_FORMAT_OBJECT,
          fetchTypeHandler: (column) => column.dbType === oracledb.BLOB ? { type: oracledb.BUFFER } : undefined,
        },
      );
      return result.rows?.[0] ?? null;
    });
  }

  async setReception(orderId: string, open: boolean): Promise<boolean> {
    const updated = await this.database.execute(
      "UPDATE orders SET advance_reporting_open = :open WHERE id = :orderId",
      { orderId, open: open ? 1 : 0 },
    );
    return updated === 1;
  }

  private async findAcceptedOrder(connection: Connection, publicationId: string) {
    const { rows } = await connection.execute<[string, number]>(publicOrder, { publicationId });
    return rows?.[0]?.[0];
  }

  private async lockOrder(connection: Connection, orderId: string, customerId: string | null = null): Promise<boolean> {
    // Usa la misma fila que actualiza el cierre de recepción.
    const result = customerId
      ? await connection.execute("SELECT id FROM orders WHERE id = :orderId AND customer_id = :customerId FOR UPDATE",
        { orderId, customerId })
      : await connection.execute("SELECT id FROM orders WHERE id = :orderId FOR UPDATE", { orderId });
    return !!result.rows?.length;
  }

  private async readReports(connection: Connection, orderId: string, customerId?: string): Promise<AdvanceReportSummary[]> {
    const scope = customerId ? `AND r.source = 'client_link'
      AND EXISTS (SELECT 1 FROM orders o WHERE o.id = r.order_id AND o.customer_id = :customerId)` : "";
    const result = await connection.execute<AdvanceReportSummary>(
      `SELECT r.id AS "id", r.source AS "source", r.created_by_staff_id AS "createdByStaffId",
              r.amount_cop AS "amountCop", r.paid_date AS "paidDate", r.method AS "method",
              r.created_at AS "createdAt", r.status AS "status", r.reviewed_by_staff_id AS "reviewedByStaffId",
              r.reviewed_at AS "reviewedAt", r.rejection_reason AS "rejectionReason", r.advance_id AS "advanceId",
              e.media_type AS "mediaType", e.size_bytes AS "sizeBytes"
         FROM order_advance_reports r JOIN order_advance_evidence e ON e.report_id = r.id
        WHERE r.order_id = :orderId ${scope} ORDER BY r.created_at DESC, r.id DESC`,
      { orderId, ...(customerId ? { customerId } : {}) }, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return result.rows ?? [];
  }

  private async readReception(
    connection: Connection, orderId: string, customerId: string | null = null,
  ): Promise<boolean | null> {
    const { rows } = customerId
      ? await connection.execute<[number]>(
        "SELECT advance_reporting_open FROM orders WHERE id = :orderId AND customer_id = :customerId",
        { orderId, customerId })
      : await connection.execute<[number]>(
        "SELECT advance_reporting_open FROM orders WHERE id = :orderId", { orderId });
    return rows?.length ? rows[0][0] === 1 : null;
  }

  private async alreadyReceived(
    connection: Connection, orderId: string, source: AdvanceReportSource, submissionKey: string,
  ): Promise<boolean> {
    const result = await connection.execute(
      `SELECT 1 FROM order_advance_reports WHERE order_id = :orderId AND source = :source AND submission_key = :submissionKey`,
      { orderId, source, submissionKey },
    );
    return !!result.rows?.length;
  }
}
