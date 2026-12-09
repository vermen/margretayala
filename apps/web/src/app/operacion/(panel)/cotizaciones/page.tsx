import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderCard, orderPage, primaryButton } from "@/features/orders/styles";
import { quotePrice, type QuoteSummary } from "@/features/quotes/types";
import { callStaffApi } from "@/lib/staff-api";

export default function QuotesPage() {
  return (
    <section className={orderPage}>
      <OrderPageHeading title="Cotizaciones" description="Consulta borradores, publicaciones y cotizaciones aceptadas.">
        <Link href="/operacion/cotizaciones/nueva" className={primaryButton}>Nueva cotización</Link>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando cotizaciones…</OrderLoading>}><QuotesContent /></Suspense>
    </section>
  );
}

async function QuotesContent() {
  const result = await callStaffApi<QuoteSummary[]>("/quotes");
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status !== "ok") return <OrderFeedback error title="No se pudieron consultar las cotizaciones" description={result.message} />;
  if (result.data.length === 0) return <OrderFeedback title="Todavía no hay cotizaciones" description="Puedes empezar desde aquí, una solicitud o un pedido." />;
  return (
    <ul className="grid gap-3">
      {result.data.map((quote) => (
        <li key={quote.id} className={`${orderCard} grid gap-1`}>
          <p className="text-sm">{quote.acceptedAt ? "Aceptada" : quote.publishedVersion ? `Publicada · v${quote.publishedVersion}` : "Borrador"} · {quote.customerName}</p>
          <Link className="line-clamp-2 wrap-anywhere font-semibold underline" href={`/operacion/cotizaciones/${quote.id}`}>{quote.description}</Link>
          <p>{quotePrice.format(quote.priceCop)} COP · Vigencia: {formatCalendarDate(quote.validUntil)}</p>
        </li>
      ))}
    </ul>
  );
}
