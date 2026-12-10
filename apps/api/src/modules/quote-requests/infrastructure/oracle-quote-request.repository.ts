import { Injectable } from "@nestjs/common";
import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
import { type NewQuoteRequest, type QuoteRequest, QuoteRequestRepository, type QuoteRequestSummary } from "../domain/quote-request.js";

const summaryColumns = `
  id AS "id",
  description AS "description",
  measurement_preference AS "measurementPreference",
  created_at AS "createdAt"`;

@Injectable()
export class OracleQuoteRequestRepository extends QuoteRequestRepository {
  constructor(private readonly database: OracleDatabase) {
    super();
  }

  async create(request: NewQuoteRequest): Promise<void> {
    await this.database.execute(
      `INSERT INTO quote_requests (
         id, whatsapp, description, measurement_preference, measurement_profile, bust_cm, waist_cm, hip_cm
       ) VALUES (:id, :whatsapp, :description, :measurementPreference, :measurementProfile, :bustCm, :waistCm, :hipCm)`,
      { ...request },
    );
  }

  list(): Promise<QuoteRequestSummary[]> {
    return this.database.query<QuoteRequestSummary>(
      `SELECT ${summaryColumns} FROM quote_requests ORDER BY created_at DESC, id DESC`,
    );
  }

  async findById(id: string): Promise<QuoteRequest | null> {
    const [request] = await this.database.query<QuoteRequest>(
      `SELECT ${summaryColumns},
              whatsapp AS "whatsapp", measurement_profile AS "measurementProfile",
              bust_cm AS "bustCm", waist_cm AS "waistCm", hip_cm AS "hipCm"
         FROM quote_requests WHERE id = :id`,
      { id },
    );
    return request ?? null;
  }
}
