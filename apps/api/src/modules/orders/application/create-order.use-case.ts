import { randomUUID } from "node:crypto";
import { parseCustomerSelection } from "../../customers/domain/customer.js";
import type { Order, OrderRepository } from "../domain/order.js";
import { type OrderDraft, validateOrderDraft } from "../domain/order-draft.js";

export class CreateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(draft: OrderDraft, customerChoice?: unknown): Promise<Order> {
    const validated = validateOrderDraft(draft);

    const order = { id: randomUUID(), ...validated };
    if (customerChoice == null || customerChoice === "") return this.orders.create(order);
    const customer = parseCustomerSelection(customerChoice, validated.customerName, validated.customerPhone);
    return this.orders.create(order, customer);
  }
}
