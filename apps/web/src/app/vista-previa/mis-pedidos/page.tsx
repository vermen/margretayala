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
      profile={null}
      reports={{ current: { advanceReportingOpen: false, reports: [] }, previous: { advanceReportingOpen: false, reports: [] } }}
      nequi={null}
      today="2026-12-10"
      accountAction={<button disabled>Cerrar sesión</button>}
      orders={[
        {
          id: "current",
          garments: ["Vestido de lino rosa"],
          confirmedDate: "2026-12-18",
          acceptedDescription: "Vestido de lino rosa con cintura marcada.",
          acceptedPriceCop: 280_000,
          confirmedAdvancesCop: [120_000],
          advanceReportingOpen: false,
        },
      ]}
      previousOrders={[
        {
          id: "previous",
          garments: ["Blusa crema a medida"],
          confirmedDate: null,
          acceptedDescription: null,
          acceptedPriceCop: null,
          confirmedAdvancesCop: [],
          advanceReportingOpen: false,
        },
      ]}
    />
  );
}
