import { CustomerDirectory } from "@/features/customers/customer-directory";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";

export default function CustomersPage() {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Clientas" description="Busca por WhatsApp una ficha creada desde un pedido o una cotización." />
      <CustomerDirectory />
    </section>
  );
}
