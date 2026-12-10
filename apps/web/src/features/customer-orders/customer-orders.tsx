import Image from "next/image";
import type { ReactNode } from "react";
import { BrandMark } from "@/features/brand/brand-mark";
import { formatAdvanceAmount } from "@/features/orders/advance-format";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import styles from "./customer-orders.module.css";

export type CustomerOrder = {
  id: string;
  garments: readonly string[];
  confirmedDate: string | null;
  acceptedPriceCop: number | null;
  confirmedAdvancesCop: readonly number[];
};

export type CustomerOrdersView = {
  firstName: string;
  orders: readonly CustomerOrder[];
  previousOrders: readonly CustomerOrder[];
};

export function CustomerOrders({ firstName, orders, previousOrders, accountAction }: CustomerOrdersView & {
  accountAction?: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <div className={styles.masthead}>
          <div className={styles.identity}>
            <BrandMark variant="monograma" className={styles.monogram} />
            <span className={styles.areaLabel}>Mis pedidos</span>
          </div>
          {accountAction && <div className={styles.accountAction}>{accountAction}</div>}
        </div>
        <header className={styles.welcome}>
          <div className={styles.greeting}>
            <p className={styles.eyebrow}>Tu atelier en línea</p>
            <h1>Hola, {firstName}.<br />Este es tu espacio.</h1>
            <p>Tus prendas, tus abonos y tu fecha de entrega, en un solo lugar.</p>
          </div>
          <figure className={styles.scene}>
            <Image
              src="/brand/atelier-storefront.jpg"
              alt="Vitrina conceptual de Margret Ayala, del manual de marca"
              width={1400}
              height={788}
              unoptimized
              className={styles.storefront}
            />
            <figcaption className={styles.caption}>Vitrina conceptual · Manual de marca</figcaption>
          </figure>
        </header>
        <OrderGroup id="orders" title="Mis pedidos" orders={orders} />
        {previousOrders.length > 0 && (
          <OrderGroup id="previous-orders" title="Pedidos anteriores" orders={previousOrders} />
        )}
      </div>
    </main>
  );
}

function OrderGroup({ id, title, orders }: {
  id: string;
  title: string;
  orders: readonly CustomerOrder[];
}) {
  return (
    <section className={styles.group} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {orders.length === 0 ? (
        <p>No hay pedidos para mostrar.</p>
      ) : (
        <ul className={styles.orders}>
          {orders.map((order) => <li key={order.id}><OrderCard order={order} /></li>)}
        </ul>
      )}
    </section>
  );
}

function OrderCard({ order }: { order: CustomerOrder }) {
  return (
    <details className={styles.card}>
      <summary>
        <span className={styles.garments}>{order.garments.join(" · ")}</span>
        <span className={styles.delivery}>
          {order.confirmedDate ? (
            <>Entrega acordada: <time dateTime={order.confirmedDate}>{formatCalendarDate(order.confirmedDate)}</time></>
          ) : "Fecha por acordar"}
        </span>
      </summary>
      <dl className={styles.orderData}>
        {order.acceptedPriceCop !== null && (
          <div>
            <dt>Precio aceptado</dt>
            <dd>{formatAdvanceAmount(order.acceptedPriceCop)}</dd>
          </div>
        )}
        <div>
          <dt>Abonos confirmados</dt>
          <dd>
            {order.confirmedAdvancesCop.length > 0 ? (
              <ul>
                {order.confirmedAdvancesCop.map((amount, index) => (
                  <li key={index}>{formatAdvanceAmount(amount)}</li>
                ))}
              </ul>
            ) : "Sin abonos confirmados"}
          </dd>
        </div>
      </dl>
    </details>
  );
}
