import Link from "next/link";
import { orderCard, secondaryButton } from "@/features/orders/styles";

export default function OrderNotFound() {
  return (
    <section className={`${orderCard} mx-auto grid max-w-2xl gap-4 text-brand-wine`}>
      <h1 className="font-display text-3xl">Pedido no encontrado</h1>
      <p className="text-sm">No existe un pedido con ese identificador.</p>
      <Link href="/operacion/pedidos" className={`${secondaryButton} justify-self-start`}>Volver a pedidos</Link>
    </section>
  );
}
