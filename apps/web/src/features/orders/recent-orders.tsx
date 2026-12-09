import Link from "next/link";
import { ORDER_CHANNELS, type OrderSummary } from "./types";

const registeredAt = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

export function RecentOrders({ orders }: { orders: OrderSummary[] }) {
  return (
    <ul aria-label="Pedidos recientes" className="divide-y divide-brand-wine/15 rounded-sm border border-brand-wine/15 bg-white">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/operacion/pedidos/${encodeURIComponent(order.id)}`}
            className="grid gap-1 px-4 py-3 hover:bg-brand-pink/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-wine sm:grid-cols-[minmax(0,1fr)_8rem_14rem] sm:items-center sm:gap-4"
          >
            <span className="font-semibold wrap-anywhere underline underline-offset-2">
              {order.customerName}
            </span>
            <span className="text-sm">{ORDER_CHANNELS[order.source]}</span>
            <time dateTime={order.createdAt} className="text-sm tabular-nums sm:text-right">
              {registeredAt.format(new Date(order.createdAt))}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
