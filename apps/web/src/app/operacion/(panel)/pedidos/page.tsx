import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getRecentOrders } from "@/features/orders/api";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { RecentOrders } from "@/features/orders/recent-orders";
import { orderPage, primaryButton, secondaryButton } from "@/features/orders/styles";

export default function OrdersPage() {
  return (
    <section className={orderPage}>
      <OrderPageHeading title="Pedidos" description="Del registro más reciente al más antiguo.">
        <Link href="/operacion/pedidos/nuevo" className={primaryButton}>Nuevo pedido</Link>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando pedidos…</OrderLoading>}>
        <OrdersContent />
      </Suspense>
    </section>
  );
}

async function OrdersContent() {
  const result = await getRecentOrders();
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status !== "ok") {
    return (
      <OrderFeedback error title="No se pudieron cargar los pedidos" description="Vuelve a intentar para consultar el listado.">
        <form action="/operacion/pedidos">
          <button type="submit" className={secondaryButton}>Volver a intentar</button>
        </form>
      </OrderFeedback>
    );
  }
  if (result.data.length === 0) {
    return (
      <OrderFeedback
        title="Aún no hay pedidos registrados"
        description="Usa «Nuevo pedido» para registrar los datos de la clienta y las prendas solicitadas."
      />
    );
  }
  return <RecentOrders orders={result.data} />;
}
