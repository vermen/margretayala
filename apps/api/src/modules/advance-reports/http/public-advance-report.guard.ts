import { Injectable, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { Request, Response } from "express";
import { QuoteLinkToken } from "../../quotes/infrastructure/quote-link-token.js";
import { OracleAdvanceReportRepository } from "../infrastructure/oracle-advance-report.repository.js";
import { requirePublicReception } from "./advance-report-upload.js";

export interface PublicAdvanceReportRequest extends Request {
  publicationId: string;
}

@Injectable()
export class PublicAdvanceReportGuard implements CanActivate {
  constructor(private readonly tokens: QuoteLinkToken, private readonly reports: OracleAdvanceReportRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    const request = http.getRequest<PublicAdvanceReportRequest>();
    const response = http.getResponse<Response>();
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");

    const token = request.params.token;
    const publicationId = typeof token === "string" ? this.tokens.verify(token) : null;
    if (!publicationId) {
      requirePublicReception("not-found");
      return false;
    }
    requirePublicReception(await this.reports.publicAccess(publicationId));
    request.publicationId = publicationId;
    return true;
  }
}
