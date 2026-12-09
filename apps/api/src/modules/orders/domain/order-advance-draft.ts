import { calendarDateInBogota, isCalendarDate } from "./calendar-date.js";
import { ORDER_ADVANCE_METHODS, type OrderAdvance, type OrderAdvanceMethod } from "./order-advance.js";
import { OrderValidationError } from "./order-validation-error.js";

const MAX_AMOUNT_COP = 999_999_999_999;

export interface OrderAdvanceDraft {
  amountCop: unknown;
  paidDate: unknown;
  method: unknown;
}

export type OrderAdvancePayment = Pick<OrderAdvance, "amountCop" | "paidDate" | "method">;

export function validateOrderAdvanceDraft(draft: OrderAdvanceDraft, now: Date): OrderAdvancePayment {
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
  if (paidDate > calendarDateInBogota(now)) {
    throw new OrderValidationError("La fecha del pago no puede ser posterior a hoy en Colombia.");
  }
  if (!isOrderAdvanceMethod(method)) {
    throw new OrderValidationError("El medio de pago no es válido.");
  }
  return { amountCop, paidDate, method };
}

function isOrderAdvanceMethod(value: unknown): value is OrderAdvanceMethod {
  return ORDER_ADVANCE_METHODS.some((method) => method === value);
}
