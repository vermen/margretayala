export const ORDER_ADVANCE_METHODS = ["cash", "bank_transfer", "digital_wallet", "other"] as const;

export type OrderAdvanceMethod = (typeof ORDER_ADVANCE_METHODS)[number];

export interface NewOrderAdvance {
  id: string;
  orderId: string;
  amountCop: number;
  paidDate: string;
  method: OrderAdvanceMethod;
}

export interface OrderAdvance extends NewOrderAdvance {
  createdAt: Date;
  voidedAt: Date | null;
  voidedByStaffId: string | null;
  voidReason: string | null;
}

export interface OrderAdvanceHistory {
  advances: OrderAdvance[];
  totalReceivedCop: number;
}

export interface VoidOrderAdvance {
  orderId: string;
  advanceId: string;
  staffId: string;
  voidReason: string;
}

export type VoidOrderAdvanceResult =
  | { status: "voided"; advance: OrderAdvance }
  | { status: "not-found" }
  | { status: "already-voided" };

export abstract class OrderAdvanceRepository {
  abstract listByOrderId(orderId: string): Promise<OrderAdvance[] | null>;

  abstract create(advance: NewOrderAdvance): Promise<OrderAdvance | null>;

  abstract voidAdvance(command: VoidOrderAdvance): Promise<VoidOrderAdvanceResult>;
}
