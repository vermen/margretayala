import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAccessScreen } from "@/features/customer-orders/customer-access-screen";
import { signOutCustomer } from "@/features/customer-orders/customer-actions";
import { CustomerOrders } from "@/features/customer-orders/customer-orders";
import { loadCustomerOrders } from "@/features/customer-orders/customer-session";
import { secondaryButton } from "@/features/orders/styles";

export const metadata: Metadata = {
  title: "Mis pedidos — Margret Ayala",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function CustomerOrdersPage() {
  return <Suspense fallback={<p className="p-4" role="status">Cargando Mis pedidos…</p>}><CustomerOrdersContent /></Suspense>;
}

async function CustomerOrdersContent() {
  const result = await loadCustomerOrders();
  if (result.status === "signed-out") return <CustomerAccessScreen />;
  if (result.status === "unavailable") return (
    <main className="mx-auto grid w-full max-w-lg gap-3 px-4 py-8">
      <h1 className="editorial-type text-4xl text-brand-wine">Mis pedidos</h1>
      <p role="alert">No pudimos consultar los pedidos. Recarga la página para intentarlo de nuevo.</p>
    </main>
  );

  return <CustomerOrders {...result.view} accountAction={
    <form action={signOutCustomer}><button className={secondaryButton}>Cerrar sesión</button></form>
  } />;
}
