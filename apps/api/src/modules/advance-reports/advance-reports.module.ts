import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomerAccessModule } from "../customer-access/customer-access.module.js";
import { OrdersModule } from "../orders/orders.module.js";
import { QuotesModule } from "../quotes/quotes.module.js";
import { ReceiveAdvanceReportUseCase } from "./application/receive-advance-report.use-case.js";
import { ResolveAdvanceReportUseCase } from "./application/resolve-advance-report.use-case.js";
import {
  CustomerAdvanceReportsController,
  PublicAdvanceReportsController,
  StaffAdvanceReportsController,
} from "./http/advance-reports.controller.js";
import { PublicAdvanceReportGuard } from "./http/public-advance-report.guard.js";
import { CustomerAdvanceReportGuard } from "./http/customer-advance-report.guard.js";
import { OracleAdvanceReportResolutionRepository } from "./infrastructure/oracle-advance-report-resolution.repository.js";
import { OracleAdvanceReportRepository } from "./infrastructure/oracle-advance-report.repository.js";
import { processEvidence } from "./infrastructure/process-evidence.js";

@Module({
  imports: [AuthModule, CustomerAccessModule, OrdersModule, QuotesModule],
  controllers: [PublicAdvanceReportsController, StaffAdvanceReportsController, CustomerAdvanceReportsController],
  providers: [
    OracleAdvanceReportRepository,
    OracleAdvanceReportResolutionRepository,
    PublicAdvanceReportGuard,
    CustomerAdvanceReportGuard,
    {
      provide: ReceiveAdvanceReportUseCase,
      useFactory: (reports: OracleAdvanceReportRepository) => new ReceiveAdvanceReportUseCase(reports, processEvidence),
      inject: [OracleAdvanceReportRepository],
    },
    {
      provide: ResolveAdvanceReportUseCase,
      useFactory: (reports: OracleAdvanceReportResolutionRepository) => new ResolveAdvanceReportUseCase(reports),
      inject: [OracleAdvanceReportResolutionRepository],
    },
  ],
})
export class AdvanceReportsModule {}
