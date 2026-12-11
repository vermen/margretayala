import { evidenceUploadError, forwardEvidenceUpload } from "@/features/advance-reports/forward-evidence-upload";
import { isSameOriginUpload } from "@/features/advance-reports/same-origin-upload";
import { staffReportApiPath, staffReportHeaders } from "@/features/advance-reports/staff-report-paths";
import { getSessionHeaders } from "@/features/auth/session";

export async function POST(request: Request, { params }: RouteContext<"/operacion/pedidos/[orderId]/comprobantes">) {
  if (!isSameOriginUpload(request)) {
    return evidenceUploadError(403, "Abre el pedido en el panel para adjuntar el comprobante.", staffReportHeaders);
  }
  const headers = await getSessionHeaders();
  if (!headers) {
    return evidenceUploadError(401, "Inicia sesión de nuevo para adjuntar el comprobante.", staffReportHeaders);
  }
  const { orderId } = await params;
  return forwardEvidenceUpload(request, staffReportApiPath(orderId), staffReportHeaders, headers);
}
