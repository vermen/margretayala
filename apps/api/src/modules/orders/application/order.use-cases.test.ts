import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type NewOrder,
  type Order,
  type OrderConfirmation,
  type OrderSummary,
  type OrderUpdate,
  type OrderUpdateResult,
  OrderRepository,
} from "../domain/order.js";
import type { OrderDraft } from "../domain/order-draft.js";
import { CreateOrderUseCase } from "./create-order.use-case.js";
import { GetOrderUseCase } from "./get-order.use-case.js";
import { ListRecentOrdersUseCase } from "./list-recent-orders.use-case.js";
import { SetConfirmedDateUseCase } from "./set-confirmed-date.use-case.js";
import { UpdateOrderUseCase } from "./update-order.use-case.js";

class InMemoryOrderRepository extends OrderRepository {
  private readonly orders = new Map<string, Order>();

  async create(order: NewOrder): Promise<Order> {
    const now = new Date("2026-12-08T10:00:00.000Z");
    const stored: Order = { ...order, confirmedDate: null, version: 1, createdAt: now, updatedAt: now };
    this.orders.set(stored.id, stored);
    return stored;
  }

  async findById(id: string): Promise<Order | null> {
    return this.orders.get(id) ?? null;
  }

  async listRecent(limit: number): Promise<OrderSummary[]> {
    return [...this.orders.values()].reverse().slice(0, limit);
  }

  async update(order: OrderUpdate): Promise<OrderUpdateResult> {
    return this.saveUpdate(order);
  }

  async setConfirmedDate(confirmation: OrderConfirmation): Promise<OrderUpdateResult> {
    return this.saveUpdate(confirmation);
  }

  private saveUpdate(order: OrderUpdate | OrderConfirmation): OrderUpdateResult {
    const stored = this.orders.get(order.id);
    if (!stored) return { status: "not-found" };
    if (stored.version !== order.version) return { status: "conflict" };

    const updated = { ...stored, ...order, version: stored.version + 1 };
    this.orders.set(updated.id, updated);
    return { status: "updated", order: updated };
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
  let updateOrder: UpdateOrderUseCase;
  let setConfirmedDate: SetConfirmedDateUseCase;
  let now: Date;

  beforeEach(() => {
    repository = new InMemoryOrderRepository();
    createOrder = new CreateOrderUseCase(repository);
    getOrder = new GetOrderUseCase(repository);
    updateOrder = new UpdateOrderUseCase(repository);
    now = new Date("2026-12-09T04:59:59.999Z");
    setConfirmedDate = new SetConfirmedDateUseCase(repository, () => now);
  });

  it("crea el pedido con identificador propio y versión 1", async () => {
    const created = await createOrder.execute(buildDraft());

    expect(created.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(created.version).toBe(1);
    expect(created.confirmedDate).toBeNull();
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

  it("normaliza la edición y conserva el identificador y la fecha de creación", async () => {
    const original = await createOrder.execute(buildDraft());
    const draft = buildDraft({ customerName: "  Ana López  ", items: [{ description: " Falda ", quantity: 3 }] });

    await expect(updateOrder.execute(original.id, original.version, draft)).resolves.toMatchObject({
      status: "updated",
      order: {
        id: original.id,
        createdAt: original.createdAt,
        customerName: "Ana López",
        version: 2,
        items: [{ position: 1, description: "Falda", quantity: 3 }],
      },
    });
  });

  it("rechaza versiones inválidas y pedidos inválidos antes de escribir", async () => {
    const update = vi.spyOn(repository, "update");
    for (const version of [undefined, "1", 0, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      await expect(updateOrder.execute("order-id", version, buildDraft())).rejects.toMatchObject({
        name: "OrderValidationError",
        message: "La versión del pedido debe ser un número entero positivo.",
      });
    }
    await expect(updateOrder.execute("order-id", 1, buildDraft({ items: [] }))).rejects.toMatchObject({
      name: "OrderValidationError",
    });
    expect(update).not.toHaveBeenCalled();
  });

  it("distingue un pedido inexistente de una versión desactualizada", async () => {
    const original = await createOrder.execute(buildDraft());

    await expect(updateOrder.execute("missing-id", 1, buildDraft())).resolves.toEqual({ status: "not-found" });
    await expect(updateOrder.execute(original.id, 2, buildDraft())).resolves.toEqual({ status: "conflict" });
    await expect(getOrder.execute(original.id)).resolves.toEqual(original);
  });

  it("acepta hoy en Bogotá y no borra una fecha confirmada al cambiar el día", async () => {
    const original = await createOrder.execute(buildDraft());
    await expect(setConfirmedDate.execute(original.id, 1, "2026-12-08")).resolves.toMatchObject({
      status: "updated",
      order: { confirmedDate: "2026-12-08" },
    });

    now = new Date("2026-12-09T05:00:00.000Z");
    await expect(setConfirmedDate.execute(original.id, 2, "2026-12-08")).rejects.toThrow("hoy o posterior");
    await expect(getOrder.execute(original.id)).resolves.toMatchObject({
      confirmedDate: "2026-12-08",
      version: 2,
    });
  });

  it.each([undefined, "", "2027-02-29", "2026-13-01", "2026-12-09\n", "2026-12-09T00:00:00Z"])(
    "rechaza la fecha inválida %j sin escribir",
    async (date) => {
      const save = vi.spyOn(repository, "setConfirmedDate");
      await expect(setConfirmedDate.execute("order-id", 1, date)).rejects.toThrow("fecha de calendario válida");
      expect(save).not.toHaveBeenCalled();
    },
  );

  it("rechaza una versión no numérica y devuelve no encontrado para un pedido inexistente", async () => {
    await expect(setConfirmedDate.execute("missing-id", "1", null)).rejects.toThrow("La versión");
    await expect(setConfirmedDate.execute("missing-id", 1, null)).resolves.toEqual({ status: "not-found" });
  });

  it("confirma, cambia y retira la fecha sin alterar la solicitada ni las prendas", async () => {
    const original = await createOrder.execute(buildDraft({ requestedDate: "2026-12-15" }));
    const dates = ["2026-12-20", "2026-12-22", null];
    for (const [index, confirmedDate] of dates.entries()) {
      const version = original.version + index;
      await expect(setConfirmedDate.execute(original.id, version, confirmedDate)).resolves.toMatchObject({
        status: "updated",
        order: { ...original, confirmedDate, version: version + 1 },
      });
    }
  });

  it("comparte la versión con la edición general sin sobrescribir el otro flujo", async () => {
    const order = await createOrder.execute(buildDraft());
    const draft = buildDraft({ requestedDate: "2026-12-22", customerName: "Ana López" });
    await setConfirmedDate.execute(order.id, 1, "2026-12-20");

    await expect(updateOrder.execute(order.id, 1, draft)).resolves.toEqual({ status: "conflict" });
    await expect(updateOrder.execute(order.id, 2, draft)).resolves.toMatchObject({
      status: "updated",
      order: { confirmedDate: "2026-12-20", requestedDate: "2026-12-22", version: 3 },
    });
    await expect(setConfirmedDate.execute(order.id, 2, null)).resolves.toEqual({ status: "conflict" });
    await expect(getOrder.execute(order.id)).resolves.toMatchObject({
      confirmedDate: "2026-12-20",
      customerName: "Ana López",
      version: 3,
    });
  });
});
