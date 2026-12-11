import { orderCard, primaryButton } from "@/features/orders/styles";
import { NequiInstructions } from "./nequi-instructions";
import { ReportAdvanceForm } from "./report-advance-form";

interface Props {
  uploadUrl: string;
  draftKey: string;
  today: string;
  advanceReportingOpen: boolean;
  nequi: { holder: string; paymentKey: string; qrUrl: string | null } | null;
  label?: string;
}

/** Bloque de pago compartido por el enlace privado y la zona privada de la clienta. */
export function CustomerPaymentPanel({
  uploadUrl, draftKey, today, advanceReportingOpen, nequi, label = "Enviar comprobante de abono",
}: Props) {
  if (!advanceReportingOpen) {
    return <p className={orderCard}>La recepción de comprobantes está cerrada para este pedido.</p>;
  }

  return (
    <details className={`${orderCard} min-w-0`}>
      <summary className={`${primaryButton} cursor-pointer`}>{label}</summary>
      <div className="mt-4 grid min-w-0 gap-4">
        <p className="text-sm">Si ya hiciste el pago, adjunta tu comprobante. El equipo lo verificará.</p>
        {nequi && <NequiInstructions {...nequi} />}
        <ReportAdvanceForm key={draftKey} uploadUrl={uploadUrl} draftKey={draftKey} today={today} />
      </div>
    </details>
  );
}
