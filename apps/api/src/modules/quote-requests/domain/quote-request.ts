export interface Measurements {
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export type MeasurementProfile = "female" | "male" | null;

export type GarmentType = "upper" | "lower" | "dress" | "other" | null;

export interface QuoteRequestDraft extends Measurements {
  whatsapp: string;
  description: string;
  measurementPreference: "share" | "help";
  measurementProfile: MeasurementProfile;
  garmentType: GarmentType;
}

export interface NewQuoteRequest extends QuoteRequestDraft {
  id: string;
}

export interface QuoteRequest extends NewQuoteRequest {
  createdAt: Date;
}

export type QuoteRequestSummary = Pick<QuoteRequest, "id" | "description" | "measurementPreference" | "createdAt">;

export abstract class QuoteRequestRepository {
  abstract create(request: NewQuoteRequest): Promise<void>;
  abstract list(): Promise<QuoteRequestSummary[]>;
  abstract findById(id: string): Promise<QuoteRequest | null>;
}
