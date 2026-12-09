import { evidenceUploadError, forwardEvidenceUpload } from "@/features/advance-reports/forward-evidence-upload";
import { staffReportApiPath, staffReportHeaders } from "@/features/advance-reports/staff-report-paths";
import { getSessionHeaders } from "@/features/auth/session";

export async function POST(request: Request, { params }: RouteContext<"/operacion/pedidos/[orderId]/comprobantes">) {
  if (!isPanelRequest(request)) {
    return evidenceUploadError(403, "Abre el pedido en el panel para adjuntar el comprobante.", staffReportHeaders);
  }
  const headers = await getSessionHeaders();
  if (!headers) {
    return evidenceUploadError(401, "Inicia sesión de nuevo para adjuntar el comprobante.", staffReportHeaders);
  }
  const { orderId } = await params;
  return forwardEvidenceUpload(request, staffReportApiPath(orderId), staffReportHeaders, headers);
}

function isPanelRequest(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    // Next puede normalizar el host de request.url; Host conserva el del navegador.
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
