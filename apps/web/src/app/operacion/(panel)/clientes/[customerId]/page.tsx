import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { StaffAccessPanel } from "@/features/customer-orders/staff-access-panel";
import { CustomerForm } from "@/features/customers/customer-form";
import type { Customer } from "@/features/customers/types";
import { OrderFeedback, OrderLoading } from "@/features/orders/order-feedback";
import { OrderPageHeading } from "@/features/orders/order-page-heading";
import { orderContentWidth, orderPage } from "@/features/orders/styles";
import { callStaffApi } from "@/lib/staff-api";

type Props = PageProps<"/operacion/clientes/[customerId]">;

export default function CustomerPage({ params }: Props) {
  return (
    <section className={`${orderPage} ${orderContentWidth}`}>
      <OrderPageHeading title="Ficha del cliente" description="Actualiza el contacto y las medidas verificadas." />
      <Suspense fallback={<OrderLoading>Cargando ficha…</OrderLoading>}><CustomerContent params={params} /></Suspense>
    </section>
  );
}

async function CustomerContent({ params }: Pick<Props, "params">) {
  const { customerId } = await params;
  const result = await callStaffApi<Customer>(`/customers/${encodeURIComponent(customerId)}`);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status === "not-found") notFound();
  if (result.status !== "ok") return <OrderFeedback error title="No se pudo consultar la ficha" description={result.message} />;
  return (
    <>
      <CustomerForm customer={result.data} />
      <Suspense fallback={null}><StaffAccessPanel customerId={customerId} /></Suspense>
    </>
  );
}
