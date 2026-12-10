import { Module } from "@nestjs/common";
import { DatabaseModule } from "./infrastructure/database/database.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { OrdersModule } from "./modules/orders/orders.module.js";
import { QuoteRequestsModule } from "./modules/quote-requests/quote-requests.module.js";
import { QuotesModule } from "./modules/quotes/quotes.module.js";
import { AdvanceReportsModule } from "./modules/advance-reports/advance-reports.module.js";
import { CustomerAccessModule } from "./modules/customer-access/customer-access.module.js";

@Module({
  imports: [DatabaseModule, AuthModule, OrdersModule, QuoteRequestsModule, QuotesModule, AdvanceReportsModule, CustomerAccessModule, HealthModule],
})
export class AppModule {}
