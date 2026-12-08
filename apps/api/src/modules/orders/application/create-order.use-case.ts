import { randomUUID } from "node:crypto";
import type { Order, OrderRepository } from "../domain/order.js";
import { type OrderDraft, validateOrderDraft } from "../domain/order-draft.js";

export class CreateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(draft: OrderDraft): Promise<Order> {
    const validated = validateOrderDraft(draft);

    return this.orders.create({ id: randomUUID(), ...validated });
  }
}
