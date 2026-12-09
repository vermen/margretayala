import { beforeEach, describe, expect, it, vi } from "vitest";
import { type NewOrder, type Order, type OrderSummary, OrderRepository } from "../domain/order.js";
import type { OrderDraft } from "../domain/order-draft.js";
import { CreateOrderUseCase } from "./create-order.use-case.js";
import { GetOrderUseCase } from "./get-order.use-case.js";
import { ListRecentOrdersUseCase } from "./list-recent-orders.use-case.js";

class InMemoryOrderRepository extends OrderRepository {
  private readonly orders = new Map<string, Order>();

  async create(order: NewOrder): Promise<Order> {
    const now = new Date("2026-12-08T10:00:00.000Z");
    const stored: Order = { ...order, version: 1, createdAt: now, updatedAt: now };
    this.orders.set(stored.id, stored);
    return stored;
  }

  async findById(id: string): Promise<Order | null> {
    return this.orders.get(id) ?? null;
  }

  async listRecent(limit: number): Promise<OrderSummary[]> {
    return [...this.orders.values()].reverse().slice(0, limit);
  }

  count(): number {
    return this.orders.size;
  }
}

function buildDraft(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return {
    customerName: "Ana Pérez",
    customerPhone: "70000000",
    customerEmail: null,
    source: "whatsapp",
    requestedDate: null,
    items: [
      { description: "Vestido de gala", quantity: 2 },
      { description: "Blusa", quantity: 1 },
    ],
    ...overrides,
  };
}

describe("casos de uso de pedidos", () => {
  let repository: InMemoryOrderRepository;
  let createOrder: CreateOrderUseCase;
  let getOrder: GetOrderUseCase;

  beforeEach(() => {
    repository = new InMemoryOrderRepository();
    createOrder = new CreateOrderUseCase(repository);
    getOrder = new GetOrderUseCase(repository);
  });

  it("crea el pedido con identificador propio y versión 1", async () => {
    const created = await createOrder.execute(buildDraft());

    expect(created.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(created.version).toBe(1);
    expect(created.items).toHaveLength(2);
  });

  it("recupera el pedido guardado por identificador", async () => {
    const created = await createOrder.execute(buildDraft());

    await expect(getOrder.execute(created.id)).resolves.toEqual(created);
  });

  it("devuelve nulo cuando el pedido no existe", async () => {
    await expect(getOrder.execute("00000000-0000-4000-8000-000000000000")).resolves.toBeNull();
  });

  it("solicita hasta 50 pedidos recientes y admite una lista vacía", async () => {
    const listRecent = vi.spyOn(repository, "listRecent");
    const useCase = new ListRecentOrdersUseCase(repository);

    await expect(useCase.execute()).resolves.toEqual([]);
    expect(listRecent).toHaveBeenCalledWith(50);
  });

  it("no guarda nada cuando la validación falla", async () => {
    await expect(createOrder.execute(buildDraft({ customerName: "" }))).rejects.toMatchObject({
      name: "OrderValidationError",
      message: "El nombre de la clienta es obligatorio.",
    });
    expect(repository.count()).toBe(0);
  });
});
