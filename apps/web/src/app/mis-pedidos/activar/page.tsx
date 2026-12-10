import type { Metadata } from "next";
import { CustomerAccessScreen } from "@/features/customer-orders/customer-access-screen";

export const metadata: Metadata = {
  title: "Activar Mis pedidos — Margret Ayala",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ActivateCustomerPage() {
  return <CustomerAccessScreen invited />;
}
