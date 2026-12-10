import { expect, it } from "vitest";
import type { Order } from "../domain/order.js";
import { parseOrderConfirmation, toOrderSummaryResponse } from "./order-http.js";

it("no incluye contactos ni líneas en el listado incluso si recibe un pedido completo", () => {
  const now = new Date("2026-12-08T10:00:00.000Z");
  const order: Order = {
    id: "order-1",
    customerId: "customer-1",
    customerName: "Cliente ficticio",
    customerPhone: "70000000",
    customerEmail: "cliente@example.invalid",
    source: "whatsapp",
    requestedDate: null,
    confirmedDate: "2026-12-15",
    items: [{ position: 1, description: "Blusa", quantity: 1 }],
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  expect(toOrderSummaryResponse(order)).toEqual({
    id: order.id,
    customerId: order.customerId,
    customerName: order.customerName,
    source: order.source,
    confirmedDate: "2026-12-15",
    createdAt: now.toISOString(),
  });
});

it("distingue el retiro explícito de una fecha omitida", () => {
  expect(parseOrderConfirmation({ version: 1, confirmedDate: null })).toEqual({
    version: 1,
    confirmedDate: null,
  });
  expect(parseOrderConfirmation({ version: 1 }).confirmedDate).toBeUndefined();
  expect(() => parseOrderConfirmation(null)).toThrow("El cuerpo del pedido no es válido.");
});
