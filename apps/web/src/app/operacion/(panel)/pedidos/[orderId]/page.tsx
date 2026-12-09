import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getOrder } from "@/features/orders/api";
import { OrderDetail } from "@/features/orders/order-detail";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, primaryButton, secondaryButton } from "@/features/orders/styles";

type OrderPageProps = PageProps<"/operacion/pedidos/[orderId]">;

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Detalle del pedido" description="Consulta los datos de la clienta y las prendas solicitadas.">
        <div className="flex flex-wrap gap-2">
          <Link href="/operacion/pedidos" className={secondaryButton}>Volver a pedidos</Link>
          <Link href="/operacion/pedidos/nuevo" className={secondaryButton}>Nuevo pedido</Link>
        </div>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando pedido…</OrderLoading>}>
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
    return (
      <OrderFeedback error title="No se pudo consultar el pedido" description="Recarga la página para intentarlo de nuevo." />
    );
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
