import { expect, it } from "vitest";
import type { Order } from "../domain/order.js";
import { toOrderSummaryResponse } from "./order-http.js";

it("no incluye contactos ni líneas en el listado incluso si recibe un pedido completo", () => {
  const now = new Date("2026-12-08T10:00:00.000Z");
  const order: Order = {
    id: "order-1",
    customerName: "Clienta ficticia",
    customerPhone: "70000000",
    customerEmail: "clienta@example.invalid",
    source: "whatsapp",
    requestedDate: null,
    items: [{ position: 1, description: "Blusa", quantity: 1 }],
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  expect(toOrderSummaryResponse(order)).toEqual({
    id: order.id,
    customerName: order.customerName,
    source: order.source,
    createdAt: now.toISOString(),
  });
});
