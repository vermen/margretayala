import { createOrderAction } from "@/features/orders/actions";
import { OrderForm } from "@/features/orders/order-form";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";

export default function NewOrderPage() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Nuevo pedido" description="Registra los datos del cliente y las prendas solicitadas." />
      <OrderForm saveAction={createOrderAction} />
    </section>
  );
}
