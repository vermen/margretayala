import type { OrderAdvanceHistory, OrderAdvanceRepository } from "../domain/order-advance.js";

export class ListOrderAdvancesUseCase {
  constructor(private readonly advances: OrderAdvanceRepository) {}

  async execute(orderId: string): Promise<OrderAdvanceHistory | null> {
    const advances = await this.advances.listByOrderId(orderId);
    if (advances === null) return null;

    const totalReceivedCop = advances.reduce(
      (total, advance) => total + (advance.voidedAt === null ? advance.amountCop : 0),
      0,
    );
    return { advances, totalReceivedCop };
  }
}
