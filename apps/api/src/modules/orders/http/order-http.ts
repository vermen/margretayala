import { BadRequestException } from "@nestjs/common";
import type { Order, OrderSummary } from "../domain/order.js";
import type { OrderDraft } from "../domain/order-draft.js";

export interface OrderItemResponse {
  position: number;
  description: string;
  quantity: number;
}

export interface OrderResponse {
  id: string;
  customerId?: string | null;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  source: string;
  requestedDate: string | null;
  confirmedDate: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemResponse[];
}

export type OrderSummaryResponse = Pick<OrderResponse, keyof OrderSummary>;

export function toOrderSummaryResponse(order: OrderSummary): OrderSummaryResponse {
  return {
    id: order.id,
    customerName: order.customerName,
    source: order.source,
    confirmedDate: order.confirmedDate,
    createdAt: order.createdAt.toISOString(),
  };
}

export function parseOrderDraft(body: unknown): OrderDraft {
  return toOrderDraft(readOrderBody(body));
}

export function parseOrderCreation(body: unknown) {
  const record = readOrderBody(body);
  return { draft: parseOrderDraft(record), customerChoice: record.customerChoice };
}

export function parseOrderUpdate(body: unknown): { draft: OrderDraft; version: unknown } {
  const record = readOrderBody(body);
  return { draft: toOrderDraft(record), version: record.version };
}

export function parseOrderConfirmation(body: unknown): { confirmedDate: unknown; version: unknown } {
  const { confirmedDate, version } = readOrderBody(body);
  return { confirmedDate, version };
}

function readOrderBody(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException("El cuerpo del pedido no es válido.");
  }

  return body as Record<string, unknown>;
}

function toOrderDraft(record: Record<string, unknown>): OrderDraft {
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
    ...toOrderSummaryResponse(order),
    customerId: order.customerId ?? null,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    requestedDate: order.requestedDate,
    version: order.version,
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map(({ position, description, quantity }) => ({
      position,
      description,
      quantity,
    })),
  };
}
