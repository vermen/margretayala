import { evidenceUploadError, forwardEvidenceUpload } from "@/features/advance-reports/forward-evidence-upload";
import { privateQuoteHeaders, publicQuoteApiPath } from "@/features/quotes/public-quote-api";

export async function POST(request: Request, { params }: RouteContext<"/c/[token]/advance-reports">) {
  const { token } = await params;
  if (token.length !== 80) {
    return evidenceUploadError(404, "Este enlace no está habilitado para reportar abonos.", privateQuoteHeaders);
  }
  return forwardEvidenceUpload(request, `${publicQuoteApiPath(token)}/advance-reports`, privateQuoteHeaders);
}
