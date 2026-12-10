import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { OracleDatabase } from "../../infrastructure/database/oracle-database.js";
import { digest } from "./access-credentials.js";

type OrderView = {
  id: string;
  garments: string[];
  confirmedDate: string | null;
  acceptedPriceCop: number | null;
  confirmedAdvancesCop: number[];
};

type ViewRow = {
  CUSTOMER_NAME: string;
  ORDER_ID: string | null;
  KIND: "account" | "order" | "garment" | "advance";
  PREVIOUS_ORDER: number | null;
  CONFIRMED_DATE: string | null;
  AMOUNT: number | null;
  DESCRIPTION: string | null;
  QUANTITY: number | null;
};

@Injectable()
export class CustomerOrdersService {
  constructor(private readonly database: OracleDatabase) {}

  async view(token: string, orderId: string | null = null) {
    const rows = await this.database.query<ViewRow>(`
      WITH principal AS (
        SELECT a.customer_id, a.invited_order_id, a.activated_at, c.name AS customer_name
        FROM customer_sessions s JOIN customer_accounts a ON a.customer_id = s.customer_id
        JOIN customers c ON c.id = a.customer_id
        WHERE s.token_hash = :hash AND s.expires_at > SYSTIMESTAMP
      ), permitted_orders AS (
        SELECT o.id, p.customer_id, o.confirmed_date, ROW_NUMBER() OVER (ORDER BY o.created_at DESC, o.id) AS sort_order,
          CASE WHEN o.id <> p.invited_order_id AND o.created_at < p.activated_at THEN 1 ELSE 0 END AS previous_order
        FROM orders o JOIN principal p ON p.customer_id = o.customer_id
        WHERE :orderId IS NULL OR o.id = :orderId
      ), data_rows AS (
        SELECT 0 AS sort_order, 0 AS kind_order, 0 AS item_order, 'account' AS kind,
          NULL AS order_id, NULL AS previous_order, NULL AS confirmed_date,
          NULL AS amount, NULL AS description, NULL AS quantity
        FROM dual
        UNION ALL
        SELECT o.sort_order, 1, 0, 'order', o.id, o.previous_order, o.confirmed_date,
          (SELECT pub.price_cop FROM quote_acceptances acc JOIN quote_publications pub ON pub.id = acc.publication_id
            JOIN quotes q ON q.id = acc.quote_id AND q.customer_id = o.customer_id
            WHERE acc.order_id = o.id ORDER BY acc.accepted_at DESC, acc.quote_id FETCH FIRST 1 ROW ONLY),
          NULL, NULL
        FROM permitted_orders o
        UNION ALL
        SELECT o.sort_order, 2, i.position, 'garment', o.id, NULL, NULL, NULL, i.description, i.quantity
        FROM permitted_orders o JOIN order_items i ON i.order_id = o.id
        UNION ALL
        SELECT o.sort_order, 3, ROW_NUMBER() OVER (PARTITION BY a.order_id ORDER BY a.paid_date DESC, a.id),
          'advance', o.id, NULL, NULL, a.amount_cop, NULL, NULL
        FROM permitted_orders o JOIN order_advances a ON a.order_id = o.id AND a.voided_at IS NULL
      )
      SELECT p.customer_name, d.kind, d.order_id, d.previous_order, d.confirmed_date, d.amount, d.description, d.quantity
      FROM principal p CROSS JOIN data_rows d ORDER BY d.sort_order, d.kind_order, d.item_order`,
    { hash: digest(token), orderId });
    if (rows.length === 0) throw new UnauthorizedException("Sesión no válida.");

    const view = groupOrders(rows);
    if (orderId && view.orders.length === 0 && view.previousOrders.length === 0) {
      throw new NotFoundException("No se encontró el pedido.");
    }
    return view;
  }
}

function groupOrders(rows: ViewRow[]) {
  const orders: OrderView[] = [];
  const previousOrders: OrderView[] = [];
  const byId = new Map<string, OrderView>();

  for (const row of rows) {
    if (!row.ORDER_ID) continue;
    if (row.KIND === "order") {
      const order: OrderView = {
        id: row.ORDER_ID, garments: [], confirmedDate: row.CONFIRMED_DATE,
        acceptedPriceCop: row.AMOUNT, confirmedAdvancesCop: [],
      };
      byId.set(order.id, order);
      (row.PREVIOUS_ORDER ? previousOrders : orders).push(order);
    } else {
      const order = byId.get(row.ORDER_ID);
      if (row.KIND === "garment" && row.DESCRIPTION) {
        order?.garments.push(row.QUANTITY && row.QUANTITY > 1
          ? `${row.DESCRIPTION} × ${row.QUANTITY}` : row.DESCRIPTION);
      }
      if (row.KIND === "advance" && row.AMOUNT !== null) order?.confirmedAdvancesCop.push(row.AMOUNT);
    }
  }
  return { firstName: rows[0].CUSTOMER_NAME.trim().split(/\s+/)[0], orders, previousOrders };
}
