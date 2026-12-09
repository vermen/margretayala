import { OrderValidationError } from "./order-validation-error.js";

export function readOrderVersion(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new OrderValidationError("La versión del pedido debe ser un número entero positivo.");
  }
  return value;
}
