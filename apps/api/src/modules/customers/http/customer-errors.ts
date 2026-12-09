import { BadRequestException, ConflictException } from "@nestjs/common";
import { QuoteRequestValidationError } from "../../quote-requests/domain/quote-request-draft.js";
import { CustomerConflictError } from "../domain/customer.js";

export function rethrowCustomerError(error: unknown): never {
  if (error instanceof QuoteRequestValidationError) throw new BadRequestException(error.message);
  if (error instanceof CustomerConflictError) throw new ConflictException(error.message);
  throw error;
}
