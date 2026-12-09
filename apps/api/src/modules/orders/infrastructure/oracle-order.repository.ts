import { Injectable } from "@nestjs/common";
import type { Connection } from "oracledb";
import oracledb from "oracledb";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import {
  type NewOrder,
  type Order,
  type OrderItem,
  type OrderSource,
  type OrderSummary,
  OrderRepository,
} from "../domain/order.js";

interface OrderRow {
  id: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  source: OrderSource;
  requestedDate: string | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

interface OrderItemRow {
  position: number;
  description: string;
  quantity: number;
}

@Injectable()
export class OracleOrderRepository extends OrderRepository {
  constructor(private readonly database: OracleDatabase) {
    super();
  }

  async create(order: NewOrder): Promise<Order> {
    return this.database.withTransaction(async (connection) => {
      await connection.execute(
        `INSERT INTO orders (
           id, customer_name, customer_phone, customer_email, source, requested_date
         ) VALUES (
           :id, :customerName, :customerPhone, :customerEmail, :source, :requestedDate
         )`,
        {
          id: order.id,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          source: order.source,
          requestedDate: order.requestedDate,
        },
      );

      for (const item of order.items) {
        await connection.execute(
          `INSERT INTO order_items (order_id, position, description, quantity)
           VALUES (:orderId, :position, :description, :quantity)`,
          {
            orderId: order.id,
            position: item.position,
            description: item.description,
            quantity: item.quantity,
          },
        );
      }

      const created = await this.readOrder(connection, order.id);
      if (!created) {
        throw new Error("El pedido guardado no se pudo leer.");
      }

      return created;
    });
  }

  async findById(id: string): Promise<Order | null> {
    return this.database.withConnection((connection) => this.readOrder(connection, id));
  }

  listRecent(limit: number): Promise<OrderSummary[]> {
    return this.database.query<OrderSummary>(
      `SELECT id AS "id",
              customer_name AS "customerName",
              source AS "source",
              created_at AS "createdAt"
         FROM orders
        ORDER BY created_at DESC, id DESC
        FETCH FIRST :limit ROWS ONLY`,
      { limit },
    );
  }

  private async readOrder(connection: Connection, id: string): Promise<Order | null> {
    const orderResult = await connection.execute<OrderRow>(
      `SELECT id AS "id",
              customer_name AS "customerName",
              customer_phone AS "customerPhone",
              customer_email AS "customerEmail",
              source AS "source",
              requested_date AS "requestedDate",
              version AS "version",
              created_at AS "createdAt",
              updated_at AS "updatedAt"
         FROM orders
        WHERE id = :id`,
      { id },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );

    const row = orderResult.rows?.[0];
    if (!row) {
      return null;
    }

    const itemResult = await connection.execute<OrderItemRow>(
      `SELECT position AS "position",
              description AS "description",
              quantity AS "quantity"
         FROM order_items
        WHERE order_id = :id
        ORDER BY position`,
      { id },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );

    const items: OrderItem[] = itemResult.rows ?? [];
    return { ...row, items };
  }
}
