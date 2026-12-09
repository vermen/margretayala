import type { Metadata } from "next";
import { Suspense } from "react";
import { NequiInstructions } from "@/features/advance-reports/nequi-instructions";
import { hasNequiQr, readNequiSettings } from "@/features/advance-reports/nequi-settings";
import { ReportAdvanceForm } from "@/features/advance-reports/report-advance-form";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { orderCard, orderHeading, orderNotice } from "@/features/orders/styles";
import { AcceptanceForm } from "@/features/quotes/acceptance-form";
import { readPublicQuote } from "@/features/quotes/public-quote-api";
import { quoteAcceptedMessage, quotePrice } from "@/features/quotes/types";

export const metadata: Metadata = {
  title: "Cotización privada — Margret Ayala",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = PageProps<"/c/[token]">;

export default function PublicQuotePage({ params }: Props) {
  return (
    <main className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-5 px-4 py-10 text-brand-wine sm:px-6">
      <p className="font-display text-2xl">Margret Ayala</p>
      <h1 className="font-display text-4xl">Tu cotización</h1>
      <Suspense fallback={<p role="status">Cargando cotización…</p>}>
        <PrivateQuote params={params} />
      </Suspense>
    </main>
  );
}

async function PrivateQuote({ params }: Pick<Props, "params">) {
  const { token } = await params;
  const quote = await readPublicQuote(token);
  if (quote.status === "missing") return <p className={orderCard}>No encontramos esta cotización. Revisa el enlace que te enviaron.</p>;
  if (quote.status === "unavailable") {
    return <p className={orderCard}>No pudimos consultar la cotización. Inténtalo de nuevo más tarde.</p>;
  }

  if (quote.status !== "available" && quote.status !== "accepted") {
    return <p className={orderCard}>{quote.status === "expired" ? "Esta cotización está vencida." : "Esta versión fue reemplazada. Usa el enlace más reciente que te enviaron."}</p>;
  }
  return (
    <>
      <article className={`${orderCard} grid min-w-0 gap-3`}>
        <h2 className={orderHeading}>Versión {quote.version}</h2>
        <p className="whitespace-pre-wrap wrap-anywhere">{quote.description}</p>
        <p><strong>Precio final:</strong> {quotePrice.format(quote.priceCop)} COP</p>
        <p><strong>Válida hasta:</strong> {formatCalendarDate(quote.validUntil)}</p>
        {quote.status === "accepted"
          ? <p className={orderNotice} role="status">{quoteAcceptedMessage}</p>
          : <AcceptanceForm token={token} />}
      </article>
      {quote.status === "accepted" && (quote.advanceReportingOpen
        ? <AcceptedQuotePayment token={token} />
        : <p className={orderCard}>La recepción de comprobantes está cerrada para este pedido.</p>)}
    </>
  );
}

async function AcceptedQuotePayment({ token }: { token: string }) {
  const path = `/c/${encodeURIComponent(token)}`;
  const settings = readNequiSettings();
  const qrUrl = settings && await hasNequiQr(settings.qrPath) ? `${path}/nequi-qr` : null;
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());

  return (
    <>
      {settings && <NequiInstructions holder={settings.holder} paymentKey={settings.paymentKey} qrUrl={qrUrl} />}
      <ReportAdvanceForm key={path} uploadUrl={`${path}/advance-reports`} draftKey={`advance-report:${token.slice(0, 36)}`} today={today} />
    </>
  );
}
