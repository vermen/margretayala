import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { NequiInstructions } from "@/features/advance-reports/nequi-instructions";
import { hasNequiQr, readNequiSettings } from "@/features/advance-reports/nequi-settings";
import { ReportAdvanceForm } from "@/features/advance-reports/report-advance-form";
import { getSessionAccount } from "@/features/auth/session";
import { formatCalendarDate, todayInBogota } from "@/features/orders/calendar-date";
import { orderCard, orderHeading, orderNotice, primaryButton, secondaryButton } from "@/features/orders/styles";
import { AcceptanceAccountForm } from "@/features/quotes/acceptance-account-form";
import { AcceptanceForm } from "@/features/quotes/acceptance-form";
import { readPublicQuote } from "@/features/quotes/public-quote-api";
import { getQuoteWebOrigin, isLoopback } from "@/features/quotes/share-link";
import { quoteAcceptedMessage, quotePrice } from "@/features/quotes/types";

export const metadata: Metadata = {
  title: "Cotización privada — Margret Ayala",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = PageProps<"/c/[token]">;

export default function PublicQuotePage({ params }: Props) {
  return (
    <main className="workflow-type mx-auto grid w-full max-w-2xl flex-1 content-start gap-5 px-4 py-10 text-brand-wine sm:px-6">
      <p className="font-display text-2xl">Margret Ayala</p>
      <Suspense>
        <QuoteReturnLink />
      </Suspense>
      <h1 className="font-display text-4xl">Tu cotización</h1>
      <Suspense fallback={<p role="status">Cargando cotización…</p>}>
        <PrivateQuote params={params} />
      </Suspense>
    </main>
  );
}

async function QuoteReturnLink() {
  const origin = getQuoteWebOrigin();
  const localTeam = origin && isLoopback(origin) && await getSessionAccount();
  return (
    <Link href={localTeam ? "/operacion/pedidos" : "/"} prefetch={false} className={`${secondaryButton} justify-self-start`}>
      {localTeam ? "Volver a pedidos" : "Volver a la tienda"}
    </Link>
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
        <h2 className={orderHeading}>{quote.status === "accepted" ? "Cotización aceptada" : "Tu prenda y su precio"}</h2>
        <p className="whitespace-pre-wrap wrap-anywhere">{quote.description}</p>
        <p><strong>Precio final:</strong> {quotePrice.format(quote.priceCop)} COP</p>
        {quote.status === "available" && <p><strong>Válida hasta:</strong> {formatCalendarDate(quote.validUntil)}</p>}
        {quote.status === "accepted"
          ? <>
              <p className={orderNotice} role="status">{quoteAcceptedMessage}</p>
              {quote.accountActive
                ? <p>Tu cuenta está lista. <Link href="/mis-pedidos" className="underline underline-offset-4">Entra a Mis pedidos</Link>.</p>
                : <AcceptanceAccountForm token={token} />}
            </>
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
  await io();

  return (
    <details className={`${orderCard} min-w-0`}>
      <summary className={`${primaryButton} cursor-pointer`}>Enviar comprobante de abono</summary>
      <div className="mt-4 grid min-w-0 gap-4">
        <p className="text-sm">Si ya hiciste el pago, adjunta tu comprobante. El equipo lo verificará.</p>
      {settings && <NequiInstructions holder={settings.holder} paymentKey={settings.paymentKey} qrUrl={qrUrl} />}
      <ReportAdvanceForm key={path} uploadUrl={`${path}/advance-reports`} draftKey={`advance-report:${token.slice(0, 36)}`} today={todayInBogota()} />
      </div>
    </details>
  );
}
