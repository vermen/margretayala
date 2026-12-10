import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";

export default function PanelNotFound() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="No encontramos este registro" description="Vuelve a Pedidos para buscar el caso correcto." />
    </section>
  );
}
