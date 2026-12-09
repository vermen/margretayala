import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomersController } from "./http/customers.controller.js";
import { OracleCustomerRepository } from "./infrastructure/oracle-customer.repository.js";

@Module({
  imports: [AuthModule],
  controllers: [CustomersController],
  providers: [OracleCustomerRepository],
  exports: [OracleCustomerRepository],
})
export class CustomersModule {}
