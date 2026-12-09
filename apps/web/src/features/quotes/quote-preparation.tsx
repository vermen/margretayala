import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import type { Customer } from "@/features/customers/types";
import { getOrder, getRecentOrders } from "@/features/orders/api";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";
import { getQuoteRequest } from "@/features/quote-requests/api";
import { callStaffApi } from "@/lib/staff-api";
import { QuoteForm, type QuoteFormProps } from "./quote-form";

export function QuotePreparation({ params }: { params?: Promise<{ requestId?: string; orderId?: string }> }) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Preparar cotización" description="Guarda un borrador con el precio final y la vigencia. Todavía no se envía a la clienta.">
        <Link href="/operacion/cotizaciones" className={secondaryButton}>Ver cotizaciones</Link>
      </OrderPageHeading>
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

  const orders = await getRecentOrders();
  if (orders.status === "unauthorized") redirect("/operacion/acceso");
  const recent = orders.status === "ok" ? orders.data : [];
  if (!origin.requestId) return <QuoteForm origin={origin} orders={recent} />;
  const request = await getQuoteRequest(origin.requestId);
  if (request.status === "unauthorized") redirect("/operacion/acceso");
  if (request.status === "not-found") notFound();
  if (request.status !== "ok") return <PreparationError />;
  return <QuoteForm origin={origin} defaults={request.data} orders={recent} />;
}

function PreparationError() {
  return <OrderFeedback error title="No se pudo preparar la cotización" description="Recarga la página para volver a consultar los datos." />;
}
