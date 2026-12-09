import type { ReactNode } from "react";
import { orderCard, orderHeading } from "./styles";
import { ORDER_CHANNELS, type Order } from "./types";

export function OrderDetail({ order }: { order: Order }) {
  return (
    <>
      <section className={`${orderCard} grid gap-4`}>
        <h2 className={orderHeading}>Datos del pedido</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailField label="Clienta">{order.customerName}</DetailField>
          <DetailField label="Canal de origen">{ORDER_CHANNELS[order.source]}</DetailField>
          {order.customerPhone && <DetailField label="Teléfono">{order.customerPhone}</DetailField>}
          {order.customerEmail && <DetailField label="Correo">{order.customerEmail}</DetailField>}
          {order.requestedDate ? (
            <DetailField label="Fecha solicitada (no confirmada)">
              <time dateTime={order.requestedDate}>{formatCalendarDate(order.requestedDate)}</time>
            </DetailField>
          ) : (
            <DetailField label="Fecha solicitada">Sin fecha solicitada</DetailField>
          )}
        </dl>
      </section>
      <section className={`${orderCard} grid gap-4`}>
        <h2 className={orderHeading}>Prendas</h2>
        <ol className="list-decimal divide-y divide-brand-wine/15 pl-5 text-sm marker:font-semibold">
          {order.items.map((item) => (
            <li key={item.position} className="py-3 pl-1 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 flex-1 basis-44 font-medium wrap-anywhere">{item.description}</p>
                <p className="rounded-sm bg-brand-cream px-2 py-1 text-xs font-semibold">
                  Cantidad: <span className="tabular-nums">{item.quantity}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 text-sm">
      <dt className="font-semibold">{label}</dt>
      <dd className="mt-1 leading-relaxed wrap-anywhere">{children}</dd>
    </div>
  );
}

function formatCalendarDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
