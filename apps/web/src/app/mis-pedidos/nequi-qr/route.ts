import { readNequiQr, readNequiSettings } from "@/features/advance-reports/nequi-settings";
import { loadCustomerOrders } from "@/features/customer-orders/customer-session";

const responseHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET() {
  const missing = () => new Response(null, { status: 404, headers: responseHeaders });
  const orders = await loadCustomerOrders();
  if (orders.status !== "ok" || ![...orders.view.orders, ...orders.view.previousOrders]
    .some((order) => order.advanceReportingOpen)) return missing();
  const settings = readNequiSettings();
  if (!settings?.qrPath) return missing();

  const qr = await readNequiQr(settings.qrPath);
  if (!qr) return missing();
  return new Response(qr.content, {
    headers: {
      ...responseHeaders,
      "Content-Type": qr.mediaType,
      "Content-Disposition": `inline; filename="qr-nequi.${qr.mediaType === "image/png" ? "png" : "jpg"}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
