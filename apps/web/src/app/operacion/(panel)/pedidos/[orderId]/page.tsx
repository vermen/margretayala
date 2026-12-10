import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderAdvanceReports } from "@/features/advance-reports/order-advance-reports";
import { getStaffAdvanceReports } from "@/features/advance-reports/staff-reports-api";
import { StaffAccessPanel } from "@/features/customer-orders/staff-access-panel";
import { formatAdvanceAmount } from "@/features/orders/advance-format";
import { getOrder, getOrderAdvances } from "@/features/orders/api";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { OrderAdvances } from "@/features/orders/order-advances";
import { OrderConfirmation } from "@/features/orders/order-confirmation";
import { OrderDetail } from "@/features/orders/order-detail";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderDetailPath, registeredOrdersPath } from "@/features/orders/order-paths";
import { OrderWorkspace } from "@/features/orders/order-workspace";
import { orderCard, orderHeading, orderLabel, orderPage, primaryButton, secondaryButton } from "@/features/orders/styles";
import { getStaffQuotes, preferredQuote, quoteDetailPath } from "@/features/quotes/staff-quotes";

type OrderPageProps = PageProps<"/operacion/pedidos/[orderId]">;

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <section className={orderPage}>
      <Suspense fallback={<OrderLoading>Cargando pedido…</OrderLoading>}>
        <OrderContent params={params} />
      </Suspense>
    </section>
  );
}

async function OrderContent({ params }: Pick<OrderPageProps, "params">) {
  const { orderId } = await params;
  const [result, quotes] = await Promise.all([getOrder(orderId), getStaffQuotes({ orderId })]);
  if (result.status === "unauthorized" || quotes.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") {
    return (
      <OrderFeedback error title="No se pudo consultar el pedido" description="Recarga la página para intentarlo de nuevo." />
    );
  }
  const order = result.data;
  const basePath = orderDetailPath(order.id);
  const history = getOrderAdvances(order.id);
  const reports = getStaffAdvanceReports(order.id);
  const [advances, payments] = await Promise.all([history, reports]);
  if (advances.status === "unauthorized" || payments.status === "unauthorized") redirect("/operacion/acceso");
  const pending = payments.status === "ok" ? payments.data.reports.filter((report) => report.status === "pending").length : null;
  const quote = quotes.status === "ok" ? preferredQuote(quotes.data) : undefined;
  const quoteHref = quote ? quoteDetailPath(quote.id) : `${basePath}/cotizar`;
  const next = pending
    ? { href: "#comprobantes", label: pending === 1 ? "Revisar 1 comprobante" : `Revisar ${pending} comprobantes` }
    : quote && !quote.acceptedAt
      ? { href: quoteHref, label: "Continuar cotización" }
      : !order.confirmedDate ? { href: "#fecha-de-entrega", label: "Confirmar fecha de entrega" } : null;
  const quoteStatus = quotes.status !== "ok" ? "Cotización: no se pudo consultar"
    : quote?.acceptedAt ? "Cotización aceptada"
      : quote?.publishedVersion ? "Cotización publicada" : quote ? "Cotización en borrador" : "Pedido sin cotización";

  return (
    <>
      <OrderPageHeading title={`Pedido de ${order.customerName}`} description={quoteStatus} backHref={registeredOrdersPath} />
      <section aria-label="Resumen del pedido" className={`${orderCard} grid gap-4 border-l-4 border-l-brand-wine`}>
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="font-semibold">Fecha de entrega</dt><dd>{order.confirmedDate ? formatCalendarDate(order.confirmedDate) : "Sin confirmar"}</dd></div>
          <div><dt className="font-semibold">Dinero recibido</dt><dd>{advances.status === "ok" ? formatAdvanceAmount(advances.data.totalReceivedCop) : "No se pudo consultar"}</dd></div>
          <div><dt className="font-semibold">Comprobantes por revisar</dt><dd>{pending ?? "No se pudieron consultar"}</dd></div>
        </dl>
        {next && <div className="grid gap-2 border-t border-brand-wine/15 pt-3">
          <p className={orderLabel}>Siguiente paso sugerido</p>
          {next.href.startsWith("#")
            ? <a href={next.href} className={`${primaryButton} justify-self-start`}>{next.label}</a>
            : <Link href={next.href} className={`${primaryButton} justify-self-start`}>{next.label}</Link>}
        </div>}
      </section>
      {order.customerId && advances.status === "ok" && advances.data.totalReceivedCop > 0 && (
        <Suspense fallback={null}>
          <StaffAccessPanel customerId={order.customerId} orderId={order.id} />
        </Suspense>
      )}
      <OrderWorkspace panels={{
        comprobantes: (
          <section className={`${orderCard} grid min-w-0 gap-4`} aria-labelledby="payments-heading">
            <h2 id="payments-heading" className={orderHeading}>Pagos</h2>
            <div className="grid min-w-0 items-start gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <OrderAdvanceReports orderId={order.id} history={history} reports={reports} />
              <OrderAdvances orderId={order.id} history={history} />
            </div>
          </section>
        ),
        "fecha-de-entrega": <OrderConfirmation key={order.id} orderId={order.id} delivery={{
          requestedDate: order.requestedDate, confirmedDate: order.confirmedDate, version: order.version,
        }} />,
        "datos-del-pedido": (
          <div className="grid gap-3">
            <OrderDetail order={order} />
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href={`${basePath}/editar`} className={secondaryButton}>Editar pedido</Link>
              {quotes.status === "ok" && <Link href={quoteHref} className={secondaryButton}>{quote ? "Ver cotización" : "Preparar cotización"}</Link>}
              {order.customerId && <Link href={`/operacion/clientes/${encodeURIComponent(order.customerId)}`} className={secondaryButton}>Ver ficha del cliente</Link>}
            </div>
          </div>
        ),
      }} />
    </>
  );
}
