import { redirect } from "next/navigation";
import { ADVANCE_METHODS, type OrderAdvance } from "./advance-types";
import { getOrderAdvances } from "./api";
import { formatCalendarDate } from "./calendar-date";
import { RecordAdvanceForm, VoidAdvanceForm } from "./order-advance-forms";
import { OrderFeedback } from "./order-feedback";
import { orderCard, orderHeading, secondaryButton } from "./styles";

const amountFormat = new Intl.NumberFormat("es-CO");
const auditDateFormat = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

export async function OrderAdvances({ orderId }: { orderId: string }) {
  const result = await getOrderAdvances(orderId);
  if (result.status === "unauthorized") redirect("/operacion/acceso");
  if (result.status !== "ok") {
    return (
      <OrderFeedback error title="No se pudieron cargar los anticipos" description="Vuelve a intentar para consultar el historial.">
        <form action={`/operacion/pedidos/${encodeURIComponent(orderId)}`}>
          <button type="submit" className={secondaryButton}>Volver a cargar anticipos</button>
        </form>
      </OrderFeedback>
    );
  }

  const { advances, totalReceivedCop } = result.data;
  return (
    <section className={`${orderCard} grid min-w-0 gap-4`} aria-labelledby="order-advances">
      <h2 id="order-advances" className={orderHeading}>Anticipos</h2>
      <p role="status" className="rounded-sm bg-brand-cream px-3 py-2 text-sm font-semibold tabular-nums wrap-anywhere">
        Total recibido: <span>{formatAmount(totalReceivedCop)}</span>
      </p>
      <RecordAdvanceForm orderId={orderId} key={orderId} />
      <h3 className="font-semibold">Historial de anticipos</h3>
      {advances.length > 0 ? (
        <ol aria-label="Historial de anticipos" className="divide-y divide-brand-wine/15">
          {advances.map((advance) => <AdvanceEntry key={advance.id} advance={advance} />)}
        </ol>
      ) : (
        <p className="text-sm">Aún no hay anticipos registrados.</p>
      )}
    </section>
  );
}

function AdvanceEntry({ advance }: { advance: OrderAdvance }) {
  return (
    <li className="grid min-w-0 gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold tabular-nums">{formatAmount(advance.amountCop)}</p>
        {advance.voidedAt && <span className="rounded-sm bg-brand-pink px-2 py-1 text-xs font-semibold">Anulado</span>}
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Fecha efectiva del pago</dt>
          <dd><time dateTime={advance.paidDate}>{formatCalendarDate(advance.paidDate)}</time></dd>
        </div>
        <div>
          <dt className="font-semibold">Medio de pago</dt>
          <dd>{ADVANCE_METHODS[advance.method]}</dd>
        </div>
      </dl>
      {advance.voidedAt ? (
        <dl className="grid gap-2 rounded-sm bg-brand-cream/50 p-3 text-sm">
          <div>
            <dt className="font-semibold">Motivo de anulación</dt>
            <dd className="wrap-anywhere">{advance.voidReason}</dd>
          </div>
          <div>
            <dt className="font-semibold">Cuenta que anuló</dt>
            <dd className="wrap-anywhere">{advance.voidedByStaffId}</dd>
          </div>
          <div>
            <dt className="font-semibold">Fecha de anulación</dt>
            <dd><time dateTime={advance.voidedAt}>{auditDateFormat.format(new Date(advance.voidedAt))}</time></dd>
          </div>
        </dl>
      ) : <VoidAdvanceForm orderId={advance.orderId} advanceId={advance.id} />}
    </li>
  );
}

function formatAmount(amountCop: number): string {
  return `${amountFormat.format(amountCop)} COP`;
}
