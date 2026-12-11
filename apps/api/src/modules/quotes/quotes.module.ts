import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomerAccessModule } from "../customer-access/customer-access.module.js";
import { CustomersModule } from "../customers/customers.module.js";
import { OrdersModule } from "../orders/orders.module.js";
import { PublicQuotesController, QuotePublicationsController } from "./http/quote-publications.controller.js";
import { QuotesController } from "./http/quotes.controller.js";
import { OracleQuotePublicationRepository } from "./infrastructure/oracle-quote-publication.repository.js";
import { OracleQuoteRepository } from "./infrastructure/oracle-quote.repository.js";
import { QuoteLinkToken } from "./infrastructure/quote-link-token.js";

@Module({
  imports: [AuthModule, CustomerAccessModule, CustomersModule, OrdersModule],
  controllers: [QuotesController, QuotePublicationsController, PublicQuotesController],
  providers: [OracleQuoteRepository, OracleQuotePublicationRepository, { provide: QuoteLinkToken, useFactory: () => new QuoteLinkToken() }],
  exports: [QuoteLinkToken],
})
export class QuotesModule {}
