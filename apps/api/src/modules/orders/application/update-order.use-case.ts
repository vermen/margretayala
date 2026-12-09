import { type OrderDraft, OrderValidationError, validateOrderDraft } from "../domain/order-draft.js";
import type { OrderRepository, OrderUpdateResult } from "../domain/order.js";

export class UpdateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(id: string, version: unknown, draft: OrderDraft): Promise<OrderUpdateResult> {
    if (typeof version !== "number" || !Number.isSafeInteger(version) || version < 1) {
      throw new OrderValidationError("La versión del pedido debe ser un número entero positivo.");
    }

    return this.orders.update({ id, version, ...validateOrderDraft(draft) });
  }
}
