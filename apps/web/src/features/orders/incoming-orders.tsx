import Link from "next/link";
import { redirect } from "next/navigation";
import { getQuoteRequests } from "@/features/quote-requests/api";
import { RequestDate } from "@/features/quote-requests/request-details";
import { getStaffQuotes, quoteDetailPath } from "@/features/quotes/staff-quotes";
import { OrderFeedback } from "./order-feedback";
import { orderCard, secondaryButton } from "./styles";

export async function IncomingOrders() {
  const [requests, quotes] = await Promise.all([getQuoteRequests(), getStaffQuotes()]);
  if (requests.status === "unauthorized" || quotes.status === "unauthorized") redirect("/operacion/acceso");
  if (requests.status !== "ok" || quotes.status !== "ok") {
    return <OrderFeedback error title="No se pudo cargar lo que está por atender" description="Recarga para consultar las solicitudes y cotizaciones." />;
  }

  const linkedRequests = new Set(quotes.data.map((quote) => quote.requestId));
  const newRequests = requests.data.filter((request) => !linkedRequests.has(request.id));
  const representedRequests = new Set(
    quotes.data.filter((quote) => quote.orderId && quote.requestId).map((quote) => quote.requestId),
  );
  const openQuotes = quotes.data.filter((quote) => {
    if (quote.orderId || quote.acceptedAt || representedRequests.has(quote.requestId)) return false;
    if (quote.requestId) representedRequests.add(quote.requestId);
    return true;
  });

  if (!newRequests.length && !openQuotes.length) {
    return <p className={`${orderCard} text-sm`}>No hay solicitudes ni cotizaciones por atender aquí.</p>;
  }

  return (
    <ul className="divide-y divide-brand-wine/15 rounded-sm border border-brand-wine/20 bg-white">
      {newRequests.map((request) => (
        <li key={request.id}>
          <QueueLink href={`/operacion/solicitudes/${encodeURIComponent(request.id)}`}
            status="Nueva solicitud web" title={request.description} action="Abrir solicitud">
            <RequestDate createdAt={request.createdAt} />
          </QueueLink>
        </li>
      ))}
      {openQuotes.map((quote) => (
        <li key={quote.id}>
          <QueueLink href={quoteDetailPath(quote.id)} title={quote.description}
            status={quote.publishedVersion ? "Cotización publicada" : "Cotización en borrador"} action="Continuar cotización">
            {quote.customerName}
          </QueueLink>
        </li>
      ))}
    </ul>
  );
}

function QueueLink({ href, title, status, action, children }: {
  href: string; title: string; status: string; action: string; children: React.ReactNode;
}) {
  return (
    <Link href={href} className="grid min-w-0 items-center gap-3 px-4 py-3 hover:bg-brand-pink/25 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
      <div className="grid min-w-0 gap-1">
        <p className="line-clamp-2 font-semibold wrap-anywhere">{title}</p>
        <p className="text-sm wrap-anywhere">{children}</p>
      </div>
      <span className="w-fit rounded-sm bg-brand-cream px-2 py-1 text-xs font-semibold">{status}</span>
      <span className={`${secondaryButton} justify-self-start sm:justify-self-end`}>{action}</span>
    </Link>
  );
}
