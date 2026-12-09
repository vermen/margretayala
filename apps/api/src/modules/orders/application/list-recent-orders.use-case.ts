import type { OrderRepository, OrderSummary } from "../domain/order.js";

const RECENT_ORDER_LIMIT = 50;

export class ListRecentOrdersUseCase {
  constructor(private readonly orders: OrderRepository) {}

  execute(): Promise<OrderSummary[]> {
    return this.orders.listRecent(RECENT_ORDER_LIMIT);
  }
}
