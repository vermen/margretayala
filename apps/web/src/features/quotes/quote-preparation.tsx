import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import type { Customer } from "@/features/customers/types";
import { getOrder, getRecentOrders } from "@/features/orders/api";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";
import { getQuoteRequest } from "@/features/quote-requests/api";
import { callStaffApi } from "@/lib/staff-api";
import { QuoteForm, type QuoteFormProps } from "./quote-form";

export function QuotePreparation({ params }: { params?: Promise<{ requestId?: string; orderId?: string }> }) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Poner precio" description="Guarda el precio para continuar al enlace de la cotización. No se envía nada automáticamente." />
      <Suspense fallback={<OrderLoading>Cargando datos…</OrderLoading>}>
        <PreparationContent params={params} />
      </Suspense>
    </section>
  );
}

async function PreparationContent({ params }: { params?: Promise<QuoteFormProps["origin"]> }) {
  const origin = (await params) ?? {};
  if (origin.orderId) {
    const result = await getOrder(origin.orderId);
    if (result.status === "unauthorized") redirect("/operacion/acceso");
    if (result.status === "not-found") notFound();
    if (result.status !== "ok") return <PreparationError />;
    const order = result.data;
    const profile = order.customerId
      ? await callStaffApi<Customer>(`/customers/${encodeURIComponent(order.customerId)}`)
      : undefined;
    return (
      <QuoteForm origin={origin} defaults={{
        customerName: profile?.status === "ok" ? profile.data.name : order.customerName,
        whatsapp: profile?.status === "ok" ? profile.data.whatsapp : order.customerPhone ?? undefined,
        description: order.items.map(({ description, quantity }) => `${quantity} × ${description}`).join("\n").slice(0, 800),
      }} />
    );
  }

  if (!origin.requestId) {
    const orders = await getRecentOrders();
    if (orders.status === "unauthorized") redirect("/operacion/acceso");
    return <QuoteForm origin={origin} orders={orders.status === "ok" ? orders.data : []} />;
  }
  const request = await getQuoteRequest(origin.requestId);
  if (request.status === "unauthorized") redirect("/operacion/acceso");
  if (request.status === "not-found") notFound();
  if (request.status !== "ok") return <PreparationError />;
  return <QuoteForm origin={origin} defaults={request.data} />;
}

function PreparationError() {
  return <OrderFeedback error title="No se pudo preparar la cotización" description="Recarga la página para volver a consultar los datos." />;
}
