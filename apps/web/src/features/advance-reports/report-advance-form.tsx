"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ADVANCE_METHODS, type AdvanceDraft } from "@/features/orders/advance-types";
import { orderCard, orderField, orderHeading, orderNotice, primaryButton, secondaryButton } from "@/features/orders/styles";
import { EvidencePicker } from "./evidence-picker";
import {
  EMPTY_REPORT_DRAFT, newSubmissionKey, parseSavedReport, readSavedReport, saveReportDraft, type SavedReportDraft,
} from "./report-draft-storage";
import { StaffReportNotice } from "./staff-report-notice";
import { MAX_PDF_BYTES, MAX_PHOTO_BYTES, MAX_PHOTO_MIB } from "./upload-limits";

const FAILED_MESSAGE = "No pudimos completar el envío. Tus datos siguen aquí; inténtalo de nuevo.";
const UPLOAD_COPY = {
  client: {
    heading: "Reportar abono",
    description: "Haz el pago fuera de esta página. Después, comparte el comprobante para que el equipo pueda verificarlo.",
    submit: "Enviar comprobante",
    pending: "Enviando comprobante…",
    received: "Comprobante recibido, pendiente de verificar",
    again: "Reportar otro abono",
  },
  staff: {
    heading: "Adjuntar comprobante",
    description: "Adjunta la evidencia que recibiste por otro canal. Guardarla no registra un anticipo.",
    submit: "Guardar comprobante",
    pending: "Guardando comprobante…",
    received: "Comprobante adjuntado, pendiente de verificar",
    again: "Adjuntar otro comprobante",
  },
};
const subscribeToInitialSnapshot = () => () => undefined;
const serverSnapshot = () => null;
type FormError = { field?: keyof AdvanceDraft | "file"; message: string; sessionExpired?: boolean };

interface Props {
  uploadUrl: string;
  draftKey?: string;
  today: string;
  audience?: keyof typeof UPLOAD_COPY;
}

export function ReportAdvanceForm({ uploadUrl, draftKey, today, audience = "client" }: Props) {
  const stored = useSyncExternalStore(subscribeToInitialSnapshot, () => draftKey ? readSavedReport(draftKey) : null, serverSnapshot);
  const id = useId();
  const router = useRouter();
  const copy = UPLOAD_COPY[audience];
  const Heading = audience === "staff" ? "h3" : "h2";
  const [draft, setDraft] = useState<SavedReportDraft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<FormError | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "received">("idle");
  const inFlight = useRef(false);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const current = draft ?? parseSavedReport(stored);
  const { payment } = current;

  useEffect(() => {
    if (status === "received") confirmation.current?.focus();
  }, [status]);

  function updateDraft(next: SavedReportDraft) {
    setDraft(next);
    if (draftKey) saveReportDraft(draftKey, next);
  }

  function updatePayment(field: keyof AdvanceDraft, value: string) {
    updateDraft({ ...current, payment: { ...payment, [field]: value } });
    if (error?.field === field) setError(null);
  }

  function selectFile(next: File) {
    const invalid = validateFileSize(next);
    setFile(invalid ? null : next);
    setError(invalid);
    updateDraft({ ...current, hadFile: !invalid });
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const invalid = validatePayment(payment, today) ?? validateFileSize(file);
    if (invalid || !file) {
      setError(invalid);
      const field = invalid?.field;
      if (field) event.currentTarget.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }

    inFlight.current = true;
    setStatus("sending");
    setError(null);
    try {
      const submissionKey = current.submissionKey ?? newSubmissionKey();
      updateDraft({ ...current, submissionKey });
      const body = new FormData();
      body.set("amountCop", payment.amountCop);
      body.set("paidDate", payment.paidDate);
      body.set("method", payment.method);
      body.set("submissionKey", submissionKey);
      body.set("file", file, "comprobante");

      const response = await fetch(uploadUrl, { method: "POST", body, cache: "no-store" });
      const result = await response.json() as { received?: unknown; message?: unknown };
      if (!response.ok || result.received !== true) {
        const sessionExpired = audience === "staff" && response.status === 401;
        setError({
          message: sessionExpired
            ? "Tu sesión ya no es válida. Inicia sesión para reintentar; los datos siguen en el formulario."
            : typeof result.message === "string" ? result.message : FAILED_MESSAGE,
          sessionExpired,
        });
        setStatus("idle");
        return;
      }

      if (draftKey) saveReportDraft(draftKey, null);
      setDraft(EMPTY_REPORT_DRAFT);
      setFile(null);
      setStatus("received");
      // Refresca los datos del servidor para mostrar el comprobante pendiente sin recargar la página.
      router.refresh();
    } catch {
      setError({ message: FAILED_MESSAGE });
      setStatus("idle");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <section
      className={`${audience === "staff" ? "rounded-sm border border-brand-wine/20 p-3" : orderCard} grid min-w-0 gap-3`}
      aria-labelledby={`${id}-heading`}
    >
      <Heading id={`${id}-heading`} className={audience === "staff" ? "font-semibold" : orderHeading}>{copy.heading}</Heading>
      {status === "received" ? (
        <>
          <p className={orderNotice} tabIndex={-1} ref={confirmation} role="status">{copy.received}</p>
          <button type="button" className={`${secondaryButton} justify-self-start`} onClick={() => setStatus("idle")}>
            {copy.again}
          </button>
        </>
      ) : (
        <form noValidate onSubmit={send} className="grid min-w-0 gap-3" aria-busy={status === "sending"}>
          <p className="text-sm">{copy.description}</p>
          <fieldset className="grid min-w-0 gap-3" disabled={status === "sending"}>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Monto del abono (COP)
              <input
                className={`${orderField} font-normal`} name="amountCop" inputMode="numeric" required
                value={payment.amountCop} onChange={(event) => updatePayment("amountCop", event.target.value)}
                aria-invalid={error?.field === "amountCop"}
                aria-describedby={error?.field === "amountCop" ? `${id}-amount-help ${id}-amount-error` : `${id}-amount-help`}
              />
              <span id={`${id}-amount-help`} className="font-normal">Solo pesos enteros, sin puntos ni comas.</span>
              {error?.field === "amountCop" && <FieldError id={`${id}-amount-error`} message={error.message} />}
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Fecha efectiva del pago
              <input
                className={`${orderField} font-normal`} name="paidDate" type="date" max={today} required
                value={payment.paidDate} onChange={(event) => updatePayment("paidDate", event.target.value)}
                aria-invalid={error?.field === "paidDate"} aria-describedby={error?.field === "paidDate" ? `${id}-date-error` : undefined}
              />
              {error?.field === "paidDate" && <FieldError id={`${id}-date-error`} message={error.message} />}
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Medio de pago
              <select
                className={`${orderField} font-normal`} name="method" required
                value={payment.method} onChange={(event) => updatePayment("method", event.target.value)}
                aria-invalid={error?.field === "method"} aria-describedby={error?.field === "method" ? `${id}-method-error` : undefined}
              >
                <option value="">Selecciona el medio</option>
                {Object.entries(ADVANCE_METHODS).map(([value, label]) => (
                  <option key={value} value={value}>{value === "digital_wallet" ? `${label} (Nequi u otra)` : label}</option>
                ))}
              </select>
              {error?.field === "method" && <FieldError id={`${id}-method-error`} message={error.message} />}
            </label>
            <EvidencePicker file={file} onSelect={selectFile} needsReselection={current.hadFile} error={error?.field === "file" ? error.message : undefined} />
            {error && !error.field && (
              <StaffReportNotice feedback={{ ...error, error: true }} />
            )}
            <button type="submit" className={`${primaryButton} sm:justify-self-start`}>
              {status === "sending" ? copy.pending : copy.submit}
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return <span id={id} role="alert" className="text-sm font-semibold">{message}</span>;
}

function validatePayment(payment: AdvanceDraft, today: string): FormError | null {
  if (!/^[0-9]{1,12}$/.test(payment.amountCop) || Number(payment.amountCop) < 1) {
    return { field: "amountCop", message: "Escribe un monto entero entre 1 y 999.999.999.999 COP, sin puntos ni comas." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(payment.paidDate) || payment.paidDate > today) {
    return { field: "paidDate", message: "Selecciona la fecha del pago. No puede ser posterior a hoy en Colombia." };
  }
  if (!Object.hasOwn(ADVANCE_METHODS, payment.method)) return { field: "method", message: "Selecciona el medio de pago." };
  return null;
}

function validateFileSize(file: File | null): FormError | null {
  if (!file?.size) return { field: "file", message: "Elige una foto o un PDF antes de enviar." };
  const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (file.size > (pdf ? MAX_PDF_BYTES : MAX_PHOTO_BYTES)) {
    return { field: "file", message: pdf ? "El PDF supera 4 MiB. Elige otro archivo." : `La foto supera ${MAX_PHOTO_MIB} MiB. Elige otra foto.` };
  }
  return null;
}
