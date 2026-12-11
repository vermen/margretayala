import { evidenceUploadError, forwardEvidenceUpload } from "@/features/advance-reports/forward-evidence-upload";
import { isSameOriginUpload } from "@/features/advance-reports/same-origin-upload";
import { readCustomerSessionToken } from "@/features/customer-orders/customer-session";

const responseHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(
  request: Request,
  { params }: RouteContext<"/mis-pedidos/orders/[orderId]/advance-reports">,
) {
  if (!isSameOriginUpload(request)) {
    return evidenceUploadError(403, "Abre Mis pedidos para enviar el comprobante.", responseHeaders);
  }
  const token = await readCustomerSessionToken();
  if (!token) {
    return evidenceUploadError(401, "Tu sesión terminó. Vuelve a entrar para enviar el comprobante.", responseHeaders);
  }
  const { orderId } = await params;
  return forwardEvidenceUpload(
    request,
    `/customer-access/orders/${encodeURIComponent(orderId)}/advance-reports`,
    responseHeaders,
    { Authorization: `Bearer ${token}` },
  );
}
