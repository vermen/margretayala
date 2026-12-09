import Link from "next/link";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";

export default function OrderNotFound() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Pedido no encontrado" description="No existe un pedido con ese identificador.">
        <Link href="/operacion/pedidos" className={secondaryButton}>Volver a pedidos</Link>
      </OrderPageHeading>
    </section>
  );
}
