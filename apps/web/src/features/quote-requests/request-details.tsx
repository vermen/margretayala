import { orderCard, orderHeading, orderLabel } from "@/features/orders/styles";
import {
  garmentTypeLabels, getMeasurementFields, measurementProfileLabels, preferenceLabels, type QuoteRequest,
} from "./types";

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});
const measurementFormatter = new Intl.NumberFormat("es-CO");

export function RequestDate({ createdAt }: { createdAt: string }) {
  return <time dateTime={createdAt}>{dateFormatter.format(new Date(createdAt))}</time>;
}

export function RequestDetails({ request }: { request: QuoteRequest }) {
  const measurements = getMeasurementFields(request.measurementProfile, request.garmentType).flatMap(({ name, label }) => {
    const value = request[name];
    return value == null ? [] : [{ name, label, value }];
  });

  return (
    <article className={`${orderCard} grid min-w-0 gap-5 sm:gap-6`}>
      <section aria-labelledby="request-garment" className="grid gap-2">
        <h2 id="request-garment" className={orderHeading}>Descripción de la prenda</h2>
        <p className="text-lg leading-relaxed font-medium whitespace-pre-wrap wrap-anywhere">{request.description}</p>
      </section>
      <dl className="grid min-w-0 grid-cols-2 gap-3 rounded-sm bg-brand-cream/45 p-3">
        <div>
          <dt className={orderLabel}>Recibida</dt>
          <dd className="mt-1 text-sm"><RequestDate createdAt={request.createdAt} /></dd>
        </div>
        <div>
          <dt className={orderLabel}>WhatsApp</dt>
          <dd className="mt-1 text-sm wrap-anywhere">{request.whatsapp}</dd>
        </div>
      </dl>
      <section aria-labelledby="request-measurements" className="grid gap-3 border-t border-brand-wine/15 pt-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id="request-measurements" className={orderHeading}>Medidas</h2>
          {measurements.length > 0 && (
            <span className="rounded-sm bg-brand-pink/40 px-2 py-1 text-xs font-semibold">Declaradas, sin verificar</span>
          )}
        </div>
        <div className="grid gap-1 text-sm">
          {request.garmentType && <p><strong>Tipo de prenda:</strong> {garmentTypeLabels[request.garmentType]}.</p>}
          {request.measurementProfile && <p><strong>Prenda para:</strong> {measurementProfileLabels[request.measurementProfile]}.</p>}
          <p>{preferenceLabels[request.measurementPreference]}.</p>
        </div>
        {measurements.length === 0 ? <p className="text-sm font-medium">No compartió medidas.</p> : (
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {measurements.map(({ name, label, value }) => (
              <div key={name} className="min-w-0 rounded-sm border border-brand-wine/15 p-3">
                <dt className="text-xs font-semibold wrap-anywhere">{label}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">{measurementFormatter.format(value)} <span className="text-xs font-medium">cm</span></dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </article>
  );
}
