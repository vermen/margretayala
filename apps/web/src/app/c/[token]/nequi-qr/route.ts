import { readNequiQr, readNequiSettings } from "@/features/advance-reports/nequi-settings";
import { privateQuoteHeaders, readPublicQuote } from "@/features/quotes/public-quote-api";

export async function GET(_request: Request, { params }: RouteContext<"/c/[token]/nequi-qr">) {
  const missing = () => new Response(null, { status: 404, headers: privateQuoteHeaders });
  const settings = readNequiSettings();
  if (!settings?.qrPath) return missing();
  const quote = await readPublicQuote((await params).token);
  if (quote.status !== "accepted" || !quote.advanceReportingOpen) return missing();

  const qr = await readNequiQr(settings.qrPath);
  if (!qr) return missing();
  return new Response(qr.content, {
    headers: {
      ...privateQuoteHeaders,
      "Content-Type": qr.mediaType,
      "Content-Disposition": `inline; filename="qr-nequi.${qr.mediaType === "image/png" ? "png" : "jpg"}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
