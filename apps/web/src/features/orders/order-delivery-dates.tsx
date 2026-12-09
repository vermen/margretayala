import { formatCalendarDate } from "./calendar-date";
import type { OrderDelivery } from "./types";

export function OrderDeliveryDates({ dates }: { dates: OrderDelivery }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      <div>
        <dt className="font-semibold">Fecha solicitada</dt>
        <dd className="mt-1"><DeliveryDate date={dates.requestedDate} fallback="Sin fecha solicitada" /></dd>
      </div>
      <div>
        <dt className="font-semibold">Fecha de entrega confirmada</dt>
        <dd className="mt-1"><DeliveryDate date={dates.confirmedDate} fallback="Sin confirmar" /></dd>
      </div>
    </dl>
  );
}

export function DeliveryDate({ date, fallback }: { date: string | null; fallback: string }) {
  return date ? <time dateTime={date}>{formatCalendarDate(date)}</time> : fallback;
}
