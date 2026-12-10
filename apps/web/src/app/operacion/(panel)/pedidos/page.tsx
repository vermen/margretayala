import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getRecentOrders } from "@/features/orders/api";
import { IncomingOrders } from "@/features/orders/incoming-orders";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { ordersPath } from "@/features/orders/order-paths";
import { RecentOrders } from "@/features/orders/recent-orders";
import { orderHeading, orderPage, primaryButton, secondaryButton } from "@/features/orders/styles";

const orderViews = [
  { id: "por-atender", label: "Por atender" },
  { id: "registrados", label: "Registrados" },
] as const;

type OrdersPageProps = PageProps<"/operacion/pedidos">;

export default function OrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <section className={orderPage}>
      <OrderPageHeading title="Pedidos" description="Atiende lo que llega por la web. Si te escribieron por WhatsApp o te pidieron algo en persona, usa «Nuevo pedido»." showBackLink={false}>
        <Link href="/operacion/pedidos/nuevo" className={primaryButton}>Nuevo pedido</Link>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando vista de pedidos…</OrderLoading>}>
        <OrdersView searchParams={searchParams} />
      </Suspense>
      <details className="border-t border-brand-wine/20 pt-3 text-sm">
        <summary className="w-fit cursor-pointer py-2 font-semibold">Consultas y archivos</summary>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-3">
          <Link className="underline" href="/operacion/solicitudes">Todas las solicitudes</Link>
          <Link className="underline" href="/operacion/cotizaciones">Todas las cotizaciones</Link>
          <Link className="underline" href="/operacion/clientes">Fichas de clientes</Link>
        </div>
      </details>
    </section>
  );
}

async function OrdersView({ searchParams }: Pick<OrdersPageProps, "searchParams">) {
  const query = await searchParams;
  const selected = orderViews.find(({ id }) => id === query.vista) ?? orderViews[0];

  return (
    <div className="grid min-w-0 gap-4">
      <nav aria-label="Vistas de pedidos" className="grid w-full grid-cols-2 gap-2 sm:w-72">
        {orderViews.map(({ id, label }) => (
          <Link key={id} href={{ pathname: ordersPath, query: { ...query, vista: id } }} prefetch={false}
            aria-current={selected.id === id ? "page" : undefined}
            className={selected.id === id ? primaryButton : secondaryButton}>
            {label}
          </Link>
        ))}
      </nav>
      {selected.id === "por-atender" ? (
        <section aria-label="Solicitudes y cotizaciones por atender" className="grid min-w-0 gap-3">
          <Suspense fallback={<OrderLoading>Cargando solicitudes y cotizaciones…</OrderLoading>}>
            <IncomingOrders />
          </Suspense>
        </section>
      ) : (
        <section aria-labelledby="registered-orders" className="grid min-w-0 gap-3">
          <h2 id="registered-orders" className={orderHeading}>Pedidos registrados</h2>
          <p className="text-sm">Pedidos recientes agrupados por cliente cuando tienen una ficha vinculada.</p>
          <Suspense fallback={<OrderLoading>Cargando pedidos…</OrderLoading>}>
            <OrdersContent />
          </Suspense>
        </section>
      )}
    </div>
  );
}

async function OrdersContent() {
  const result = await getRecentOrders();
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status !== "ok") {
    return (
      <OrderFeedback error title="No se pudieron cargar los pedidos" description="Vuelve a intentar para consultar el listado.">
        <form action={ordersPath}>
          <input type="hidden" name="vista" value="registrados" />
          <button type="submit" className={secondaryButton}>Volver a intentar</button>
        </form>
      </OrderFeedback>
    );
  }
  if (result.data.length === 0) {
    return (
      <OrderFeedback
        title="Aún no hay pedidos registrados"
        description="Usa «Nuevo pedido» para registrar los datos del cliente y las prendas solicitadas."
      />
    );
  }
  return <RecentOrders orders={result.data} />;
}
