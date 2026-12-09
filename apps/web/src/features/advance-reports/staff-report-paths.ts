import { orderDetailPath } from "@/features/orders/order-paths";

export const staffReportHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; sandbox",
};

export function staffReportApiPath(orderId: string) {
  return `/orders/${encodeURIComponent(orderId)}/advance-reports`;
}

export function staffReportPath(orderId: string) {
  return `${orderDetailPath(orderId)}/comprobantes`;
}
