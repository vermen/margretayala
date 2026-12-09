import { calendarDateInBogota, isCalendarDate } from "../domain/calendar-date.js";
import { OrderValidationError } from "../domain/order-validation-error.js";
import { readOrderVersion } from "../domain/order-version.js";
import type { OrderRepository, OrderUpdateResult } from "../domain/order.js";

export class SetConfirmedDateUseCase {
  constructor(
    private readonly orders: OrderRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(id: string, version: unknown, confirmedDate: unknown): Promise<OrderUpdateResult> {
    const currentVersion = readOrderVersion(version);
    if (confirmedDate !== null) {
      if (!isCalendarDate(confirmedDate)) {
        throw new OrderValidationError(
          "La fecha de entrega confirmada debe ser una fecha de calendario válida con formato AAAA-MM-DD.",
        );
      }
      if (confirmedDate < calendarDateInBogota(this.now())) {
        throw new OrderValidationError("La fecha de entrega confirmada debe ser hoy o posterior en Colombia.");
      }
    }

    return this.orders.setConfirmedDate({ id, version: currentVersion, confirmedDate });
  }
}
