"use client";

import { useActionState, useState } from "react";
import { formatAdvanceAmount, formatAdvanceTimestamp } from "@/features/orders/advance-format";
import { ADVANCE_METHODS, type OrderAdvance } from "@/features/orders/advance-types";
import { formatCalendarDate } from "@/features/orders/calendar-date";
import { orderField, primaryButton, secondaryButton } from "@/features/orders/styles";
import { resolveAdvanceReportAction } from "./staff-report-actions";
import { StaffReportNotice } from "./staff-report-notice";
import type { ReportResolution, StaffAdvanceReport, StaffReportFeedback } from "./staff-report-types";

const ACTIONS = {
  record: "Registrar anticipo",
  link: "Vincular anticipo existente",
  reject: "Rechazar reporte",
};
type Action = ReportResolution["action"];

export function ReportResolutionForm({ orderId, report, activeAdvances, today }: {
  orderId: string;
  report: StaffAdvanceReport;
  activeAdvances: OrderAdvance[] | null;
  today: string;
}) {
  const [selected, setSelected] = useState<Action | "">("");
  return (
    <details>
      <summary className={`${secondaryButton} cursor-pointer`}>Resolver reporte</summary>
      <div className="mt-3 grid min-w-0 gap-3">
        <label className="grid min-w-0 gap-1 text-sm font-semibold">
          Acción de revisión
          <select className={`${orderField} font-normal`} value={selected} onChange={(event) => setSelected(event.target.value as Action | "")}>
            <option value="">Selecciona una acción</option>
            {Object.entries(ACTIONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {selected && (
          <ResolutionFields
            key={selected} action={selected} orderId={orderId} report={report}
            activeAdvances={activeAdvances} today={today}
          />
        )}
      </div>
    </details>
  );
}

function ResolutionFields({ action, orderId, report, activeAdvances, today }: {
  action: Action;
  orderId: string;
  report: StaffAdvanceReport;
  activeAdvances: OrderAdvance[] | null;
  today: string;
}) {
  const [feedback, submit, pending] = useActionState<StaffReportFeedback | null, FormData>(
    resolveAdvanceReportAction.bind(null, orderId, report.id), null,
  );
  const [payment, setPayment] = useState({ amountCop: String(report.amountCop), paidDate: report.paidDate, method: report.method });
  const [advanceId, setAdvanceId] = useState("");
  const [reason, setReason] = useState("");

  if (action === "link" && !activeAdvances?.length) {
    return (
      <p className="text-sm" role="status">
        {activeAdvances ? "No hay anticipos activos para vincular." : "No se pudieron consultar los anticipos. Vuelve a cargar el detalle."}
      </p>
    );
  }

  return (
    <form action={submit} className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/20 p-3">
      <input type="hidden" name="action" value={action} />
      <fieldset className="grid min-w-0 gap-3" disabled={pending}>
        {action === "record" && (
          <>
            <p className="text-sm">Registra el anticipo solo si confirmaste que el dinero llegó. Puedes corregir los datos sin modificar el reporte original.</p>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Monto a registrar (COP)
              <input
                className={`${orderField} font-normal`} name="amountCop" inputMode="numeric" pattern="[0-9]{1,12}" required
                value={payment.amountCop} onChange={(event) => setPayment({ ...payment, amountCop: event.target.value })}
              />
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Fecha efectiva a registrar
              <input
                className={`${orderField} font-normal`} name="paidDate" type="date" max={today} required
                value={payment.paidDate} onChange={(event) => setPayment({ ...payment, paidDate: event.target.value })}
              />
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Medio a registrar
              <select
                className={`${orderField} font-normal`} name="method" required value={payment.method}
                onChange={(event) => setPayment({ ...payment, method: event.target.value as OrderAdvance["method"] })}
              >
                {Object.entries(ADVANCE_METHODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </>
        )}
        {action === "link" && (
          <label className="grid min-w-0 gap-1 text-sm font-semibold">
            Anticipo activo del pedido
            <select className={`${orderField} font-normal`} name="advanceId" value={advanceId} required onChange={(event) => setAdvanceId(event.target.value)}>
              <option value="">Selecciona el anticipo</option>
              {activeAdvances?.map((advance) => (
                <option key={advance.id} value={advance.id}>
                  {formatAdvanceAmount(advance.amountCop)} · {formatCalendarDate(advance.paidDate)} · {ADVANCE_METHODS[advance.method]} · Registro: {formatAdvanceTimestamp(advance.createdAt)}
                </option>
              ))}
            </select>
            <span className="font-normal">Vincular no suma otro pago al total recibido.</span>
          </label>
        )}
        {action === "reject" && (
          <label className="grid min-w-0 gap-1 text-sm font-semibold">
            Motivo del rechazo
            <textarea
              className={`${orderField} font-normal`} name="rejectionReason" rows={3} maxLength={500} required
              value={reason} onChange={(event) => setReason(event.target.value)}
            />
            <span className="font-normal">El motivo y el comprobante se conservan en el historial.</span>
          </label>
        )}
        <StaffReportNotice feedback={feedback} />
        <button type="submit" className={`${primaryButton} sm:justify-self-start`}>
          {pending ? "Guardando resolución…" : ACTIONS[action]}
        </button>
      </fieldset>
    </form>
  );
}
