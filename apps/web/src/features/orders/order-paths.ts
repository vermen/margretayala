export const ordersPath = "/operacion/pedidos";
export const registeredOrdersPath = `${ordersPath}?vista=registrados`;

export function orderDetailPath(orderId: string): string {
  return `${ordersPath}/${encodeURIComponent(orderId)}`;
}
