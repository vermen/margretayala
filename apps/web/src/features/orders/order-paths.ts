export function orderDetailPath(orderId: string): string {
  return `/operacion/pedidos/${encodeURIComponent(orderId)}`;
}
