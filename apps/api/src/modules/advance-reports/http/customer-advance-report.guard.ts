import { Injectable, NotFoundException, UnauthorizedException, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { isAccessToken } from "../../customer-access/access-credentials.js";
import { CustomerOrdersService } from "../../customer-access/customer-orders.service.js";
import { OracleAdvanceReportRepository } from "../infrastructure/oracle-advance-report.repository.js";
import { requirePublicReception } from "./advance-report-upload.js";

export interface CustomerAdvanceReportRequest extends Pick<Request, "params" | "headers"> {
  customerId: string;
}

@Injectable()
export class CustomerAdvanceReportGuard implements CanActivate {
  constructor(private readonly orders: CustomerOrdersService, private readonly reports: OracleAdvanceReportRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CustomerAdvanceReportRequest>();
    const customerId = await this.orders.sessionCustomerId(readCustomerToken(request));
    const orderId = request.params.orderId;
    if (typeof orderId !== "string" || orderId.length > 36) throw new NotFoundException("Pedido no encontrado.");
    const access = await this.reports.customerAccess(orderId, customerId);
    if (access === "not-found") throw new NotFoundException("Pedido no encontrado.");
    requirePublicReception(access);
    request.customerId = customerId;
    return true;
  }
}

export function readCustomerToken(request: Pick<Request, "headers">): string {
  const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!isAccessToken(token)) throw new UnauthorizedException("Sesión no válida.");
  return token;
}
