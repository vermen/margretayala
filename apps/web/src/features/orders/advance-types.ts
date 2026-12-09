export const ADVANCE_METHODS = {
  cash: "Efectivo",
  bank_transfer: "Transferencia",
  digital_wallet: "Billetera digital",
  other: "Otro",
} as const;

export interface OrderAdvance {
  id: string;
  orderId: string;
  amountCop: number;
  paidDate: string;
  method: keyof typeof ADVANCE_METHODS;
  createdAt: string;
  voidedAt: string | null;
  voidedByStaffId: string | null;
  voidReason: string | null;
}

export interface OrderAdvanceHistory {
  advances: OrderAdvance[];
  totalReceivedCop: number;
}

export interface AdvanceDraft {
  amountCop: string;
  paidDate: string;
  method: string;
}

export const EMPTY_ADVANCE: AdvanceDraft = { amountCop: "", paidDate: "", method: "" };

export interface AdvanceFormState<Draft> {
  draft: Draft;
  attempt: number;
  feedback?: {
    message: string;
    error: boolean;
    sessionExpired?: boolean;
  };
}
