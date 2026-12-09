import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderCard, orderPage, secondaryButton } from "@/features/orders/styles";
import { getQuoteRequests } from "@/features/quote-requests/api";
import { RequestDate } from "@/features/quote-requests/request-details";
import { preferenceLabels } from "@/features/quote-requests/types";

export default function QuoteRequestsPage() {
  return (
    <section className={orderPage}>
      <OrderPageHeading title="Solicitudes de cotización" description="Revisa las solicitudes recibidas, de la más reciente a la más antigua." />
      <Suspense fallback={<OrderLoading>Cargando solicitudes…</OrderLoading>}>
        <RequestsContent />
      </Suspense>
    </section>
  );
}

async function RequestsContent() {
  const result = await getQuoteRequests();
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status !== "ok") {
    return (
      <OrderFeedback error title="No se pudieron consultar las solicitudes" description="Vuelve a intentar para consultar el listado.">
        <form action="/operacion/solicitudes">
          <button type="submit" className={secondaryButton}>Volver a intentar</button>
        </form>
      </OrderFeedback>
    );
  }
  if (result.data.length === 0) {
    return <OrderFeedback title="Todavía no hay solicitudes" description="Las solicitudes del formulario público aparecerán aquí." />;
  }

  return (
    <ul className="grid gap-3">
      {result.data.map((request) => (
        <li key={request.id} className={`${orderCard} grid min-w-0 gap-2`}>
          <p className="text-sm"><RequestDate createdAt={request.createdAt} /> · {preferenceLabels[request.measurementPreference]}</p>
          <p className="line-clamp-2 wrap-anywhere font-semibold">{request.description}</p>
          <Link href={`/operacion/solicitudes/${encodeURIComponent(request.id)}`} className={`${secondaryButton} justify-self-start`}>
            Ver solicitud <span className="sr-only">del <RequestDate createdAt={request.createdAt} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
