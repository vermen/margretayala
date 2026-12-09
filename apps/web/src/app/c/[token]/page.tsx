import type { Metadata } from "next";
import { Suspense } from "react";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { orderCard, orderHeading, orderNotice } from "@/features/orders/styles";
import { AcceptanceForm } from "@/features/quotes/acceptance-form";
import { quoteAcceptedMessage, quotePrice, type PublicQuote } from "@/features/quotes/types";
import { callApi } from "@/lib/api";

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
    <article className={`${orderCard} grid min-w-0 gap-3`}>
      <h2 className={orderHeading}>Versión {quote.version}</h2>
      <p className="whitespace-pre-wrap wrap-anywhere">{quote.description}</p>
      <p><strong>Precio final:</strong> {quotePrice.format(quote.priceCop)} COP</p>
      <p><strong>Válida hasta:</strong> {formatCalendarDate(quote.validUntil)}</p>
      {quote.status === "accepted"
        ? <p className={orderNotice} role="status">{quoteAcceptedMessage}</p>
        : <AcceptanceForm token={token} />}
    </article>
  );
}

async function readPublicQuote(token: string): Promise<PublicQuote | { status: "missing" | "unavailable" }> {
  if (token.length !== 80) return { status: "missing" };
  try {
    const response = await callApi(`/public/quotes/${encodeURIComponent(token)}`, { cache: "no-store" });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };
    return (await response.json()) as PublicQuote;
  } catch {
    return { status: "unavailable" };
  }
}
