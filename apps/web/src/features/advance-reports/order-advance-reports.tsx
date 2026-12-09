import { io } from "next/cache";
import { redirect } from "next/navigation";
import { formatAdvanceAmount, formatAdvanceTimestamp } from "@/features/orders/advance-format";
import { ADVANCE_METHODS, type OrderAdvance } from "@/features/orders/advance-types";
import type { getOrderAdvances } from "@/features/orders/api";
import { formatCalendarDate, todayInBogota } from "@/features/orders/calendar-date";
import { OrderFeedback } from "@/features/orders/order-feedback";
import { orderDetailPath } from "@/features/orders/order-paths";
import { orderCard, orderHeading, secondaryButton } from "@/features/orders/styles";
import { ReportAdvanceForm } from "./report-advance-form";
import { ReportReceptionControl } from "./report-reception-control";
import { ReportResolutionForm } from "./report-resolution-form";
import { staffReportPath } from "./staff-report-paths";
import type { StaffAdvanceReport } from "./staff-report-types";
import { getStaffAdvanceReports } from "./staff-reports-api";

const REPORT_STATUSES = {
  pending: { label: "Pendiente de verificar", style: "bg-brand-cream" },
  confirmed: { label: "Confirmado", style: "bg-brand-wine text-white" },
  rejected: { label: "Rechazado", style: "bg-brand-pink" },
};

export async function OrderAdvanceReports({ orderId, history }: {
  orderId: string;
  history: ReturnType<typeof getOrderAdvances>;
}) {
  const [result, advances] = await Promise.all([getStaffAdvanceReports(orderId), history]);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  const data = result.status === "ok" ? result.data : null;
  const activeAdvances = advances.status === "ok" ? advances.data.advances.filter((advance) => !advance.voidedAt) : null;
  await io();
  const today = todayInBogota();
  const path = staffReportPath(orderId);

  return (
    <section id="comprobantes" className={`${orderCard} grid min-w-0 scroll-mt-4 gap-4`} aria-labelledby="order-advance-reports">
      <h2 id="order-advance-reports" className={orderHeading}>Comprobantes de abono</h2>
      {!data ? (
        <OrderFeedback error title="No se pudieron cargar los comprobantes" description="Vuelve a intentar para consultar el historial.">
          <form action={`${orderDetailPath(orderId)}#comprobantes`}>
            <button type="submit" className={secondaryButton}>Volver a cargar comprobantes</button>
          </form>
        </OrderFeedback>
      ) : (
        <>
          <ReportReceptionControl orderId={orderId} open={data.advanceReportingOpen} />
          <details>
            <summary className={`${secondaryButton} cursor-pointer`}>Adjuntar comprobante</summary>
            <div className="mt-3">
              <ReportAdvanceForm audience="staff" uploadUrl={path} today={today} />
            </div>
          </details>
          <h3 className="font-semibold">Historial de comprobantes</h3>
          {data.reports.length ? (
            <ol aria-label="Historial de comprobantes" className="grid min-w-0 gap-3">
              {data.reports.map((report) => (
                <ReportEntry key={report.id} report={report} orderId={orderId} path={path} activeAdvances={activeAdvances} today={today} />
              ))}
            </ol>
          ) : <p className="text-sm">Aún no hay comprobantes de abono.</p>}
        </>
      )}
    </section>
  );
}

function ReportEntry({ report, orderId, path, activeAdvances, today }: {
  report: StaffAdvanceReport;
  orderId: string;
  path: string;
  activeAdvances: OrderAdvance[] | null;
  today: string;
}) {
  const status = REPORT_STATUSES[report.status];
  const isPdf = report.mediaType === "application/pdf";

  return (
    <li className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/25 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold tabular-nums">Reportado: {formatAdvanceAmount(report.amountCop)}</p>
        <p aria-live="polite" className={`rounded-sm px-2 py-1 text-xs font-semibold ${status.style}`}>{status.label}</p>
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Fecha efectiva reportada</dt>
          <dd><time dateTime={report.paidDate}>{formatCalendarDate(report.paidDate)}</time></dd>
        </div>
        <div>
          <dt className="font-semibold">Medio reportado</dt>
          <dd>{ADVANCE_METHODS[report.method]}</dd>
        </div>
        <div>
          <dt className="font-semibold">Origen del reporte</dt>
          <dd>{report.source === "client_link" ? "Enlace del cliente" : "Equipo"}</dd>
        </div>
        <div>
          <dt className="font-semibold">Recibido</dt>
          <dd><time dateTime={report.createdAt}>{formatAdvanceTimestamp(report.createdAt)}</time></dd>
        </div>
      </dl>
      {report.reviewedAt && (
        <dl className="grid gap-2 rounded-sm bg-brand-cream/55 p-3 text-sm">
          {report.rejectionReason && (
            <div>
              <dt className="font-semibold">Motivo del rechazo</dt>
              <dd className="whitespace-pre-wrap wrap-anywhere">{report.rejectionReason}</dd>
            </div>
          )}
          <div>
            <dt className="font-semibold">Fecha de revisión</dt>
            <dd><time dateTime={report.reviewedAt}>{formatAdvanceTimestamp(report.reviewedAt)}</time></dd>
          </div>
          {report.reviewedByStaffId && (
            <div>
              <dt className="font-semibold">Cuenta que revisó</dt>
              <dd className="wrap-anywhere">{report.reviewedByStaffId}</dd>
            </div>
          )}
        </dl>
      )}
      <div className="flex flex-wrap gap-2">
        <a href={`${path}/${encodeURIComponent(report.id)}`} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          {isPdf ? "Descargar comprobante PDF" : "Abrir comprobante"}
        </a>
        {report.advanceId && (
          <a href={`#anticipo-${encodeURIComponent(report.advanceId)}`} className={secondaryButton}>Ver anticipo vinculado</a>
        )}
      </div>
      {report.status === "pending" && <ReportResolutionForm orderId={orderId} report={report} activeAdvances={activeAdvances} today={today} />}
    </li>
  );
}
