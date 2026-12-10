"use client";

import { useActionState, useState } from "react";
import { secondaryButton } from "@/features/orders/styles";
import { ReportAdvanceForm } from "./report-advance-form";
import { setReportReceptionAction } from "./staff-report-actions";
import { StaffReportNotice } from "./staff-report-notice";
import { staffReportPath } from "./staff-report-paths";
import type { StaffReportFeedback } from "./staff-report-types";

export function ReportControls({ orderId, open, today }: { orderId: string; open: boolean; today: string }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [feedback, submit, pending] = useActionState<StaffReportFeedback | null>(
    () => setReportReceptionAction(orderId, !open), null,
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondaryButton} aria-expanded={uploadOpen}
            aria-controls="report-upload" onClick={() => setUploadOpen(!uploadOpen)}>
            {uploadOpen ? "Ocultar formulario" : "Adjuntar comprobante"}
          </button>
          <form action={submit}>
            <button type="submit" disabled={pending} className={`${secondaryButton} border-transparent underline underline-offset-4`}>
              {pending ? "Guardando…" : open ? "Cerrar recepción" : "Reabrir recepción"}
            </button>
          </form>
        </div>
        <p className="text-sm">Enlace del cliente: <strong>{open ? "abierto" : "cerrado"}</strong></p>
      </div>
      <StaffReportNotice feedback={feedback} />
      <div id="report-upload" hidden={!uploadOpen}>
        <ReportAdvanceForm audience="staff" uploadUrl={staffReportPath(orderId)} today={today} />
      </div>
    </>
  );
}
