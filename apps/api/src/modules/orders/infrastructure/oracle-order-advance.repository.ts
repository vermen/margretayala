import { Injectable } from "@nestjs/common";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import {
  type NewOrderAdvance,
  type OrderAdvance,
  OrderAdvanceRepository,
  type VoidOrderAdvance,
  type VoidOrderAdvanceResult,
} from "../domain/order-advance.js";

const ADVANCE_COLUMNS = `a.id AS "id",
                         a.order_id AS "orderId",
                         a.amount_cop AS "amountCop",
                         a.paid_date AS "paidDate",
                         a.method AS "method",
                         a.created_at AS "createdAt",
                         a.voided_at AS "voidedAt",
                         a.voided_by_staff_id AS "voidedByStaffId",
                         a.void_reason AS "voidReason"`;

@Injectable()
export class OracleOrderAdvanceRepository extends OrderAdvanceRepository {
  constructor(private readonly database: SqlDatabase) {
    super();
  }

  async listByOrderId(orderId: string): Promise<OrderAdvance[] | null> {
    const rows = await this.database.query<OrderAdvance | { id: null }>(
      `SELECT ${ADVANCE_COLUMNS}
         FROM orders o
         LEFT JOIN order_advances a ON a.order_id = o.id
        WHERE o.id = :orderId
        ORDER BY a.paid_date DESC, a.created_at DESC, a.id DESC`,
      { orderId },
    );
    if (rows.length === 0) return null;

    return rows.filter((row): row is OrderAdvance => row.id !== null);
  }

  create(advance: NewOrderAdvance): Promise<OrderAdvance | null> {
    return this.database.withTransaction((connection) => this.createInTransaction(connection, advance));
  }

  async createInTransaction(connection: Connection, advance: NewOrderAdvance): Promise<OrderAdvance | null> {
    const result = await connection.execute(
      `INSERT INTO order_advances (id, order_id, amount_cop, paid_date, method)
       SELECT :id, o.id, :amountCop, :paidDate, :method
         FROM orders o
        WHERE o.id = :orderId`,
      { ...advance },
    );
    if (result.rowsAffected !== 1) return null;

    const record = await this.findAdvance(connection, advance.orderId, advance.id);
    if (!record) throw new Error("El anticipo guardado no se pudo leer.");
    return record;
  }

  async lockActiveAdvance(connection: Connection, orderId: string, advanceId: string): Promise<boolean> {
    const locked = await connection.execute(
      "SELECT id FROM order_advances WHERE order_id = :orderId AND id = :advanceId FOR UPDATE",
      { orderId, advanceId },
    );
    if (!locked.rows?.length) return false;

    const advance = await this.findAdvance(connection, orderId, advanceId);
    return advance !== null && advance.voidedAt === null;
  }

  voidAdvance(command: VoidOrderAdvance): Promise<VoidOrderAdvanceResult> {
    return this.database.withTransaction(async (connection) => {
      const result = await connection.execute(
        `UPDATE order_advances
            SET voided_at = SYSTIMESTAMP,
                voided_by_staff_id = :staffId,
                void_reason = :voidReason
          WHERE order_id = :orderId AND id = :advanceId AND voided_at IS NULL`,
        { ...command },
      );

      const advance = await this.findAdvance(connection, command.orderId, command.advanceId);
      if (!advance) return { status: "not-found" };
      if (result.rowsAffected !== 1) return { status: "already-voided" };

      return { status: "voided", advance };
    });
  }

  private async findAdvance(connection: Connection, orderId: string, advanceId: string): Promise<OrderAdvance | null> {
    const result = await connection.execute<OrderAdvance>(
      `SELECT ${ADVANCE_COLUMNS}
         FROM order_advances a
        WHERE a.order_id = :orderId AND a.id = :advanceId`,
      { orderId, advanceId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    return result.rows?.[0] ?? null;
  }
}
