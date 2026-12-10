import type { ReactNode } from "react";
import { orderCard, orderHeading, orderLabel } from "./styles";
import { ORDER_CHANNELS, type Order } from "./types";

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="grid min-w-0 items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className={`${orderCard} grid min-w-0 gap-4`} aria-labelledby="order-customer-heading">
        <h2 id="order-customer-heading" className={orderHeading}>Cliente y contacto</h2>
        <dl className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="min-w-0 rounded-sm bg-brand-cream/45 p-3 sm:col-span-2">
            <dt className={orderLabel}>Cliente</dt>
            <dd className="mt-1 text-xl font-semibold wrap-anywhere">{order.customerName}</dd>
          </div>
          <DetailField label="Canal de origen">{ORDER_CHANNELS[order.source]}</DetailField>
          {order.customerPhone && <DetailField label="Teléfono">{order.customerPhone}</DetailField>}
          {order.customerEmail && <DetailField label="Correo">{order.customerEmail}</DetailField>}
        </dl>
      </section>
      <section className={`${orderCard} grid min-w-0 gap-4`} aria-labelledby="order-items-heading">
        <h2 id="order-items-heading" className={orderHeading}>Prendas</h2>
        <ol className="grid gap-2">
          {order.items.map((item) => (
            <li key={item.position} className="flex min-w-0 flex-wrap items-start justify-between gap-2 rounded-sm border border-brand-wine/15 p-3">
              <p className="min-w-0 flex-1 basis-40 font-semibold whitespace-pre-wrap wrap-anywhere">{item.description}</p>
              <p className="rounded-sm bg-brand-cream px-2 py-1 text-xs font-semibold">
                Cantidad: <span className="tabular-nums">{item.quantity}</span>
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 text-sm">
      <dt className={orderLabel}>{label}</dt>
      <dd className="mt-1 leading-relaxed wrap-anywhere">{children}</dd>
    </div>
  );
}
