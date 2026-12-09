"use server";

import { revalidatePath } from "next/cache";
import { orderDetailPath } from "@/features/orders/order-paths";
import type { StaffResult } from "@/lib/staff-api";
import type { ReportResolution, StaffReportFeedback } from "./staff-report-types";
import { resolveStaffAdvanceReport, setAdvanceReportingOpen } from "./staff-reports-api";

export async function setReportReceptionAction(orderId: string, open: boolean): Promise<StaffReportFeedback> {
  if (typeof open !== "boolean") return { error: true, message: "No se pudo cambiar la recepción." };
  const result = await setAdvanceReportingOpen(orderId, open);
  return feedback(result, orderId, open ? "Recepción reabierta." : "Recepción cerrada.");
}

export async function resolveAdvanceReportAction(
  orderId: string, reportId: string, _previous: StaffReportFeedback | null, form: FormData,
): Promise<StaffReportFeedback> {
  const draft = readResolution(form);
  if (!draft) return { error: true, message: "Completa los datos del pago, elige un anticipo o indica el motivo del rechazo." };
  const result = await resolveStaffAdvanceReport(orderId, reportId, draft);
  return feedback(result, orderId, {
    record: "Se registró el anticipo.",
    link: "Se vinculó el anticipo existente.",
    reject: "Se rechazó el reporte.",
  }[draft.action]);
}

function readResolution(form: FormData): ReportResolution | null {
  switch (form.get("action")) {
    case "record": {
      const amount = form.get("amountCop");
      const paidDate = form.get("paidDate");
      const method = form.get("method");
      if (typeof amount !== "string" || !/^[0-9]{1,12}$/.test(amount) || Number(amount) < 1) return null;
      if (typeof paidDate !== "string" || typeof method !== "string") return null;
      return { action: "record", amountCop: Number(amount), paidDate, method };
    }
    case "link": {
      const advanceId = form.get("advanceId");
      return typeof advanceId === "string" && advanceId.length ? { action: "link", advanceId } : null;
    }
    case "reject": {
      const rejectionReason = form.get("rejectionReason");
      return typeof rejectionReason === "string" && rejectionReason.trim() ? { action: "reject", rejectionReason } : null;
    }
    default:
      return null;
  }
}

function feedback(result: StaffResult<unknown>, orderId: string, message: string): StaffReportFeedback {
  if (result.status === "ok") {
    revalidatePath(orderDetailPath(orderId));
    return { error: false, message };
  }
  if (result.status === "unauthorized") {
    return { error: true, sessionExpired: true, message: "Tu sesión ya no es válida. Inicia sesión para reintentar." };
  }
  return { error: true, message: result.message };
}
