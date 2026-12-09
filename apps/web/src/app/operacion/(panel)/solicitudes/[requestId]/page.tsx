import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";
import { getQuoteRequest } from "@/features/quote-requests/api";
import { RequestDetails } from "@/features/quote-requests/request-details";

type RequestPageProps = PageProps<"/operacion/solicitudes/[requestId]">;

export default function QuoteRequestPage({ params }: RequestPageProps) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Detalle de la solicitud" description="Consulta los datos enviados por el cliente.">
        <Link href="/operacion/solicitudes" className={secondaryButton}>Volver a solicitudes</Link>
      </OrderPageHeading>
      <Suspense fallback={<OrderLoading>Cargando solicitud…</OrderLoading>}>
        <RequestContent params={params} />
      </Suspense>
    </section>
  );
}

async function RequestContent({ params }: Pick<RequestPageProps, "params">) {
  const { requestId } = await params;
  const result = await getQuoteRequest(requestId);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") {
    return <OrderFeedback error title="No se pudo consultar la solicitud" description="Recarga la página para intentarlo de nuevo." />;
  }
  return (
    <>
      <Link href={`/operacion/solicitudes/${encodeURIComponent(requestId)}/cotizar`} className={`${secondaryButton} justify-self-start`}>Preparar cotización</Link>
      <RequestDetails request={result.data} />
    </>
  );
}
