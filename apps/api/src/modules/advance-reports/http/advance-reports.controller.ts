import {
  BadRequestException, Body, Controller, Get, Header, HttpCode, NotFoundException, Param, Patch, Post,
  Req, StreamableFile, UploadedFile, UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import type { AuthenticatedStaff } from "../../auth/application/login.use-case.js";
import { CurrentStaff } from "../../auth/http/current-staff.decorator.js";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { CustomerOrdersService } from "../../customer-access/customer-orders.service.js";
import { ReceiveAdvanceReportUseCase } from "../application/receive-advance-report.use-case.js";
import { ResolveAdvanceReportUseCase } from "../application/resolve-advance-report.use-case.js";
import type { EvidenceMediaType } from "../domain/advance-report.js";
import { OracleAdvanceReportRepository } from "../infrastructure/oracle-advance-report.repository.js";
import { readResolutionDraft, resolutionResponse, rethrowResolutionError } from "./advance-report-resolution-http.js";
import { EvidenceUpload, readReportDraft, requirePublicReception, rethrowUploadError } from "./advance-report-upload.js";
import { PublicAdvanceReportGuard, type PublicAdvanceReportRequest } from "./public-advance-report.guard.js";
import { CustomerAdvanceReportGuard, readCustomerToken, type CustomerAdvanceReportRequest } from "./customer-advance-report.guard.js";

const FILE_DETAILS: Record<EvidenceMediaType, { name: string; disposition: "inline" | "attachment" }> = {
  "image/jpeg": { name: "comprobante.jpg", disposition: "inline" },
  "image/png": { name: "comprobante.png", disposition: "inline" },
  "application/pdf": { name: "comprobante.pdf", disposition: "attachment" },
};

@Controller("public/quotes/:token/advance-reports")
@UseGuards(PublicAdvanceReportGuard)
export class PublicAdvanceReportsController {
  constructor(private readonly receive: ReceiveAdvanceReportUseCase) {}

  @Post()
  @HttpCode(200)
  @EvidenceUpload
  async create(
    @Req() request: PublicAdvanceReportRequest,
    @Body() body: Record<string, unknown> | undefined,
    @UploadedFile() file?: { buffer: Buffer },
  ) {
    try {
      const result = await this.receive.execute(
        { source: "client_link", publicationId: request.publicationId }, readReportDraft(body, file),
      );
      requirePublicReception(result);
      return { received: true };
    } catch (error) {
      rethrowUploadError(error);
    }
  }
}

@Controller("customer-access/orders/:orderId/advance-reports")
export class CustomerAdvanceReportsController {
  constructor(
    private readonly orders: CustomerOrdersService,
    private readonly reports: OracleAdvanceReportRepository,
    private readonly receive: ReceiveAdvanceReportUseCase,
  ) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  async list(@Req() request: Pick<Request, "headers">, @Param("orderId") orderId: string) {
    const customerId = await this.orders.sessionCustomerId(readCustomerToken(request));
    if (orderId.length > 36) throw new NotFoundException("Pedido no encontrado.");
    const history = await this.reports.listForCustomer(orderId, customerId);
    if (!history) throw new NotFoundException("Pedido no encontrado.");
    return {
      advanceReportingOpen: history.advanceReportingOpen,
      reports: history.reports.map(({ id, amountCop, paidDate, method, createdAt, status, rejectionReason, mediaType }) => ({
        id, amountCop, paidDate, method, createdAt, status, rejectionReason, mediaType,
      })),
    };
  }

  @Post()
  @HttpCode(200)
  @Header("Cache-Control", "private, no-store")
  @UseGuards(CustomerAdvanceReportGuard)
  @EvidenceUpload
  async create(
    @Req() request: CustomerAdvanceReportRequest,
    @Param("orderId") orderId: string,
    @Body() body: Record<string, unknown> | undefined,
    @UploadedFile() file?: { buffer: Buffer },
  ) {
    try {
      const result = await this.receive.execute(
        { source: "customer", orderId, customerId: request.customerId }, readReportDraft(body, file),
      );
      if (result === "not-found") throw new NotFoundException("Pedido no encontrado.");
      requirePublicReception(result);
      return { received: true };
    } catch (error) {
      rethrowUploadError(error);
    }
  }
}

@Controller("orders/:orderId/advance-reports")
@UseGuards(SessionAuthGuard)
export class StaffAdvanceReportsController {
  constructor(
    private readonly reports: OracleAdvanceReportRepository,
    private readonly receive: ReceiveAdvanceReportUseCase,
    private readonly resolveReport: ResolveAdvanceReportUseCase,
  ) {}

  @Get()
  @Header("Cache-Control", "no-store")
  async list(@Param("orderId") orderId: string) {
    const history = await this.reports.list(orderId);
    if (!history) throw new NotFoundException("Pedido no encontrado.");
    return history;
  }

  @Post()
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  @EvidenceUpload
  async create(
    @Param("orderId") orderId: string,
    @CurrentStaff() staff: AuthenticatedStaff,
    @Body() body: Record<string, unknown> | undefined,
    @UploadedFile() file?: { buffer: Buffer },
  ) {
    try {
      const result = await this.receive.execute({ source: "staff", orderId, staffId: staff.id }, readReportDraft(body, file));
      if (result === "not-found") throw new NotFoundException("Pedido no encontrado.");
      return { received: true };
    } catch (error) {
      rethrowUploadError(error);
    }
  }

  @Patch("reception")
  @Header("Cache-Control", "no-store")
  async setReception(@Param("orderId") orderId: string, @Body("advanceReportingOpen") open: unknown) {
    if (typeof open !== "boolean") throw new BadRequestException("Indica si la recepción debe quedar abierta o cerrada.");
    if (!(await this.reports.setReception(orderId, open))) throw new NotFoundException("Pedido no encontrado.");
    return { advanceReportingOpen: open };
  }

  @Post(":reportId/resolve")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async resolve(
    @Param("orderId") orderId: string,
    @Param("reportId") reportId: string,
    @CurrentStaff() staff: AuthenticatedStaff,
    @Body() body: unknown,
  ) {
    try {
      const result = await this.resolveReport.execute({ orderId, reportId, staffId: staff.id }, readResolutionDraft(body));
      return resolutionResponse(result);
    } catch (error) {
      rethrowResolutionError(error);
    }
  }

  @Get(":reportId/evidence")
  @Header("Cache-Control", "private, no-store")
  @Header("X-Content-Type-Options", "nosniff")
  @Header("Content-Security-Policy", "default-src 'none'; sandbox")
  async evidence(@Param("orderId") orderId: string, @Param("reportId") reportId: string) {
    const file = await this.reports.findEvidence(orderId, reportId);
    if (!file) throw new NotFoundException("Comprobante no encontrado en este pedido.");
    const { name, disposition } = FILE_DETAILS[file.mediaType];
    return new StreamableFile(file.content, {
      type: file.mediaType,
      disposition: `${disposition}; filename="${name}"`,
      length: file.content.length,
    });
  }
}
