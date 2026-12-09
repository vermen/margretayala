import { callStaffApi } from "@/lib/staff-api";
import { staffReportApiPath } from "./staff-report-paths";
import type { ReportResolution, StaffAdvanceReports } from "./staff-report-types";

export function getStaffAdvanceReports(orderId: string) {
  return callStaffApi<StaffAdvanceReports>(staffReportApiPath(orderId));
}

export function setAdvanceReportingOpen(orderId: string, advanceReportingOpen: boolean) {
  return callStaffApi<{ advanceReportingOpen: boolean }>(`${staffReportApiPath(orderId)}/reception`, {
    method: "PATCH", body: JSON.stringify({ advanceReportingOpen }),
  });
}

export function resolveStaffAdvanceReport(orderId: string, reportId: string, draft: ReportResolution) {
  return callStaffApi<{ status: "rejected" | "confirmed" }>(
    `${staffReportApiPath(orderId)}/${encodeURIComponent(reportId)}/resolve`,
    { method: "POST", body: JSON.stringify(draft) },
  );
}
