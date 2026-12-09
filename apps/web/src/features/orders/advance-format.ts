const amountFormat = new Intl.NumberFormat("es-CO");
const auditDateFormat = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

export function formatAdvanceAmount(amountCop: number): string {
  return `${amountFormat.format(amountCop)} COP`;
}

export function formatAdvanceTimestamp(instant: string): string {
  return auditDateFormat.format(new Date(instant));
}
