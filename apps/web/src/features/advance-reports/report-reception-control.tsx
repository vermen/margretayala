"use client";

import { useActionState } from "react";
import { secondaryButton } from "@/features/orders/styles";
import { setReportReceptionAction } from "./staff-report-actions";
import { StaffReportNotice } from "./staff-report-notice";
import type { StaffReportFeedback } from "./staff-report-types";

export function ReportReceptionControl({ orderId, open }: { orderId: string; open: boolean }) {
  const [feedback, submit, pending] = useActionState<StaffReportFeedback | null>(
    () => setReportReceptionAction(orderId, !open), null,
  );

  return (
    <form action={submit} className="grid min-w-0 gap-2 rounded-sm bg-brand-cream/55 p-3">
      <p className="text-sm font-semibold">Recepción desde el enlace: {open ? "abierta" : "cerrada"}</p>
      <p className="text-sm">Cerrar la recepción solo bloquea nuevos reportes desde el enlace del cliente.</p>
      <StaffReportNotice feedback={feedback} />
      <button type="submit" disabled={pending} className={`${secondaryButton} sm:justify-self-start`}>
        {pending ? "Guardando…" : open ? "Cerrar recepción" : "Reabrir recepción"}
      </button>
    </form>
  );
}
