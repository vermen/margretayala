import { Injectable } from "@nestjs/common";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import type { OrderAdvancePayment } from "../../orders/domain/order-advance-draft.js";
import { OracleOrderAdvanceRepository } from "../../orders/infrastructure/oracle-order-advance.repository.js";
import type {
  AdvanceReportDecision,
  AdvanceReportResolution,
  AdvanceReportResolutionRepository,
  AdvanceReportReview,
} from "../domain/advance-report-resolution.js";
import type { AdvanceReportSummary } from "../domain/advance-report.js";

@Injectable()
export class OracleAdvanceReportResolutionRepository implements AdvanceReportResolutionRepository {
  constructor(private readonly database: SqlDatabase, private readonly advances: OracleOrderAdvanceRepository) {}

  resolve(
    review: AdvanceReportReview,
    decide: (original: OrderAdvancePayment) => AdvanceReportDecision,
  ): Promise<AdvanceReportResolution> {
    return this.database.withTransaction(async (connection) => {
      const { orderId, reportId } = review;
      const report = await this.lockAndReadReport(connection, orderId, reportId);
      if (!report) return { status: "not-found" };
      if (report.status !== "pending") return { status: "already-resolved" };

      const { amountCop, paidDate, method } = report;
      const decision = decide({ amountCop, paidDate, method });
      if (decision.action === "reject") {
        await this.finishReview(connection, review, "rejected", null, decision.rejectionReason);
        return { status: "rejected" };
      }

      let advanceId: string;
      if (decision.action === "link") {
        advanceId = decision.advanceId;
        if (!(await this.advances.lockActiveAdvance(connection, orderId, advanceId))) {
          return { status: "advance-unavailable" };
        }
      } else {
        const advance = await this.advances.createInTransaction(connection, decision.advance);
        if (!advance) throw new Error("No se pudo registrar el anticipo en el pedido del reporte.");
        advanceId = advance.id;
      }

      await this.finishReview(connection, review, "confirmed", advanceId, null);
      return { status: "confirmed", advanceId };
    });
  }

  private async lockAndReadReport(connection: Connection, orderId: string, reportId: string) {
    const binds = { orderId, reportId };
    const locked = await connection.execute(
      "SELECT id FROM order_advance_reports WHERE order_id = :orderId AND id = :reportId FOR UPDATE",
      binds,
    );
    if (!locked.rows?.length) return null;

    const { rows } = await connection.execute<OrderAdvancePayment & Pick<AdvanceReportSummary, "status">>(
      `SELECT status AS "status", amount_cop AS "amountCop", paid_date AS "paidDate", method AS "method"
         FROM order_advance_reports WHERE order_id = :orderId AND id = :reportId`,
      binds, { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return rows?.[0] ?? null;
  }

  private async finishReview(
    connection: Connection,
    review: AdvanceReportReview,
    status: "confirmed" | "rejected",
    advanceId: string | null,
    rejectionReason: string | null,
  ): Promise<void> {
    const result = await connection.execute(
      `UPDATE order_advance_reports
          SET status = :status, reviewed_by_staff_id = :staffId, reviewed_at = SYSTIMESTAMP,
              advance_id = :advanceId, rejection_reason = :rejectionReason
        WHERE order_id = :orderId AND id = :reportId AND status = 'pending'`,
      { ...review, status, advanceId, rejectionReason },
    );
    if (result.rowsAffected !== 1) throw new Error("No se pudo guardar la resolución del reporte.");
  }
}
