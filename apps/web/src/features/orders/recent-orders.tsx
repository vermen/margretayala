import Link from "next/link";
import { DeliveryDate } from "./order-delivery-dates";
import { orderLabel } from "./styles";
import { ORDER_CHANNELS, type OrderSummary } from "./types";

const registeredAt = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});
const columns = "sm:grid-cols-[minmax(0,1fr)_6rem_9rem_10rem] sm:items-center sm:gap-4";

export function RecentOrders({ orders }: { orders: OrderSummary[] }) {
  return (
    <div className="rounded-sm border border-brand-wine/20 bg-white">
      <div aria-hidden="true" className={`${columns} ${orderLabel} hidden rounded-t-sm bg-brand-pink/35 px-4 py-3 sm:grid`}>
        <span>Cliente</span>
        <span>Canal</span>
        <span>Entrega confirmada</span>
        <span className="text-right">Registro</span>
      </div>
      <ul aria-label="Pedidos recientes" className="divide-y divide-brand-wine/15">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/operacion/pedidos/${encodeURIComponent(order.id)}`}
              className={`${columns} grid gap-1 px-4 py-4 transition-colors hover:bg-brand-pink/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-wine`}
            >
              <span className="font-semibold wrap-anywhere underline underline-offset-4">
                {order.customerName}
              </span>
              <span className="text-sm"><span className="sr-only">Canal: </span>{ORDER_CHANNELS[order.source]}</span>
              <span className="text-sm tabular-nums">
                <span className="font-semibold sm:sr-only">Entrega confirmada: </span>
                <DeliveryDate date={order.confirmedDate} fallback="Sin confirmar" />
              </span>
              <span className="text-sm tabular-nums sm:text-right">
                <span className="sr-only">Registro: </span>
                <time dateTime={order.createdAt}>{registeredAt.format(new Date(order.createdAt))}</time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
