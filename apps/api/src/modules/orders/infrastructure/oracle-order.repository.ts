import { Injectable } from "@nestjs/common";
import type { Connection } from "oracledb";
import oracledb from "oracledb";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import type { CustomerSelection } from "../../customers/domain/customer.js";
import { OracleCustomerRepository } from "../../customers/infrastructure/oracle-customer.repository.js";
import {
  type NewOrder,
  type Order,
  type OrderConfirmation,
  type OrderItem,
  type OrderSummary,
  type OrderUpdate,
  type OrderUpdateResult,
  OrderRepository,
} from "../domain/order.js";

type OrderRow = Omit<Order, "items"> & OrderItem;

@Injectable()
export class OracleOrderRepository extends OrderRepository {
  constructor(private readonly database: OracleDatabase, private readonly customers: OracleCustomerRepository) {
    super();
  }

  async create(order: NewOrder, selection?: CustomerSelection): Promise<Order> {
    return this.database.withTransaction(async (connection) => {
      const customer = selection ? await this.customers.selectForTransaction(connection, selection) : null;
      await this.insertInTransaction(connection, order, customer?.id ?? null);
      return this.readSavedOrder(connection, order.id);
    });
  }

  async insertInTransaction(connection: Connection, order: NewOrder, customerId: string | null): Promise<void> {
    const { id, customerName, customerPhone, customerEmail, source, requestedDate } = order;
    await connection.execute(
      `INSERT INTO orders (id, customer_name, customer_phone, customer_email, source, requested_date, customer_id)
       VALUES (:id, :customerName, :customerPhone, :customerEmail, :source, :requestedDate, :customerId)`,
      { id, customerName, customerPhone, customerEmail, source, requestedDate, customerId },
    );
    await this.insertItems(connection, order);
  }

  update(order: OrderUpdate): Promise<OrderUpdateResult> {
    return this.database.withTransaction(async (connection) => {
      const { id, version, customerName, customerPhone, customerEmail, source, requestedDate } = order;
      const result = await connection.execute(
        `UPDATE orders
            SET customer_name = :customerName,
                customer_phone = :customerPhone,
                customer_email = :customerEmail,
                source = :source,
                requested_date = :requestedDate,
                version = version + 1,
                updated_at = SYSTIMESTAMP
          WHERE id = :id AND version = :version`,
        { id, version, customerName, customerPhone, customerEmail, source, requestedDate },
      );

      if (result.rowsAffected !== 1) {
        return this.readUpdateFailure(connection, id);
      }

      await connection.execute("DELETE FROM order_items WHERE order_id = :id", { id });
      await this.insertItems(connection, order);
      return { status: "updated", order: await this.readSavedOrder(connection, id) };
    });
  }

  setConfirmedDate({ id, version, confirmedDate }: OrderConfirmation): Promise<OrderUpdateResult> {
    return this.database.withTransaction(async (connection) => {
      const result = await connection.execute(
        `UPDATE orders
            SET confirmed_date = :confirmedDate,
                version = version + 1,
                updated_at = SYSTIMESTAMP
          WHERE id = :id AND version = :version`,
        { id, version, confirmedDate },
      );
      if (result.rowsAffected !== 1) {
        return this.readUpdateFailure(connection, id);
      }

      return { status: "updated", order: await this.readSavedOrder(connection, id) };
    });
  }

  async findById(id: string): Promise<Order | null> {
    return this.database.withConnection((connection) => this.readOrder(connection, id));
  }

  listRecent(limit: number): Promise<OrderSummary[]> {
    return this.database.query<OrderSummary>(
      `SELECT id AS "id",
              customer_id AS "customerId",
              customer_name AS "customerName",
              source AS "source",
              confirmed_date AS "confirmedDate",
              created_at AS "createdAt"
         FROM orders
        ORDER BY created_at DESC, id DESC
        FETCH FIRST :limit ROWS ONLY`,
      { limit },
    );
  }

  private async insertItems(connection: Connection, order: NewOrder): Promise<void> {
    for (const { position, description, quantity } of order.items) {
      await connection.execute(
        `INSERT INTO order_items (order_id, position, description, quantity)
         VALUES (:orderId, :position, :description, :quantity)`,
        { orderId: order.id, position, description, quantity },
      );
    }
  }

  private async readUpdateFailure(connection: Connection, id: string): Promise<OrderUpdateResult> {
    const existing = await connection.execute("SELECT 1 FROM orders WHERE id = :id", { id });
    return existing.rows?.length ? { status: "conflict" } : { status: "not-found" };
  }

  private async readSavedOrder(connection: Connection, id: string): Promise<Order> {
    const order = await this.readOrder(connection, id);
    if (!order) {
      throw new Error("El pedido guardado no se pudo leer.");
    }
    return order;
  }

  private async readOrder(connection: Connection, id: string): Promise<Order | null> {
    const result = await connection.execute<OrderRow>(
       `SELECT o.id AS "id",
              o.customer_id AS "customerId",
              o.customer_name AS "customerName",
              o.customer_phone AS "customerPhone",
              o.customer_email AS "customerEmail",
              o.source AS "source",
              o.requested_date AS "requestedDate",
              o.confirmed_date AS "confirmedDate",
              o.version AS "version",
              o.created_at AS "createdAt",
              o.updated_at AS "updatedAt",
              i.position AS "position",
              i.description AS "description",
              i.quantity AS "quantity"
         FROM orders o
         JOIN order_items i ON i.order_id = o.id
        WHERE o.id = :id
        ORDER BY i.position`,
      { id },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );

    const rows = result.rows ?? [];
    if (rows.length === 0) return null;

    const { position, description, quantity, ...header } = rows[0];
    const firstItem = { position, description, quantity };
    const remainingItems = rows.slice(1).map(({ position, description, quantity }) => ({
      position,
      description,
      quantity,
    }));
    return { ...header, items: [firstItem, ...remainingItems] };
  }
}
