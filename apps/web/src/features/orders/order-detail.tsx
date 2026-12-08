import type { ReactNode } from "react";
import { orderCard } from "./styles";
import { ORDER_CHANNELS, type Order } from "./types";

export function OrderDetail({ order }: { order: Order }) {
  return (
    <>
      <section className={`${orderCard} grid gap-4`}>
        <h2 className="font-display text-2xl">Datos del pedido</h2>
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
        <h2 className="font-display text-2xl">Prendas</h2>
        <ol className="list-decimal space-y-3 pl-5 text-sm">
          {order.items.map((item) => (
            <li key={item.position} className="border-b border-brand-wine/15 pb-2 wrap-anywhere">
              <p className="font-medium">{item.description}</p>
              <p>Cantidad: <span className="tabular-nums">{item.quantity}</span></p>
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
      <dd className="mt-1 wrap-anywhere">{children}</dd>
    </div>
  );
}

function formatCalendarDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
