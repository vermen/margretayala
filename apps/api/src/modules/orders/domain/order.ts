export const ORDER_SOURCES = [
  "whatsapp",
  "in_person",
  "instagram",
  "phone_call",
  "other",
] as const;

export type OrderSource = (typeof ORDER_SOURCES)[number];

export interface OrderItem {
  position: number;
  description: string;
  quantity: number;
}

export interface NewOrder {
  id: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  source: OrderSource;
  requestedDate: string | null;
  items: OrderItem[];
}

export interface Order extends NewOrder {
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderSummary = Pick<Order, "id" | "customerName" | "source" | "createdAt">;

export abstract class OrderRepository {
  /** Persiste cabecera y líneas en una sola transacción. */
  abstract create(order: NewOrder): Promise<Order>;

  abstract findById(id: string): Promise<Order | null>;

  abstract listRecent(limit: number): Promise<OrderSummary[]>;
}
