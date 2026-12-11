import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomerAccessController, StaffCustomerAccessController } from "./customer-access.controller.js";
import { CustomerAccessService } from "./customer-access.service.js";
import { CustomerCodeMailer } from "./customer-code-mailer.js";
import { CustomerOrdersService } from "./customer-orders.service.js";

@Module({
  imports: [AuthModule],
  controllers: [CustomerAccessController, StaffCustomerAccessController],
  providers: [CustomerAccessService, CustomerCodeMailer, CustomerOrdersService],
  exports: [CustomerAccessService, CustomerOrdersService],
})
export class CustomerAccessModule {}
