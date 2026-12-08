import { BadRequestException } from "@nestjs/common";
import type { Order } from "../domain/order.js";
import type { OrderDraft } from "../domain/order-draft.js";

export interface OrderItemResponse {
  position: number;
  description: string;
  quantity: number;
}

export interface OrderResponse {
  id: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  source: string;
  requestedDate: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemResponse[];
}

export function parseOrderDraft(body: unknown): OrderDraft {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException("El cuerpo del pedido no es válido.");
  }

  const record = body as Record<string, unknown>;

  return {
    customerName: record.customerName,
    customerPhone: record.customerPhone,
    customerEmail: record.customerEmail,
    source: record.source,
    requestedDate: record.requestedDate,
    items: record.items,
  };
}

export function toOrderResponse(order: Order): OrderResponse {
  return {
    id: order.id,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    source: order.source,
    requestedDate: order.requestedDate,
    version: order.version,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map(({ position, description, quantity }) => ({
      position,
      description,
      quantity,
    })),
  };
}
