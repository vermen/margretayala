import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { QuotesModule } from "../quotes/quotes.module.js";
import { ReceiveAdvanceReportUseCase } from "./application/receive-advance-report.use-case.js";
import { PublicAdvanceReportsController, StaffAdvanceReportsController } from "./http/advance-reports.controller.js";
import { PublicAdvanceReportGuard } from "./http/public-advance-report.guard.js";
import { OracleAdvanceReportRepository } from "./infrastructure/oracle-advance-report.repository.js";
import { processEvidence } from "./infrastructure/process-evidence.js";

@Module({
  imports: [AuthModule, QuotesModule],
  controllers: [PublicAdvanceReportsController, StaffAdvanceReportsController],
  providers: [
    OracleAdvanceReportRepository,
    PublicAdvanceReportGuard,
    {
      provide: ReceiveAdvanceReportUseCase,
      useFactory: (reports: OracleAdvanceReportRepository) => new ReceiveAdvanceReportUseCase(reports, processEvidence),
      inject: [OracleAdvanceReportRepository],
    },
  ],
})
export class AdvanceReportsModule {}
