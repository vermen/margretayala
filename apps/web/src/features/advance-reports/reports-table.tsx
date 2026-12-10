"use client";

import { Fragment, useState } from "react";
import { formatAdvanceAmount, formatAdvanceTimestamp } from "@/features/orders/advance-format";
import { ADVANCE_METHODS, type OrderAdvance } from "@/features/orders/advance-types";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { secondaryButton } from "@/features/orders/styles";
import { ReportResolutionForm } from "./report-resolution-form";
import { staffReportPath } from "./staff-report-paths";
import type { StaffAdvanceReport } from "./staff-report-types";

const REPORT_STATUSES = {
  pending: { label: "Pendiente", style: "bg-brand-cream" },
  confirmed: { label: "Confirmado", style: "bg-brand-wine/10" },
  rejected: { label: "Rechazado", style: "bg-brand-pink/50" },
};

const rowAction = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-1.5 font-semibold underline underline-offset-4 hover:bg-brand-pink/30 focus-visible:outline-2 focus-visible:outline-brand-wine sm:px-2";
const amountFormat = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

interface Props {
  orderId: string;
  reports: StaffAdvanceReport[];
  activeAdvances: OrderAdvance[] | null;
  today: string;
}

export function ReportsTable({ orderId, reports, activeAdvances, today }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!reports.length) return <p className="rounded-sm bg-brand-cream/45 px-3 py-2 text-sm">Aún no hay comprobantes de abono.</p>;

  return (
    <table className="w-full table-fixed border-collapse text-xs sm:text-sm">
      <caption className="sr-only">Historial de comprobantes de abono</caption>
      <thead className="border-y border-brand-wine/15 bg-brand-cream/40">
        <tr className="text-left">
          <th scope="col" className="w-[29%] px-1 py-2.5 sm:px-3">Monto</th>
          <th scope="col" className="w-[23%] px-1 py-2.5 sm:px-3">Fecha</th>
          <th scope="col" className="w-[26%] px-1 py-2.5 sm:px-3">Estado</th>
          <th scope="col" className="w-[22%] px-1 py-2.5 text-right sm:px-3">Acción</th>
        </tr>
      </thead>
      <tbody>
        {reports.map((report) => {
          const open = selectedId === report.id;
          const status = REPORT_STATUSES[report.status];
          const detailsId = `report-details-${report.id}`;
          const action = open ? "Cerrar" : report.status === "pending" ? "Revisar" : "Ver";
          return (
            <Fragment key={report.id}>
              <tr className={`border-b border-brand-wine/15 ${open ? "bg-brand-cream/25" : ""}`}>
                <th scope="row" className="wrap-anywhere px-1 py-2 text-left font-semibold tabular-nums sm:px-3">
                  {amountFormat.format(report.amountCop)}
                </th>
                <td className="px-1 py-2 tabular-nums wrap-anywhere sm:px-3">
                  <time dateTime={report.paidDate}>{formatCalendarDate(report.paidDate)}</time>
                </td>
                <td className="px-1 py-2 sm:px-3">
                  <span aria-live="polite" className={`inline-block max-w-full wrap-anywhere rounded-sm px-1 py-1 text-[11px] font-semibold sm:px-1.5 sm:text-xs ${status.style}`}>
                    {status.label}
                  </span>
                </td>
                <td className="px-1 text-right sm:px-3">
                  <button type="button" className={rowAction} aria-expanded={open} aria-controls={open ? detailsId : undefined}
                    onClick={() => setSelectedId(open ? null : report.id)}>
                    {action}<span className="sr-only"> comprobante de {formatAdvanceAmount(report.amountCop)}</span>
                  </button>
                </td>
              </tr>
              {open && (
                <tr id={detailsId} className="border-b border-brand-wine/15 bg-brand-cream/25">
                  <td colSpan={4} className="p-2.5 sm:p-4">
                    <ReportDetails report={report} orderId={orderId} activeAdvances={activeAdvances} today={today} />
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

function ReportDetails({ report, orderId, activeAdvances, today }: Omit<Props, "reports"> & { report: StaffAdvanceReport }) {
  return (
    <div className="grid min-w-0 gap-3 text-sm">
      <p><strong>Medio:</strong> {ADVANCE_METHODS[report.method]}</p>
      <div className="flex flex-wrap gap-2">
        <a href={`${staffReportPath(orderId)}/${encodeURIComponent(report.id)}`}
          target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          {report.mediaType === "application/pdf" ? "Descargar PDF" : "Abrir comprobante"}
        </a>
        {report.advanceId && <a href={`#anticipo-${encodeURIComponent(report.advanceId)}`} className={secondaryButton}>Ver anticipo</a>}
      </div>
      {report.rejectionReason && (
        <p className="whitespace-pre-wrap wrap-anywhere"><strong>Motivo del rechazo:</strong> {report.rejectionReason}</p>
      )}
      {report.status === "pending" && (
        <ReportResolutionForm orderId={orderId} report={report} activeAdvances={activeAdvances} today={today} />
      )}
      <details className="border-t border-brand-wine/15">
        <summary className={`${rowAction} cursor-pointer`}>Datos del reporte</summary>
        <dl className="grid gap-2 pb-2 sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Origen</dt>
            <dd>{report.source === "client_link" ? "Enlace del cliente" : "Equipo"}</dd>
          </div>
          <div>
            <dt className="font-semibold">Recibido</dt>
            <dd><time dateTime={report.createdAt}>{formatAdvanceTimestamp(report.createdAt)}</time></dd>
          </div>
          {report.reviewedAt && (
            <div>
              <dt className="font-semibold">Revisado</dt>
              <dd><time dateTime={report.reviewedAt}>{formatAdvanceTimestamp(report.reviewedAt)}</time></dd>
            </div>
          )}
          {report.reviewedByStaffId && (
            <div>
              <dt className="font-semibold">Cuenta que revisó</dt>
              <dd className="wrap-anywhere">{report.reviewedByStaffId}</dd>
            </div>
          )}
        </dl>
      </details>
    </div>
  );
}
