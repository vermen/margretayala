import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { getOrderAdvances } from "@/features/orders/api";
import { todayInBogota } from "@/features/orders/calendar-date";
import { OrderFeedback } from "@/features/orders/order-feedback";
import { orderDetailPath } from "@/features/orders/order-paths";
import { orderDisclosure, secondaryButton } from "@/features/orders/styles";
import { ReportControls } from "./report-controls";
import { ReportsTable } from "./reports-table";
import { getStaffAdvanceReports } from "./staff-reports-api";

export async function OrderAdvanceReports({ orderId, history, reports }: {
  orderId: string;
  history: ReturnType<typeof getOrderAdvances>;
  reports: ReturnType<typeof getStaffAdvanceReports>;
}) {
  const [result, advances] = await Promise.all([reports, history]);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  const data = result.status === "ok" ? result.data : null;
  const activeAdvances = advances.status === "ok" ? advances.data.advances.filter((advance) => !advance.voidedAt) : null;
  await io();
  const today = todayInBogota();

  return (
    <section className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/15 p-3 sm:p-4" aria-labelledby="order-advance-reports">
      <header className="grid gap-1">
        <h3 id="order-advance-reports" className="text-lg font-semibold">Comprobantes de abono</h3>
        {data && <p className="text-sm text-brand-wine/85">Los comprobantes pendientes todavía no cuentan como dinero recibido.</p>}
      </header>
      {!data ? (
        <OrderFeedback error title="No se pudieron cargar los comprobantes" description="Vuelve a intentar para consultar el historial.">
          <form action={`${orderDetailPath(orderId)}#comprobantes`}>
            <button type="submit" className={secondaryButton}>Volver a cargar comprobantes</button>
          </form>
        </OrderFeedback>
      ) : (
        <>
          <ReportsTable reports={data.reports.toSorted((left, right) => Number(right.status === "pending") - Number(left.status === "pending"))}
            orderId={orderId} activeAdvances={activeAdvances} today={today} />
          <details className="rounded-sm border border-brand-wine/15 bg-white text-sm">
            <summary className={orderDisclosure}>Adjuntar comprobante o configurar el enlace</summary>
            <div className="grid gap-3 px-3 pb-3">
              <ReportControls orderId={orderId} open={data.advanceReportingOpen} today={today} />
            </div>
          </details>
        </>
      )}
    </section>
  );
}
