import type { CustomerSelection } from "../../customers/domain/customer.js";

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
  customerId?: string | null;
  confirmedDate: string | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderSummary = Pick<Order, "id" | "customerId" | "customerName" | "source" | "confirmedDate" | "createdAt">;

export type OrderUpdate = NewOrder & Pick<Order, "version">;
export type OrderConfirmation = Pick<Order, "id" | "version" | "confirmedDate">;

export type OrderUpdateResult =
  | { status: "updated"; order: Order }
  | { status: "not-found" }
  | { status: "conflict" };

export abstract class OrderRepository {
  /** Persiste cabecera y líneas en una sola transacción. */
  abstract create(order: NewOrder, customer?: CustomerSelection): Promise<Order>;

  abstract findById(id: string): Promise<Order | null>;

  abstract listRecent(limit: number): Promise<OrderSummary[]>;

  abstract update(order: OrderUpdate): Promise<OrderUpdateResult>;

  abstract setConfirmedDate(confirmation: OrderConfirmation): Promise<OrderUpdateResult>;
}
