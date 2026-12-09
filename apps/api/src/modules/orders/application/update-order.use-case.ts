import { type OrderDraft, validateOrderDraft } from "../domain/order-draft.js";
import { readOrderVersion } from "../domain/order-version.js";
import type { OrderRepository, OrderUpdateResult } from "../domain/order.js";

export class UpdateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(id: string, version: unknown, draft: OrderDraft): Promise<OrderUpdateResult> {
    return this.orders.update({ id, version: readOrderVersion(version), ...validateOrderDraft(draft) });
  }
}
