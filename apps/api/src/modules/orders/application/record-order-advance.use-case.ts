import { randomUUID } from "node:crypto";
import { calendarDateInBogota, isCalendarDate } from "../domain/calendar-date.js";
import {
  ORDER_ADVANCE_METHODS,
  type OrderAdvance,
  type OrderAdvanceMethod,
  type OrderAdvanceRepository,
} from "../domain/order-advance.js";
import { OrderValidationError } from "../domain/order-validation-error.js";

const MAX_AMOUNT_COP = 999_999_999_999;

export interface OrderAdvanceDraft {
  amountCop: unknown;
  paidDate: unknown;
  method: unknown;
}

export class RecordOrderAdvanceUseCase {
  constructor(
    private readonly advances: OrderAdvanceRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(orderId: string, draft: OrderAdvanceDraft): Promise<OrderAdvance | null> {
    const { amountCop, paidDate, method } = draft;
    if (typeof amountCop !== "number" || !Number.isInteger(amountCop) || amountCop < 1) {
      throw new OrderValidationError("El monto debe ser un número entero positivo en COP.");
    }
    if (amountCop > MAX_AMOUNT_COP) {
      throw new OrderValidationError("El monto no puede superar 999.999.999.999 COP.");
    }
    if (!isCalendarDate(paidDate)) {
      throw new OrderValidationError("La fecha del pago debe ser una fecha de calendario válida con formato AAAA-MM-DD.");
    }
    if (paidDate > calendarDateInBogota(this.now())) {
      throw new OrderValidationError("La fecha del pago no puede ser posterior a hoy en Colombia.");
    }
    if (!isOrderAdvanceMethod(method)) {
      throw new OrderValidationError("El medio de pago no es válido.");
    }

    return this.advances.create({ id: randomUUID(), orderId, amountCop, paidDate, method });
  }
}

function isOrderAdvanceMethod(value: unknown): value is OrderAdvanceMethod {
  return ORDER_ADVANCE_METHODS.some((method) => method === value);
}
