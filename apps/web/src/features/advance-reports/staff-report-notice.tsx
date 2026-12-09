import Link from "next/link";
import { orderNotice, secondaryButton } from "@/features/orders/styles";
import type { StaffReportFeedback } from "./staff-report-types";

export function StaffReportNotice({ feedback }: { feedback: StaffReportFeedback | null }) {
  if (!feedback) return null;
  return (
    <div className={`${orderNotice} grid gap-2`} role={feedback.error ? "alert" : "status"}>
      <p>{feedback.message}</p>
      {feedback.sessionExpired && (
        <Link href="/operacion/acceso" target="_blank" rel="noopener noreferrer" className={`${secondaryButton} justify-self-start`}>
          Abrir acceso en otra pestaña
        </Link>
      )}
    </div>
  );
}
