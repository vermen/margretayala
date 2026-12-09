import { Module } from "@nestjs/common";
import { DatabaseModule } from "./infrastructure/database/database.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { OrdersModule } from "./modules/orders/orders.module.js";
import { QuoteRequestsModule } from "./modules/quote-requests/quote-requests.module.js";

@Module({
  imports: [DatabaseModule, AuthModule, OrdersModule, QuoteRequestsModule, HealthModule],
})
export class AppModule {}
