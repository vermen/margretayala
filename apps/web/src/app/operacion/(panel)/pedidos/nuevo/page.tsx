import Link from "next/link";
import { createOrderAction } from "@/features/orders/actions";
import { OrderForm } from "@/features/orders/order-form";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage, secondaryButton } from "@/features/orders/styles";

export default function NewOrderPage() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Nuevo pedido" description="Registra los datos de la clienta y las prendas solicitadas.">
        <Link href="/operacion/pedidos" className={secondaryButton}>
          Volver a pedidos
        </Link>
      </OrderPageHeading>
      <OrderForm saveAction={createOrderAction} />
    </section>
  );
}
