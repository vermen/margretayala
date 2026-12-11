import Image from "next/image";
import type { ReactNode } from "react";
import { CustomerPaymentPanel } from "@/features/advance-reports/customer-payment-panel";
import { BrandMark } from "@/features/brand/brand-mark";
import { ADVANCE_METHODS } from "@/features/orders/advance-types";
import { formatAdvanceAmount } from "@/features/orders/advance-format";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { quoteAcceptedMessage } from "@/features/quotes/types";
import { CustomerProfileForm } from "./customer-profile-form";
import type { CustomerAdvanceReports, CustomerProfile } from "./customer-reports";
import styles from "./customer-orders.module.css";

export type CustomerOrder = {
  id: string;
  garments: readonly string[];
  confirmedDate: string | null;
  acceptedDescription: string | null;
  acceptedPriceCop: number | null;
  confirmedAdvancesCop: readonly number[];
  advanceReportingOpen: boolean;
};

export type CustomerOrdersView = {
  firstName: string;
  orders: readonly CustomerOrder[];
  previousOrders: readonly CustomerOrder[];
};

export type CustomerReportsByOrder = Record<string, CustomerAdvanceReports | null>;

export type NequiPayment = { holder: string; paymentKey: string; qrUrl: string | null };

type Props = CustomerOrdersView & {
  accountAction?: ReactNode;
  profile: CustomerProfile | null;
  reports: CustomerReportsByOrder;
  nequi: NequiPayment | null;
  today: string;
};

const STATUS = {
  pending: { label: "Pendiente de verificar", className: styles.statusPending },
  confirmed: { label: "Confirmado", className: styles.statusConfirmed },
  rejected: { label: "Rechazado", className: styles.statusRejected },
};

export function CustomerOrders({
  firstName, orders, previousOrders, accountAction, profile, reports, nequi, today,
}: Props) {
  return (
    <main className={styles.page}>
      <header className={styles.masthead}>
        <div className={styles.mastheadInner}>
          <span aria-hidden className={styles.mastheadSpacer} />
          <BrandMark variant="logotipo" className={styles.wordmark} />
          <BrandMark variant="monograma" className={styles.monogram} />
          <div className={styles.accountAction}>{accountAction}</div>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="welcome-title">
        <Image
          src="/brand/atelier-storefront.jpg"
          alt=""
          width={1400}
          height={788}
          unoptimized
          preload
          className={styles.heroImage}
        />
        <span aria-hidden className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Tu atelier en línea</p>
          <h1 id="welcome-title" className={styles.heroTitle}>Hola, {firstName}.</h1>
          <p className={styles.heroCopy}>
            Tus prendas, tus abonos y tu fecha de entrega. Aquí también envías tus comprobantes, sin volver al enlace.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <OrderGroup id="orders" title="Mis pedidos" orders={orders} reports={reports} nequi={nequi} today={today} />
        {previousOrders.length > 0 && (
          <OrderGroup id="previous-orders" title="Pedidos anteriores" orders={previousOrders} reports={reports} nequi={nequi} today={today} />
        )}

        {profile && (
          <details className={styles.profile}>
            <summary className={`${styles.profileIntro} cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-wine`}>
              <span className={styles.eyebrowDark}>Tu ficha</span>
              <span className={styles.profileTitle}>Mis datos</span>
            </summary>
            <p className={styles.muted}>
              Actualiza tu nombre y tu WhatsApp. Para corregir tus medidas verificadas, escríbenos.
            </p>
            <CustomerProfileForm profile={profile} />
          </details>
        )}

        <p className={styles.footnote}>
          ¿Dudas con tu pedido? Escríbenos por WhatsApp y te ayuda el equipo.
        </p>
      </div>
    </main>
  );
}

function OrderGroup({ id, title, orders, reports, nequi, today }: {
  id: string;
  title: string;
  orders: readonly CustomerOrder[];
  reports: CustomerReportsByOrder;
  nequi: NequiPayment | null;
  today: string;
}) {
  return (
    <section className={styles.group} aria-labelledby={id}>
      <div className={styles.groupHeading}>
        <h2 id={id}>{title}</h2>
        <span aria-hidden className={styles.groupRule} />
      </div>
      {orders.length === 0 ? (
        <p className={styles.muted}>No hay pedidos para mostrar.</p>
      ) : (
        <ul className={styles.orders}>
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} report={reports[order.id] ?? null} nequi={nequi} today={today} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderCard({ order, report, nequi, today }: {
  order: CustomerOrder;
  report: CustomerAdvanceReports | null;
  nequi: NequiPayment | null;
  today: string;
}) {
  const paid = order.confirmedAdvancesCop.reduce((total, amount) => total + amount, 0);
  const price = order.acceptedPriceCop;
  const balance = price !== null ? Math.max(price - paid, 0) : null;
  const progress = price ? Math.min(Math.round((paid / price) * 100), 100) : null;
  const description = order.acceptedDescription?.trim();
  const showDescription = !!description && description !== order.garments.join(" · ");
  const reportingOpen = report?.advanceReportingOpen ?? order.advanceReportingOpen;

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <div className={styles.cardIdentity}>
          <span className={styles.cardKicker}>Pedido {order.id.slice(0, 8).toUpperCase()}</span>
          <h3 className={styles.cardTitle}>{order.garments.join(" · ") || "Tu pedido"}</h3>
          <p className={styles.cardDate}>
            {order.confirmedDate
              ? <>Entrega acordada · <time dateTime={order.confirmedDate}>{formatCalendarDate(order.confirmedDate)}</time></>
              : "Fecha por acordar"}
          </p>
        </div>
        <div className={styles.cardFigures}>
          {price !== null && <strong>{formatAdvanceAmount(price)}</strong>}
          <span>{paid > 0 ? `Abonado ${formatAdvanceAmount(paid)}` : "Sin abonos confirmados"}</span>
          {balance !== null && (
            <span className={styles.balance}>{balance > 0 ? `Saldo ${formatAdvanceAmount(balance)}` : "Pagado por completo"}</span>
          )}
        </div>
      </header>

      <div className={styles.cardBody}>
        {price !== null && (
          <div className={styles.quote}>
            <strong>Cotización aceptada</strong>
            {showDescription && <p>{description}</p>}
            <p>{order.confirmedDate ? "Aceptación registrada. La fecha de entrega ya está acordada." : quoteAcceptedMessage}</p>
          </div>
        )}

        {price !== null && (
          <div className={styles.money}>
            <div className={styles.moneyLine}>
              <span>Abonos confirmados</span>
              <strong>{formatAdvanceAmount(paid)} de {formatAdvanceAmount(price)}</strong>
            </div>
            <div className={styles.bar} aria-hidden>
              <span className={styles.barFill} style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        {order.confirmedAdvancesCop.length > 0 && (
          <details>
            <summary className="cursor-pointer text-sm font-semibold">Ver abonos confirmados</summary>
            <ul className="mt-2 list-disc ps-5 text-sm">
              {order.confirmedAdvancesCop.map((amount, index) => <li key={index}>{formatAdvanceAmount(amount)}</li>)}
            </ul>
          </details>
        )}

        <ol className={styles.steps}>
          <li>
            <strong>Revisa tu cotización</strong>
            <span>Prenda, precio y fecha acordada quedaron registrados en tu pedido.</span>
          </li>
          <li>
            <strong>Paga por el medio acordado</strong>
            <span>Si usas Nequi, verifica el titular antes de enviar el dinero.</span>
          </li>
          <li>
            <strong>Adjunta el comprobante</strong>
            <span>Una foto o un PDF del pago es suficiente.</span>
          </li>
          <li>
            <strong>El equipo confirma tu abono</strong>
            <span>Cuando lo verifique, verás el abono sumado a tu pedido.</span>
          </li>
        </ol>

        <CustomerPaymentPanel
          uploadUrl={`/mis-pedidos/orders/${encodeURIComponent(order.id)}/advance-reports`}
          draftKey={`advance-report:portal:${order.id.slice(0, 36)}`}
          today={today}
          advanceReportingOpen={reportingOpen}
          nequi={nequi}
          label={reportingOpen ? "Enviar comprobante de abono" : "Recepción de comprobantes cerrada"}
        />

        <ReportsList report={report} />
      </div>
    </article>
  );
}

function ReportsList({ report }: { report: CustomerAdvanceReports | null }) {
  if (!report) {
    return <p className={styles.muted}>No pudimos cargar tus comprobantes ahora. Recarga la página para verlos.</p>;
  }
  if (report.reports.length === 0) {
    return <p className={styles.muted}>Aún no has enviado comprobantes para este pedido.</p>;
  }

  return (
    <section className={styles.reports} aria-label="Comprobantes enviados">
      <h4 className={styles.reportsTitle}>Comprobantes enviados</h4>
      <ul>
        {report.reports.map((item) => {
          const status = STATUS[item.status];
          return (
            <li key={item.id} className={styles.report}>
              <span className={styles.reportAmount}>{formatAdvanceAmount(item.amountCop)}</span>
              <span className={styles.reportMeta}>
                <time dateTime={item.paidDate}>{formatCalendarDate(item.paidDate)}</time> · {ADVANCE_METHODS[item.method]}
              </span>
              <span className={`${styles.status} ${status.className}`}>{status.label}</span>
              {item.rejectionReason && <span className={styles.reportReason}>Motivo: {item.rejectionReason}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
