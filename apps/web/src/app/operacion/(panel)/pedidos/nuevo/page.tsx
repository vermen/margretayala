import Link from "next/link";
import { createOrderAction } from "@/features/orders/actions";
import { OrderForm } from "@/features/orders/order-form";
import { secondaryButton } from "@/features/orders/styles";

export default function NewOrderPage() {
  return (
    <section className="mx-auto grid max-w-2xl gap-5 text-brand-wine">
      <header className="grid gap-2">
        <Link href="/operacion/pedidos" className={`${secondaryButton} justify-self-start`}>
          Volver a pedidos
        </Link>
        <h1 className="font-display text-3xl">Nuevo pedido</h1>
        <p className="text-sm">Registra los datos de la clienta y las prendas solicitadas.</p>
      </header>
      <OrderForm saveAction={createOrderAction} />
    </section>
  );
}
