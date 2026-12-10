import { orderCard, orderHeading, orderNotice, secondaryButton } from "@/features/orders/styles";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { callStaffApi } from "@/lib/staff-api";
import { PublishForm, ShareQuote } from "./publication-controls";
import { buildShareLinks, getQuoteWebOrigin, isLoopback } from "./share-link";
import { quotePrice, type Quote, type QuotePublication } from "./types";

export async function QuoteSharing({ quote }: { quote: Quote }) {
  const result = await callStaffApi<{ publication: QuotePublication | null; linkConfigured?: boolean }>(`/quotes/${encodeURIComponent(quote.id)}/publication`);
  if (result.status !== "ok") return <p role="alert" className={orderNotice}>{result.message}</p>;
  const { publication, linkConfigured } = result.data;
  const origin = getQuoteWebOrigin();
  const local = !!origin && isLoopback(origin);
  const links = origin && publication?.token ? buildShareLinks(origin, publication.token, publication.whatsapp) : null;
  const localPreview = local && links ? (
    <div className="grid gap-2">
      <a href={links.quoteUrl} className={`${secondaryButton} justify-self-start`}>Ver como cliente</a>
      <p className="text-sm">Disponible solo en este equipo.</p>
    </div>
  ) : null;

  if (quote.acceptedAt && publication) {
    return (
      <section className={`${orderCard} grid min-w-0 gap-2`}>
        <h2 className={orderHeading}>Cotización aceptada</h2>
        <p>Versión aceptada: {publication.version}</p>
        <p className="whitespace-pre-wrap wrap-anywhere">{publication.description}</p>
        <p><strong>Precio aceptado:</strong> {quotePrice.format(publication.priceCop)} COP</p>
        <p><strong>Vigencia de la versión:</strong> {formatCalendarDate(publication.validUntil)}</p>
        {localPreview}
      </section>
    );
  }
  const canPublish = !!origin && linkConfigured !== false && publication?.draftVersion !== quote.revision;
  const status = publication?.expired ? "Vencida" : local ? "Disponible en este equipo"
    : publication?.reportedSentAt ? "Envío registrado por el equipo" : "Pendiente de enviar";

  return (
    <section className={`${orderCard} grid min-w-0 gap-4`}>
      <h2 className={orderHeading}>{publication ? "Enlace de cotización" : "Siguiente paso: generar el enlace"}</h2>
      {(!origin || linkConfigured === false) && (
        <p role="alert" className={orderNotice}>
          El precio quedó guardado. Pide a quien administra el sistema que habilite los enlaces de cotización; no necesitas crear otro borrador.
        </p>
      )}
      {!publication && canPublish && <p>{local
        ? "Puedes abrir la cotización en este equipo. El envío al cliente estará disponible cuando la aplicación esté publicada en internet."
        : "Genera el enlace para compartirlo con el cliente. No se envía ningún mensaje automáticamente."}</p>}
      {publication && (
        <>
          <p><strong>Versión publicada {publication.version}:</strong> {status}.</p>
          {links ? local ? localPreview : (
            <ShareQuote id={quote.id} version={publication.version} {...links} wasSent={!!publication.reportedSentAt} />
          ) : origin && linkConfigured !== false && !publication.expired && <p>El enlace no está disponible. Revisa la configuración.</p>}
        </>
      )}
      {canPublish && <PublishForm id={quote.id} revision={quote.revision} replacement={!!publication} />}
    </section>
  );
}
