import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { QuoteRequestsUseCase } from "./application/quote-requests.use-case.js";
import { QuoteRequestRepository } from "./domain/quote-request.js";
import { QuoteRequestsController } from "./http/quote-requests.controller.js";
import { OracleQuoteRequestRepository } from "./infrastructure/oracle-quote-request.repository.js";

@Module({
  imports: [AuthModule],
  controllers: [QuoteRequestsController],
  providers: [
    { provide: QuoteRequestRepository, useClass: OracleQuoteRequestRepository },
    {
      provide: QuoteRequestsUseCase,
      inject: [QuoteRequestRepository],
      useFactory: (requests: QuoteRequestRepository) => new QuoteRequestsUseCase(requests),
    },
  ],
})
export class QuoteRequestsModule {}
