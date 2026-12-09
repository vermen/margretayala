import { orderCard, orderHeading, orderLabel } from "@/features/orders/styles";
import { measurementFields, preferenceLabels, type QuoteRequest } from "./types";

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
  const measurements = measurementFields.flatMap(({ name, label }) => {
    const value = request[name];
    return value === null ? [] : [{ name, label, value }];
  });

  return (
    <article className={`${orderCard} grid gap-5`}>
      <dl className="grid min-w-0 gap-4">
        <div>
          <dt className={orderLabel}>Recibida</dt>
          <dd><RequestDate createdAt={request.createdAt} /></dd>
        </div>
        <div>
          <dt className={orderLabel}>WhatsApp</dt>
          <dd>{request.whatsapp}</dd>
        </div>
        <div>
          <dt className={orderLabel}>Descripción de la prenda</dt>
          <dd className="whitespace-pre-wrap wrap-anywhere">{request.description}</dd>
        </div>
      </dl>
      <section className="grid gap-2">
        <h2 className={orderHeading}>Medidas</h2>
        <p>{preferenceLabels[request.measurementPreference]}.</p>
        {measurements.length === 0 ? <p>No compartió medidas.</p> : (
          <>
            <p>Medidas declaradas por el cliente, aún sin verificar.</p>
            <dl className="grid gap-2 sm:grid-cols-3">
              {measurements.map(({ name, label, value }) => (
                <div key={name}>
                  <dt className={orderLabel}>{label}</dt>
                  <dd>{measurementFormatter.format(value)} cm</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>
    </article>
  );
}
