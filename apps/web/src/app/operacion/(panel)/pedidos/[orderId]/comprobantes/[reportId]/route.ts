import { staffReportApiPath, staffReportHeaders } from "@/features/advance-reports/staff-report-paths";
import { getSessionHeaders } from "@/features/auth/session";
import { callApi } from "@/lib/api";

const FILES = {
  "image/jpeg": 'inline; filename="comprobante.jpg"',
  "image/png": 'inline; filename="comprobante.png"',
  "application/pdf": 'attachment; filename="comprobante.pdf"',
};

export async function GET(
  _request: Request,
  { params }: RouteContext<"/operacion/pedidos/[orderId]/comprobantes/[reportId]">,
) {
  const headers = await getSessionHeaders();
  if (!headers) return fileError(401, "Inicia sesión para abrir el comprobante.");
  const { orderId, reportId } = await params;

  try {
    const upstream = await callApi(`${staffReportApiPath(orderId)}/${encodeURIComponent(reportId)}/evidence`, {
      headers, cache: "no-store", redirect: "error",
    });
    if (upstream.status === 401) return fileError(401, "Inicia sesión para abrir el comprobante.");
    if (upstream.status === 404) return fileError(404, "No encontramos ese comprobante en este pedido.");

    const type = upstream.headers.get("content-type");
    if (!upstream.ok || !upstream.body || !type || !Object.hasOwn(FILES, type)) {
      return fileError(503, "No se pudo abrir el comprobante. Vuelve al pedido e inténtalo de nuevo.");
    }
    return new Response(upstream.body, {
      headers: { ...staffReportHeaders, "Content-Type": type, "Content-Disposition": FILES[type as keyof typeof FILES] },
    });
  } catch {
    return fileError(503, "No se pudo abrir el comprobante. Vuelve al pedido e inténtalo de nuevo.");
  }
}

function fileError(status: number, message: string) {
  return new Response(message, { status, headers: { ...staffReportHeaders, "Content-Type": "text/plain; charset=utf-8" } });
}
