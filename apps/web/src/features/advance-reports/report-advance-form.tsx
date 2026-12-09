"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ADVANCE_METHODS, type AdvanceDraft } from "@/features/orders/advance-types";
import { orderCard, orderField, orderHeading, orderNotice, primaryButton, secondaryButton } from "@/features/orders/styles";
import { EvidencePicker } from "./evidence-picker";
import {
  EMPTY_REPORT_DRAFT, newSubmissionKey, parseSavedReport, readSavedReport, saveReportDraft, type SavedReportDraft,
} from "./report-draft-storage";
import { MAX_PDF_BYTES, MAX_PHOTO_BYTES } from "./upload-limits";

const RECEIVED_MESSAGE = "Comprobante recibido, pendiente de verificar";
const FAILED_MESSAGE = "No pudimos completar el envío. Tus datos siguen aquí; inténtalo de nuevo.";
const subscribeToInitialSnapshot = () => () => undefined;
const serverSnapshot = () => null;
type FormError = { field?: keyof AdvanceDraft | "file"; message: string };

interface Props {
  uploadUrl: string;
  draftKey: string;
  today: string;
}

export function ReportAdvanceForm({ uploadUrl, draftKey, today }: Props) {
  const stored = useSyncExternalStore(subscribeToInitialSnapshot, () => readSavedReport(draftKey), serverSnapshot);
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
    saveReportDraft(draftKey, next);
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
        setError({ message: typeof result.message === "string" ? result.message : FAILED_MESSAGE });
        setStatus("idle");
        return;
      }

      saveReportDraft(draftKey, null);
      setDraft(EMPTY_REPORT_DRAFT);
      setFile(null);
      setStatus("received");
    } catch {
      setError({ message: FAILED_MESSAGE });
      setStatus("idle");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <section className={`${orderCard} grid min-w-0 gap-3`} aria-labelledby="report-advance-heading">
      <h2 id="report-advance-heading" className={orderHeading}>Reportar abono</h2>
      {status === "received" ? (
        <>
          <p className={orderNotice} tabIndex={-1} ref={confirmation} role="status">{RECEIVED_MESSAGE}</p>
          <button type="button" className={`${secondaryButton} justify-self-start`} onClick={() => setStatus("idle")}>
            Reportar otro abono
          </button>
        </>
      ) : (
        <form noValidate onSubmit={send} className="grid min-w-0 gap-3" aria-busy={status === "sending"}>
          <p className="text-sm">Haz el pago fuera de esta página. Después, comparte el comprobante para que el equipo pueda verificarlo.</p>
          <fieldset className="grid min-w-0 gap-3" disabled={status === "sending"}>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Monto del abono (COP)
              <input
                className={`${orderField} font-normal`} name="amountCop" inputMode="numeric" required
                value={payment.amountCop} onChange={(event) => updatePayment("amountCop", event.target.value)}
                aria-invalid={error?.field === "amountCop"}
                aria-describedby={error?.field === "amountCop" ? "report-amount-help report-amount-error" : "report-amount-help"}
              />
              <span id="report-amount-help" className="font-normal">Solo pesos enteros, sin puntos ni comas.</span>
              {error?.field === "amountCop" && <FieldError id="report-amount-error" message={error.message} />}
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Fecha efectiva del pago
              <input
                className={`${orderField} font-normal`} name="paidDate" type="date" max={today} required
                value={payment.paidDate} onChange={(event) => updatePayment("paidDate", event.target.value)}
                aria-invalid={error?.field === "paidDate"} aria-describedby={error?.field === "paidDate" ? "report-date-error" : undefined}
              />
              {error?.field === "paidDate" && <FieldError id="report-date-error" message={error.message} />}
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Medio de pago
              <select
                className={`${orderField} font-normal`} name="method" required
                value={payment.method} onChange={(event) => updatePayment("method", event.target.value)}
                aria-invalid={error?.field === "method"} aria-describedby={error?.field === "method" ? "report-method-error" : undefined}
              >
                <option value="">Selecciona el medio</option>
                {Object.entries(ADVANCE_METHODS).map(([value, label]) => (
                  <option key={value} value={value}>{value === "digital_wallet" ? `${label} (Nequi u otra)` : label}</option>
                ))}
              </select>
              {error?.field === "method" && <FieldError id="report-method-error" message={error.message} />}
            </label>
            <EvidencePicker file={file} onSelect={selectFile} needsReselection={current.hadFile} error={error?.field === "file" ? error.message : undefined} />
            {error && !error.field && <p className={orderNotice} role="alert">{error.message}</p>}
            <button type="submit" className={`${primaryButton} sm:justify-self-start`}>
              {status === "sending" ? "Enviando comprobante…" : "Enviar comprobante"}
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
    return { field: "file", message: pdf ? "El PDF supera 4 MiB. Elige otro archivo." : "La foto supera 16 MiB. Elige otra foto." };
  }
  return null;
}
