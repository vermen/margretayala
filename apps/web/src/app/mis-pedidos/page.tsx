import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { hasNequiQr, readNequiSettings } from "@/features/advance-reports/nequi-settings";
import { CustomerAccessScreen } from "@/features/customer-orders/customer-access-screen";
import { signOutCustomer } from "@/features/customer-orders/customer-actions";
import { CustomerOrders, type CustomerOrder } from "@/features/customer-orders/customer-orders";
import type { CustomerAdvanceReports } from "@/features/customer-orders/customer-reports";
import {
  loadCustomerOrders, loadCustomerProfile, loadCustomerReports,
} from "@/features/customer-orders/customer-session";
import { todayInBogota } from "@/features/orders/calendar-date";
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

  const allOrders = [...result.view.orders, ...result.view.previousOrders];
  const [profile, reportEntries] = await Promise.all([
    loadCustomerProfile(),
    Promise.all(allOrders.map(async (order) => [order.id, await readReports(order)] as const)),
  ]);
  const settings = readNequiSettings();
  const reports: Record<string, CustomerAdvanceReports | null> = Object.fromEntries(reportEntries);
  const qrUrl = settings && await hasNequiQr(settings.qrPath) ? "/mis-pedidos/nequi-qr" : null;
  await io();

  return (
    <CustomerOrders
      {...result.view}
      accountAction={<form action={signOutCustomer}><button className={secondaryButton}>Cerrar sesión</button></form>}
      profile={profile}
      reports={reports}
      nequi={settings ? { holder: settings.holder, paymentKey: settings.paymentKey, qrUrl } : null}
      today={todayInBogota()}
    />
  );
}

async function readReports(order: CustomerOrder): Promise<CustomerAdvanceReports | null> {
  const loaded = await loadCustomerReports(order.id);
  return loaded.status === "ok" ? loaded.data : null;
}
