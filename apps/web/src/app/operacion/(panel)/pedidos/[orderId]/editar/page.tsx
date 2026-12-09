import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { updateOrderAction } from "@/features/orders/actions";
import { getOrder } from "@/features/orders/api";
import { OrderForm } from "@/features/orders/order-form";
import { orderCard, secondaryButton } from "@/features/orders/styles";

type EditOrderPageProps = PageProps<"/operacion/pedidos/[orderId]/editar">;

export default function EditOrderPage({ params }: EditOrderPageProps) {
  return (
    <section className="mx-auto grid max-w-2xl gap-5 text-brand-wine">
      <header className="grid gap-2">
        <h1 className="font-display text-3xl">Editar pedido</h1>
        <p className="text-sm">Corrige los datos de la clienta o las prendas solicitadas.</p>
      </header>
      <Suspense fallback={<p role="status">Cargando pedido…</p>}>
        <EditOrderContent params={params} />
      </Suspense>
    </section>
  );
}

async function EditOrderContent({ params }: Pick<EditOrderPageProps, "params">) {
  const { orderId } = await params;
  const result = await getOrder(orderId);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") {
    return <p role="alert" className={orderCard}>No se pudo cargar el pedido. Recarga la página para intentarlo de nuevo.</p>;
  }

  const order = result.data;
  return (
    <>
      <Link
        href={`/operacion/pedidos/${encodeURIComponent(order.id)}`}
        className={`${secondaryButton} justify-self-start`}
      >
        Volver al detalle
      </Link>
      <OrderForm key={order.id} order={order} saveAction={updateOrderAction.bind(null, order.id)} />
    </>
  );
}
