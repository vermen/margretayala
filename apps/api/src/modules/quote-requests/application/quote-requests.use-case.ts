import { randomUUID } from "node:crypto";
import { parseQuoteRequestDraft } from "../domain/quote-request-draft.js";
import type { QuoteRequestRepository } from "../domain/quote-request.js";

export class QuoteRequestsUseCase {
  constructor(private readonly requests: QuoteRequestRepository) {}

  async submit(input: unknown): Promise<void> {
    const draft = parseQuoteRequestDraft(input);
    await this.requests.create({ id: randomUUID(), ...draft });
  }

  list() {
    return this.requests.list();
  }

  find(id: string) {
    return this.requests.findById(id);
  }
}
