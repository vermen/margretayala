import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getRecentOrders } from "@/features/orders/api";
import { RecentOrders } from "@/features/orders/recent-orders";
import { orderCard, primaryButton, secondaryButton } from "@/features/orders/styles";

export default function OrdersPage() {
  return (
    <section className="grid gap-5 text-brand-wine">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Pedidos</h1>
          <p className="mt-1 text-sm">Pedidos recientes, del más nuevo al más antiguo.</p>
        </div>
        <Link href="/operacion/pedidos/nuevo" className={primaryButton}>Nuevo pedido</Link>
      </header>
      <Suspense fallback={<p role="status" className={orderCard}>Cargando pedidos…</p>}>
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
      <div className={`${orderCard} grid gap-3`}>
        <p role="alert">No se pudieron cargar los pedidos.</p>
        <form action="/operacion/pedidos">
          <button type="submit" className={secondaryButton}>Volver a intentar</button>
        </form>
      </div>
    );
  }
  if (result.data.length === 0) {
    return <p className={orderCard}>Aún no hay pedidos registrados.</p>;
  }
  return <RecentOrders orders={result.data} />;
}
