import Link from "next/link";
import { orderCard, primaryButton } from "@/features/orders/styles";

export default function PanelHome() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-display text-3xl text-brand-wine">Pedidos</h1>
      <div className={`${orderCard} grid gap-4`}>
        <p className="text-sm text-brand-wine/80">
          Registra un pedido recibido por WhatsApp, en persona u otro canal.
        </p>
        <Link href="/operacion/pedidos/nuevo" className={`${primaryButton} sm:justify-self-start`}>
          Nuevo pedido
        </Link>
      </div>
    </section>
  );
}
