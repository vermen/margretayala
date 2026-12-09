import { describe, expect, it, vi } from "vitest";
import type { NewOrderAdvance, OrderAdvance } from "../domain/order-advance.js";
import { ListOrderAdvancesUseCase } from "./list-order-advances.use-case.js";
import { type OrderAdvanceDraft, RecordOrderAdvanceUseCase } from "./record-order-advance.use-case.js";

const TODAY = "2026-12-08";
const ORDER_ID = "order-id";
const NOW = new Date("2026-12-09T04:59:59.999Z");
const DRAFT = { amountCop: 50_000, paidDate: TODAY, method: "cash" };

function createRepository() {
  return {
    create: vi.fn<(advance: NewOrderAdvance) => Promise<OrderAdvance | null>>(),
    listByOrderId: vi.fn<(orderId: string) => Promise<OrderAdvance[] | null>>(),
  };
}

function buildRecord(advance: NewOrderAdvance): OrderAdvance {
  return {
    ...advance,
    createdAt: NOW,
    voidedAt: null,
    voidedByStaffId: null,
    voidReason: null,
  };
}

describe("registro de anticipos", () => {
  it.each(["cash", "bank_transfer", "digital_wallet", "other"])(
    "registra el medio %s con un identificador propio",
    async (method) => {
      const repository = createRepository();
      repository.create.mockImplementation(async (advance) => buildRecord(advance));
      const useCase = new RecordOrderAdvanceUseCase(repository, () => NOW);

      const saved = await useCase.execute(ORDER_ID, { ...DRAFT, method });

      expect(saved).toMatchObject({
        id: expect.stringMatching(/^[\da-f-]{36}$/),
        orderId: ORDER_ID,
        ...DRAFT,
        method,
      });
    },
  );

  const invalidDrafts: Array<[string, Partial<OrderAdvanceDraft>, string]> = [
    ["cero", { amountCop: 0 }, "entero positivo"],
    ["negativo", { amountCop: -1 }, "entero positivo"],
    ["decimal", { amountCop: 5.5 }, "entero positivo"],
    ["texto", { amountCop: "50000" }, "entero positivo"],
    ["monto fuera de rango", { amountCop: 1_000_000_000_000 }, "no puede superar"],
    ["fecha futura en Bogotá", { paidDate: "2026-12-09" }, "posterior a hoy"],
    ["fecha inexistente", { paidDate: "2026-02-29" }, "fecha de calendario válida"],
    ["medio desconocido", { method: "card" }, "medio de pago no es válido"],
  ];

  it.each(invalidDrafts)("rechaza %s antes de guardar", async (_name, overrides, message) => {
    const repository = createRepository();
    const useCase = new RecordOrderAdvanceUseCase(repository, () => NOW);

    await expect(useCase.execute(ORDER_ID, { ...DRAFT, ...overrides })).rejects.toThrow(message);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("acepta un pago de un día anterior y distingue un pedido inexistente", async () => {
    const repository = createRepository();
    repository.create.mockResolvedValue(null);
    const useCase = new RecordOrderAdvanceUseCase(repository, () => NOW);

    await expect(useCase.execute("missing-id", { ...DRAFT, paidDate: "2026-12-07" })).resolves.toBeNull();
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ paidDate: "2026-12-07" }));
  });
});

describe("historial de anticipos", () => {
  it("suma solo los anticipos activos sin alterar el historial", async () => {
    const repository = createRepository();
    const useCase = new ListOrderAdvancesUseCase(repository);
    const first = buildRecord({ id: "first", orderId: ORDER_ID, amountCop: 100_000, paidDate: TODAY, method: "cash" });
    const second = buildRecord({ id: "second", orderId: ORDER_ID, amountCop: 50_000, paidDate: "2026-12-07", method: "other" });
    repository.listByOrderId.mockResolvedValueOnce([first, second]);
    const voided = { ...second, voidedAt: NOW, voidedByStaffId: "staff-id", voidReason: "Registro duplicado" };
    repository.listByOrderId.mockResolvedValueOnce([first, voided]);

    await expect(useCase.execute(ORDER_ID)).resolves.toEqual({
      advances: [first, second],
      totalReceivedCop: 150_000,
    });
    await expect(useCase.execute(ORDER_ID)).resolves.toEqual({
      advances: [first, voided],
      totalReceivedCop: 100_000,
    });
  });

  it("distingue un historial vacío de un pedido inexistente", async () => {
    const repository = createRepository();
    const useCase = new ListOrderAdvancesUseCase(repository);
    repository.listByOrderId.mockResolvedValueOnce([]).mockResolvedValueOnce(null);

    await expect(useCase.execute(ORDER_ID)).resolves.toEqual({ advances: [], totalReceivedCop: 0 });
    await expect(useCase.execute("missing-id")).resolves.toBeNull();
  });
});
