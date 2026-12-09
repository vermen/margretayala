import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import type { AuthenticatedStaff } from "../../auth/application/login.use-case.js";
import { CurrentStaff } from "../../auth/http/current-staff.decorator.js";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { ListOrderAdvancesUseCase } from "../application/list-order-advances.use-case.js";
import {
  type OrderAdvanceDraft,
  RecordOrderAdvanceUseCase,
} from "../application/record-order-advance.use-case.js";
import { VoidOrderAdvanceUseCase } from "../application/void-order-advance.use-case.js";
import type { OrderAdvance } from "../domain/order-advance.js";
import { OrderValidationError } from "../domain/order-validation-error.js";

@Controller("orders/:id/advances")
@UseGuards(SessionAuthGuard)
export class OrderAdvancesController {
  constructor(
    private readonly listAdvances: ListOrderAdvancesUseCase,
    private readonly recordAdvance: RecordOrderAdvanceUseCase,
    private readonly voidAdvance: VoidOrderAdvanceUseCase,
  ) {}

  @Get()
  async list(@Param("id") orderId: string, @Res({ passthrough: true }) response: Response) {
    const history = await this.listAdvances.execute(orderId);
    if (history === null) throw new NotFoundException("Pedido no encontrado");

    response.setHeader("Cache-Control", "no-store");
    return { advances: history.advances.map(toAdvanceResponse), totalReceivedCop: history.totalReceivedCop };
  }

  @Post()
  async create(
    @Param("id") orderId: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.saveAdvance(response, async () => {
      const advance = await this.recordAdvance.execute(orderId, readAdvanceDraft(body));
      if (advance === null) throw new NotFoundException("Pedido no encontrado");
      return advance;
    });
  }

  @Post(":advanceId/void")
  @HttpCode(HttpStatus.OK)
  async void(
    @Param("id") orderId: string,
    @Param("advanceId") advanceId: string,
    @Body() body: unknown,
    @CurrentStaff() staff: AuthenticatedStaff,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.saveAdvance(response, async () => {
      const { voidReason } = readAdvanceBody(body);
      const result = await this.voidAdvance.execute({ orderId, advanceId, staffId: staff.id, voidReason });
      if (result.status === "not-found") throw new NotFoundException("Anticipo no encontrado en el pedido");
      if (result.status === "already-voided") throw new ConflictException("El anticipo ya está anulado");
      return result.advance;
    });
  }

  private async saveAdvance(response: Response, save: () => Promise<OrderAdvance>) {
    try {
      const advance = await save();
      response.setHeader("Cache-Control", "no-store");
      return toAdvanceResponse(advance);
    } catch (error) {
      if (error instanceof OrderValidationError) throw new BadRequestException(error.message);
      throw error;
    }
  }
}

function readAdvanceDraft(body: unknown): OrderAdvanceDraft {
  const { amountCop, paidDate, method } = readAdvanceBody(body);
  return { amountCop, paidDate, method };
}

function readAdvanceBody(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException("El cuerpo del anticipo no es válido.");
  }
  return body as Record<string, unknown>;
}

function toAdvanceResponse(advance: OrderAdvance) {
  return {
    ...advance,
    createdAt: advance.createdAt.toISOString(),
    voidedAt: advance.voidedAt?.toISOString() ?? null,
  };
}
