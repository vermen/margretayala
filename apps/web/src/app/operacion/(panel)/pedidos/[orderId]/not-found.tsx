import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";

export default function OrderNotFound() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Pedido no encontrado" description="No existe un pedido con ese identificador." />
    </section>
  );
}
