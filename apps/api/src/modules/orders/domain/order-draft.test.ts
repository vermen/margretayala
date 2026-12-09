import { describe, expect, it } from "vitest";
import { type OrderDraft, validateOrderDraft } from "./order-draft.js";
import { OrderValidationError } from "./order-validation-error.js";

function buildDraft(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return {
    customerName: "Ana Pérez",
    customerPhone: "70000000",
    customerEmail: null,
    source: "whatsapp",
    requestedDate: null,
    items: [{ description: "Vestido de gala", quantity: 2 }],
    ...overrides,
  };
}

describe("validación del pedido", () => {
  it("acepta un pedido completo y normaliza los textos", () => {
    const result = validateOrderDraft(
      buildDraft({
        customerName: "  Ana Pérez ",
        customerEmail: " ana@example.com ",
        requestedDate: "2026-12-20",
        items: [
          { description: " Vestido de gala ", quantity: 2 },
          { description: "Blusa", quantity: 1 },
        ],
      }),
    );

    expect(result.customerName).toBe("Ana Pérez");
    expect(result.customerEmail).toBe("ana@example.com");
    expect(result.requestedDate).toBe("2026-12-20");
    expect(result.items).toEqual([
      { position: 1, description: "Vestido de gala", quantity: 2 },
      { position: 2, description: "Blusa", quantity: 1 },
    ]);
  });

  it("convierte contactos vacíos en nulos y exige al menos uno", () => {
    const result = validateOrderDraft(
      buildDraft({ customerPhone: "   ", customerEmail: "ana@example.com" }),
    );

    expect(result.customerPhone).toBeNull();
    expect(result.customerEmail).toBe("ana@example.com");
  });

  it("rechaza un nombre vacío o solo con espacios", () => {
    expect(() => validateOrderDraft(buildDraft({ customerName: "   " }))).toThrow(
      OrderValidationError,
    );
  });

  it("rechaza un pedido sin teléfono ni correo", () => {
    expect(() =>
      validateOrderDraft(buildDraft({ customerPhone: null, customerEmail: "" })),
    ).toThrow(OrderValidationError);
  });

  it("rechaza un canal desconocido", () => {
    expect(() => validateOrderDraft(buildDraft({ source: "email" }))).toThrow(
      OrderValidationError,
    );
  });

  it("rechaza un pedido sin líneas", () => {
    expect(() => validateOrderDraft(buildDraft({ items: [] }))).toThrow(
      OrderValidationError,
    );
    expect(() => validateOrderDraft(buildDraft({ items: undefined }))).toThrow(
      OrderValidationError,
    );
  });

  it("rechaza una descripción vacía o solo con espacios", () => {
    expect(() =>
      validateOrderDraft(buildDraft({ items: [{ description: "  ", quantity: 1 }] })),
    ).toThrow(OrderValidationError);
  });

  it("rechaza cantidades no enteras o no positivas", () => {
    for (const quantity of [0, -1, 1.5, "2", null]) {
      expect(() =>
        validateOrderDraft(buildDraft({ items: [{ description: "Blusa", quantity }] })),
      ).toThrow(OrderValidationError);
    }
  });

  it("rechaza fechas de calendario inválidas", () => {
    for (const requestedDate of ["2026-02-30", "2026-13-01", "2026-1-1", "20/12/2026", "0000-01-01"]) {
      expect(() => validateOrderDraft(buildDraft({ requestedDate }))).toThrow(
        OrderValidationError,
      );
    }
  });

  it("acepta fechas pasadas y años bisiestos", () => {
    expect(
      validateOrderDraft(buildDraft({ requestedDate: "0096-02-29" })).requestedDate,
    ).toBe("0096-02-29");
    expect(
      validateOrderDraft(buildDraft({ requestedDate: "2024-02-29" })).requestedDate,
    ).toBe("2024-02-29");
    expect(
      validateOrderDraft(buildDraft({ requestedDate: "2020-01-15" })).requestedDate,
    ).toBe("2020-01-15");
  });
});
