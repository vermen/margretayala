import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomersModule } from "../customers/customers.module.js";
import { QuotesController } from "./http/quotes.controller.js";
import { OracleQuoteRepository } from "./infrastructure/oracle-quote.repository.js";

@Module({
  imports: [AuthModule, CustomersModule],
  controllers: [QuotesController],
  providers: [OracleQuoteRepository],
})
export class QuotesModule {}
