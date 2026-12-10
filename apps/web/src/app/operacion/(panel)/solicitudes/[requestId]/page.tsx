import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderCard, orderContentWidth, orderPage, primaryButton } from "@/features/orders/styles";
import { orderDetailPath } from "@/features/orders/order-paths";
import { getQuoteRequest } from "@/features/quote-requests/api";
import { RequestDetails } from "@/features/quote-requests/request-details";
import { getStaffQuotes, preferredQuote, quoteDetailPath } from "@/features/quotes/staff-quotes";

type RequestPageProps = PageProps<"/operacion/solicitudes/[requestId]">;

export default function QuoteRequestPage({ params }: RequestPageProps) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Solicitud de la web" description="Revisa qué quiere el cliente y continúa desde aquí." />
      <Suspense fallback={<OrderLoading>Cargando solicitud…</OrderLoading>}>
        <RequestContent params={params} />
      </Suspense>
    </section>
  );
}

async function RequestContent({ params }: Pick<RequestPageProps, "params">) {
  const { requestId } = await params;
  const [result, quotes] = await Promise.all([getQuoteRequest(requestId), getStaffQuotes({ requestId })]);
  if (result.status === "unauthorized" || quotes.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") {
    return <OrderFeedback error title="No se pudo consultar la solicitud" description="Recarga la página para intentarlo de nuevo." />;
  }
  const quote = quotes.status === "ok" ? preferredQuote(quotes.data) : undefined;
  const orderId = quote?.acceptedAt && quote.orderId;
  return (
    <>
      {quotes.status !== "ok"
        ? <OrderFeedback error title="No se pudo verificar la cotización de esta solicitud" description="Recarga antes de continuar. No se abrirá ninguna cotización sin verificar su vínculo." />
        : <section className={`${orderCard} grid gap-2`}>
            <p className="font-semibold">{orderId ? "El cliente ya aceptó la cotización." : quote ? "Esta solicitud ya tiene cotización." : "Siguiente paso: ponerle precio al pedido."}</p>
            <Link href={orderId ? orderDetailPath(orderId) : quote ? quoteDetailPath(quote.id) : `/operacion/solicitudes/${encodeURIComponent(requestId)}/cotizar`}
              className={`${primaryButton} justify-self-start`}>
              {orderId ? "Abrir pedido" : quote ? "Continuar cotización" : "Poner precio"}
            </Link>
          </section>}
      <RequestDetails request={result.data} />
    </>
  );
}
