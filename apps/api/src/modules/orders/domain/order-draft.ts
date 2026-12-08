import { ORDER_SOURCES, type OrderItem, type OrderSource } from "./order.js";

export interface OrderDraft {
  customerName: unknown;
  customerPhone: unknown;
  customerEmail: unknown;
  source: unknown;
  requestedDate: unknown;
  items: unknown;
}

export interface ValidatedOrderDraft {
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  source: OrderSource;
  requestedDate: string | null;
  items: OrderItem[];
}

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderValidationError";
  }
}

const MAX_NAME_LENGTH = 200;
const MAX_PHONE_LENGTH = 50;
const MAX_EMAIL_LENGTH = 320;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_ITEM_QUANTITY = 999_999;
const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function validateOrderDraft(draft: OrderDraft): ValidatedOrderDraft {
  const customerName = readRequiredText(
    draft.customerName,
    "El nombre de la clienta es obligatorio.",
    `El nombre de la clienta no puede superar los ${MAX_NAME_LENGTH} caracteres.`,
    MAX_NAME_LENGTH,
  );
  const customerPhone = readOptionalText(
    draft.customerPhone,
    "El teléfono no es válido.",
    `El teléfono no puede superar los ${MAX_PHONE_LENGTH} caracteres.`,
    MAX_PHONE_LENGTH,
  );
  const customerEmail = readOptionalText(
    draft.customerEmail,
    "El correo no es válido.",
    `El correo no puede superar los ${MAX_EMAIL_LENGTH} caracteres.`,
    MAX_EMAIL_LENGTH,
  );

  if (!customerPhone && !customerEmail) {
    throw new OrderValidationError("Indica un teléfono o un correo de contacto.");
  }

  return {
    customerName,
    customerPhone,
    customerEmail,
    source: readSource(draft.source),
    requestedDate: readRequestedDate(draft.requestedDate),
    items: readItems(draft.items),
  };
}

function readRequiredText(
  value: unknown,
  missingMessage: string,
  tooLongMessage: string,
  maxLength: number,
): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new OrderValidationError(missingMessage);
  }

  const text = value.trim();
  if (text.length > maxLength) {
    throw new OrderValidationError(tooLongMessage);
  }

  return text;
}

function readOptionalText(
  value: unknown,
  invalidMessage: string,
  tooLongMessage: string,
  maxLength: number,
): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== "string") {
    throw new OrderValidationError(invalidMessage);
  }

  const text = value.trim();
  if (text === "") {
    return null;
  }

  if (text.length > maxLength) {
    throw new OrderValidationError(tooLongMessage);
  }

  return text;
}

function readSource(value: unknown): OrderSource {
  if (!isOrderSource(value)) {
    throw new OrderValidationError("El canal del pedido no es válido.");
  }

  return value;
}

function isOrderSource(value: unknown): value is OrderSource {
  return (
    typeof value === "string" && (ORDER_SOURCES as readonly string[]).includes(value)
  );
}

function readRequestedDate(value: unknown): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string" || !isCalendarDate(value)) {
    throw new OrderValidationError(
      "La fecha solicitada debe ser una fecha de calendario válida con formato AAAA-MM-DD.",
    );
  }

  return value;
}

function isCalendarDate(value: string): boolean {
  const match = CALENDAR_DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  return (
    year > 0 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function readItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new OrderValidationError("El pedido debe tener al menos una línea.");
  }

  return value.map((item, index) => readItem(item, index + 1));
}

function readItem(value: unknown, position: number): OrderItem {
  if (typeof value !== "object" || value === null) {
    throw new OrderValidationError(`La línea ${position} no es válida.`);
  }

  const { description, quantity } = value as Record<string, unknown>;

  return {
    position,
    description: readRequiredText(
      description,
      `La descripción de la línea ${position} es obligatoria.`,
      `La descripción de la línea ${position} no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`,
      MAX_DESCRIPTION_LENGTH,
    ),
    quantity: readQuantity(quantity, position),
  };
}

function readQuantity(value: unknown, position: number): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_ITEM_QUANTITY
  ) {
    throw new OrderValidationError(
      `La cantidad de la línea ${position} debe ser un número entero entre 1 y ${MAX_ITEM_QUANTITY}.`,
    );
  }

  return value;
}
