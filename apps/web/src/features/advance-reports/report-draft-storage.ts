import { EMPTY_ADVANCE, type AdvanceDraft } from "@/features/orders/advance-types";

export interface SavedReportDraft {
  payment: AdvanceDraft;
  submissionKey?: string;
  hadFile?: boolean;
}

export const EMPTY_REPORT_DRAFT: SavedReportDraft = { payment: EMPTY_ADVANCE };

export function readSavedReport(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function parseSavedReport(value: string | null): SavedReportDraft {
  if (!value) return EMPTY_REPORT_DRAFT;
  try {
    const { payment, submissionKey, hadFile } = JSON.parse(value) as Partial<SavedReportDraft>;
    if (!payment || typeof payment.amountCop !== "string" || typeof payment.paidDate !== "string" || typeof payment.method !== "string") {
      return EMPTY_REPORT_DRAFT;
    }
    return { payment, submissionKey: typeof submissionKey === "string" ? submissionKey : undefined, hadFile: hadFile === true };
  } catch {
    return EMPTY_REPORT_DRAFT;
  }
}

export function saveReportDraft(key: string, draft: SavedReportDraft | null) {
  try {
    if (draft) window.sessionStorage.setItem(key, JSON.stringify(draft));
    else window.sessionStorage.removeItem(key);
  } catch {
    // El formulario sigue funcionando si el navegador bloquea el almacenamiento.
  }
}

export function newSubmissionKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}
