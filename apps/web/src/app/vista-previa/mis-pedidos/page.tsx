import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerOrders } from "@/features/customer-orders/customer-orders";

export const metadata: Metadata = {
  title: "Vista previa de Mis pedidos — Margret Ayala",
  robots: { index: false, follow: false },
};

export default function CustomerOrdersPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <CustomerOrders
      firstName="Ana"
      orders={[
        {
          id: "current",
          garments: ["Vestido de lino rosa"],
          confirmedDate: "2026-12-18",
          acceptedPriceCop: 280_000,
          confirmedAdvancesCop: [120_000],
        },
      ]}
      previousOrders={[
        {
          id: "previous",
          garments: ["Blusa crema a medida"],
          confirmedDate: null,
          acceptedPriceCop: null,
          confirmedAdvancesCop: [],
        },
      ]}
    />
  );
}
