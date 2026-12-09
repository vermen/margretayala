export const ORDER_CHANNELS = {
  whatsapp: "WhatsApp",
  in_person: "Presencial",
  instagram: "Instagram",
  phone_call: "Llamada",
  other: "Otro",
} as const;

export interface OrderSummary {
  id: string;
  customerName: string;
  source: keyof typeof ORDER_CHANNELS;
  confirmedDate: string | null;
  createdAt: string;
}

export interface Order extends OrderSummary {
  customerId?: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  requestedDate: string | null;
  version: number;
  items: { position: number; description: string; quantity: number }[];
}

export interface OrderDraft {
  customerChoice?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  source: string;
  requestedDate: string;
  items: { description: string; quantity: number }[];
}

export type OrderDelivery = Pick<Order, "requestedDate" | "confirmedDate" | "version">;

export interface OrderConfirmationState {
  current: OrderDelivery;
  lastSavedVersion: number;
  status: "idle" | "saved" | "conflict" | "reviewed" | "error";
  message: string | null;
  sessionExpired?: boolean;
}

export interface OrderFormState {
  message: string | null;
  field?: "customerName" | "customerPhone" | `description-${number}`;
  sessionExpired?: boolean;
  conflictedVersion?: number;
}
