import Link from "next/link";
import { DeliveryDate } from "./order-delivery-dates";
import { orderDetailPath } from "./order-paths";
import { ORDER_CHANNELS, type OrderSummary } from "./types";

const registeredAt = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});
const row = "grid min-w-0 items-center gap-2 px-4 py-3 hover:bg-brand-pink/25 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]";

function groupByCustomer(orders: OrderSummary[]) {
  const groups = new Map<string, OrderSummary[]>();
  for (const order of orders) {
    const key = order.customerId ? `customer:${order.customerId}` : `order:${order.id}`;
    const group = groups.get(key);
    if (group) group.push(order);
    else groups.set(key, [order]);
  }
  return Array.from(groups.values());
}

export function RecentOrders({ orders }: { orders: OrderSummary[] }) {
  return (
    <ul aria-label="Pedidos recientes por cliente" className="divide-y divide-brand-wine/15 rounded-sm border border-brand-wine/20 bg-white">
      {groupByCustomer(orders).map(([latest, ...previous]) => (
        <li key={latest.id}>
          {previous.length === 0 ? (
            <OrderRow order={latest} showCustomer />
          ) : (
            <details className="border-l-4 border-brand-raspberry/70 bg-brand-pink/20">
              <summary className={`${row} cursor-pointer bg-brand-pink/20`}>
                <span className="font-semibold wrap-anywhere">{latest.customerName}</span>
                <span className="text-sm">{previous.length + 1} pedidos recientes</span>
                <span className="font-semibold underline underline-offset-4">Ver pedidos</span>
              </summary>
              <ul aria-label={`Pedidos de ${latest.customerName}`} className="divide-y divide-brand-wine/10 border-t border-brand-wine/15 sm:pl-4">
                {[latest, ...previous].map((order) => <li key={order.id}><OrderRow order={order} /></li>)}
              </ul>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

function OrderRow({ order, showCustomer }: { order: OrderSummary; showCustomer?: boolean }) {
  return (
    <Link href={orderDetailPath(order.id)} className={row}>
      <span className="grid gap-1">
        {showCustomer && <span className="font-semibold wrap-anywhere">{order.customerName}</span>}
        <span className="text-sm">
          <span className="sr-only">Registrado el </span>
          <time dateTime={order.createdAt}>{registeredAt.format(new Date(order.createdAt))}</time>
          {" · "}{ORDER_CHANNELS[order.source]}
        </span>
      </span>
      <span className="text-sm">Entrega: <DeliveryDate date={order.confirmedDate} fallback="Sin confirmar" /></span>
      <span className="font-semibold underline underline-offset-4">Abrir pedido</span>
    </Link>
  );
}
