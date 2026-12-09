import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderCard, orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";
import { measurementFields } from "@/features/quote-requests/types";
import { EditQuoteDraft } from "@/features/quotes/publication-controls";
import { QuoteSharing } from "@/features/quotes/quote-sharing";
import { quotePrice, type Quote } from "@/features/quotes/types";
import { callStaffApi } from "@/lib/staff-api";

type Props = PageProps<"/operacion/cotizaciones/[quoteId]">;

export default function QuotePage({ params }: Props) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Detalle de la cotización" description="Revisa el borrador, publica una versión y comparte el enlace privado.">
        <Link href="/operacion/cotizaciones" className={secondaryButton}>Volver a cotizaciones</Link>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando cotización…</OrderLoading>}><QuoteDetails params={params} /></Suspense>
    </section>
  );
}

async function QuoteDetails({ params }: Pick<Props, "params">) {
  const { quoteId } = await params;
  const result = await callStaffApi<Quote>(`/quotes/${encodeURIComponent(quoteId)}`);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") return <OrderFeedback error title="No se pudo consultar la cotización" description={result.message} />;
  const quote = result.data;
  const measures = measurementFields.flatMap(({ name, label }) => {
    const value = quote[name];
    return value === null ? [] : [`${label}: ${quotePrice.format(value)} cm`];
  });
  return (
    <>
      <article className={`${orderCard} grid gap-3`}>
        <Link className="justify-self-start font-semibold underline" href={`/operacion/clientes/${quote.customerId}`}>{quote.customerName} · {quote.whatsapp}</Link>
        {!quote.acceptedAt && (
          <>
            <p className="text-sm font-semibold">Datos del borrador</p>
            <p className="whitespace-pre-wrap wrap-anywhere">{quote.description}</p>
            <p><strong>Precio final:</strong> {quotePrice.format(quote.priceCop)} COP</p>
            <p><strong>Vigencia:</strong> {formatCalendarDate(quote.validUntil)}</p>
          </>
        )}
        <p><strong>{quote.measurementSource === "verified" ? "Copia de medidas verificadas" : "Medidas"}:</strong> {measures.join(" · ") || "No se incluyeron"}</p>
        {quote.requestId && <Link className="justify-self-start underline" href={`/operacion/solicitudes/${quote.requestId}`}>Ver solicitud</Link>}
        {quote.orderId && <Link className="justify-self-start underline" href={`/operacion/pedidos/${quote.orderId}`}>Ver pedido asociado</Link>}
      </article>
      {!quote.acceptedAt && <EditQuoteDraft key={quote.revision} quote={quote} />}
      <QuoteSharing quote={quote} />
    </>
  );
}
