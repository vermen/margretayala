import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderAdvanceReports } from "@/features/advance-reports/order-advance-reports";
import { getOrder, getOrderAdvances } from "@/features/orders/api";
import { OrderAdvances } from "@/features/orders/order-advances";
import { OrderConfirmation } from "@/features/orders/order-confirmation";
import { OrderDetail } from "@/features/orders/order-detail";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, primaryButton, secondaryButton } from "@/features/orders/styles";

type OrderPageProps = PageProps<"/operacion/pedidos/[orderId]">;

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Detalle del pedido" description="Consulta el pedido, confirma la entrega y registra anticipos.">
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
  const advanceHistory = getOrderAdvances(result.data.id);
  return (
    <>
      <Link
        href={`/operacion/pedidos/${encodeURIComponent(result.data.id)}/editar`}
        className={`${primaryButton} justify-self-start`}
      >
        Editar pedido
      </Link>
      <OrderDetail order={result.data} />
      <div className="flex flex-wrap gap-2">
        <Link href={`/operacion/pedidos/${encodeURIComponent(result.data.id)}/cotizar`} className={secondaryButton}>Preparar cotización</Link>
        {result.data.customerId && <Link href={`/operacion/clientes/${encodeURIComponent(result.data.customerId)}`} className={secondaryButton}>Ver ficha del cliente</Link>}
        <a href="#comprobantes" className={secondaryButton}>Ver comprobantes de abono</a>
      </div>
      <OrderConfirmation
        key={result.data.id}
        orderId={result.data.id}
        delivery={{
          requestedDate: result.data.requestedDate,
          confirmedDate: result.data.confirmedDate,
          version: result.data.version,
        }}
      />
      <Suspense fallback={<OrderLoading>Cargando anticipos…</OrderLoading>}>
        <OrderAdvances orderId={result.data.id} history={advanceHistory} />
      </Suspense>
      <Suspense fallback={<OrderLoading>Cargando comprobantes…</OrderLoading>}>
        <OrderAdvanceReports orderId={result.data.id} history={advanceHistory} />
      </Suspense>
    </>
  );
}
