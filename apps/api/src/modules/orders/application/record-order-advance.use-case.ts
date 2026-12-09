import { randomUUID } from "node:crypto";
import type { OrderAdvance, OrderAdvanceRepository } from "../domain/order-advance.js";
import { validateOrderAdvanceDraft, type OrderAdvanceDraft } from "../domain/order-advance-draft.js";

export type { OrderAdvanceDraft } from "../domain/order-advance-draft.js";

export class RecordOrderAdvanceUseCase {
  constructor(
    private readonly advances: OrderAdvanceRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(orderId: string, draft: OrderAdvanceDraft): Promise<OrderAdvance | null> {
    const payment = validateOrderAdvanceDraft(draft, this.now());
    return this.advances.create({ id: randomUUID(), orderId, ...payment });
  }
}
