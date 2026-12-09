import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { ListOrderAdvancesUseCase } from "../application/list-order-advances.use-case.js";
import {
  type OrderAdvanceDraft,
  RecordOrderAdvanceUseCase,
} from "../application/record-order-advance.use-case.js";
import type { OrderAdvance } from "../domain/order-advance.js";
import { OrderValidationError } from "../domain/order-validation-error.js";

@Controller("orders/:id/advances")
@UseGuards(SessionAuthGuard)
export class OrderAdvancesController {
  constructor(
    private readonly listAdvances: ListOrderAdvancesUseCase,
    private readonly recordAdvance: RecordOrderAdvanceUseCase,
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
    try {
      const advance = await this.recordAdvance.execute(orderId, readAdvanceDraft(body));
      if (advance === null) throw new NotFoundException("Pedido no encontrado");

      response.setHeader("Cache-Control", "no-store");
      return toAdvanceResponse(advance);
    } catch (error) {
      if (error instanceof OrderValidationError) throw new BadRequestException(error.message);
      throw error;
    }
  }
}

function readAdvanceDraft(body: unknown): OrderAdvanceDraft {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException("El cuerpo del anticipo no es válido.");
  }
  const { amountCop, paidDate, method } = body as Record<string, unknown>;
  return { amountCop, paidDate, method };
}

function toAdvanceResponse(advance: OrderAdvance) {
  return {
    ...advance,
    createdAt: advance.createdAt.toISOString(),
    voidedAt: advance.voidedAt?.toISOString() ?? null,
  };
}
