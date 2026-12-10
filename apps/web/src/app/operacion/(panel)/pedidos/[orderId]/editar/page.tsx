import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { updateOrderAction } from "@/features/orders/actions";
import { getOrder } from "@/features/orders/api";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderForm } from "@/features/orders/order-form";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { registeredOrdersPath } from "@/features/orders/order-paths";
import { orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";

type EditOrderPageProps = PageProps<"/operacion/pedidos/[orderId]/editar">;

export default function EditOrderPage({ params }: EditOrderPageProps) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Editar pedido" description="Corrige los datos del cliente o las prendas solicitadas." backHref={registeredOrdersPath} />
      <Suspense fallback={<OrderLoading>Cargando pedido…</OrderLoading>}>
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
    return (
      <OrderFeedback error title="No se pudo cargar el pedido" description="Recarga la página para intentarlo de nuevo." />
    );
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
