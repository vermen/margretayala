import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getOrder } from "@/features/orders/api";
import { OrderDetail } from "@/features/orders/order-detail";
import { orderCard, primaryButton, secondaryButton } from "@/features/orders/styles";

type OrderPageProps = PageProps<"/operacion/pedidos/[orderId]">;

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <section className="mx-auto grid max-w-2xl gap-5 text-brand-wine">
      <header className="flex flex-wrap gap-3">
        <Link href="/operacion/pedidos" className={secondaryButton}>Volver a pedidos</Link>
        <Link href="/operacion/pedidos/nuevo" className={primaryButton}>Nuevo pedido</Link>
      </header>
      <h1 className="font-display text-3xl">Detalle del pedido</h1>
      <Suspense fallback={<p role="status">Cargando pedido…</p>}>
        <OrderContent params={params} />
      </Suspense>
    </section>
  );
}

async function OrderContent({ params }: Pick<OrderPageProps, "params">) {
  const { orderId } = await params;
  const result = await getOrder(orderId);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") {
    return <p role="alert" className={orderCard}>No se pudo consultar el pedido. Recarga la página para intentarlo de nuevo.</p>;
  }
  return (
    <>
      <Link
        href={`/operacion/pedidos/${encodeURIComponent(result.data.id)}/editar`}
        className={`${primaryButton} justify-self-start`}
      >
        Editar pedido
      </Link>
      <OrderDetail order={result.data} />
    </>
  );
}
