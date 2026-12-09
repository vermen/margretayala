import { orderCard, orderHeading, orderNotice } from "@/features/orders/styles";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { callStaffApi } from "@/lib/staff-api";
import { PublishForm, ShareQuote } from "./publication-controls";
import { buildShareLinks, getQuoteWebOrigin, isLoopback } from "./share-link";
import { quotePrice, type Quote, type QuotePublication } from "./types";

export async function QuoteSharing({ quote }: { quote: Quote }) {
  const result = await callStaffApi<{ publication: QuotePublication | null }>(`/quotes/${encodeURIComponent(quote.id)}/publication`);
  if (result.status !== "ok") return <p role="alert" className={orderNotice}>{result.message}</p>;
  const { publication } = result.data;
  if (quote.acceptedAt && publication) {
    return (
      <section className={`${orderCard} grid min-w-0 gap-2`}>
        <h2 className={orderHeading}>Cotización aceptada</h2>
        <p>Versión aceptada: {publication.version}</p>
        <p className="whitespace-pre-wrap wrap-anywhere">{publication.description}</p>
        <p><strong>Precio aceptado:</strong> {quotePrice.format(publication.priceCop)} COP</p>
        <p><strong>Vigencia de la versión:</strong> {formatCalendarDate(publication.validUntil)}</p>
      </section>
    );
  }
  const origin = getQuoteWebOrigin();
  const canPublish = !!origin && publication?.draftVersion !== quote.revision;
  const links = origin && publication?.token ? buildShareLinks(origin, publication.token, publication.whatsapp) : null;
  const status = publication?.expired ? "Vencida"
    : publication?.reportedSentAt ? "Envío registrado por el equipo" : "Pendiente de enviar";

  return (
    <section className={`${orderCard} grid min-w-0 gap-4`}>
      <h2 className={orderHeading}>Publicación y WhatsApp</h2>
      {!origin && <p role="alert" className={orderNotice}>Falta configurar la dirección web para generar el enlace privado.</p>}
      {!publication && <p>No hay una versión publicada.</p>}
      {publication && (
        <>
          <p><strong>Versión publicada {publication.version}:</strong> {status}.</p>
          {links && origin ? (
            <ShareQuote id={quote.id} version={publication.version} {...links} wasSent={!!publication.reportedSentAt} local={isLoopback(origin)} />
          ) : !publication.expired && <p>El enlace no está disponible. Revisa la configuración.</p>}
        </>
      )}
      {canPublish && <PublishForm id={quote.id} revision={quote.revision} replacement={!!publication} />}
    </section>
  );
}
