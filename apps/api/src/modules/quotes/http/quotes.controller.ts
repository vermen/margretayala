import { Body, Controller, Get, NotFoundException, Param, Post, Query, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { rethrowCustomerError } from "../../customers/http/customer-errors.js";
import { parseQuoteDraft } from "../domain/quote.js";
import { OracleQuoteRepository } from "../infrastructure/oracle-quote.repository.js";

@Controller("quotes")
@UseGuards(SessionAuthGuard)
export class QuotesController {
  constructor(private readonly quotes: OracleQuoteRepository) {}

  @Post()
  async create(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      return { id: await this.quotes.create(parseQuoteDraft(body)) };
    } catch (error) {
      rethrowCustomerError(error);
    }
  }

  @Get()
  list(
    @Res({ passthrough: true }) response: Response,
    @Query("orderId") orderId?: string,
    @Query("requestId") requestId?: string,
  ) {
    response.setHeader("Cache-Control", "no-store");
    return this.quotes.list({ orderId, requestId });
  }

  @Get(":id")
  async find(@Param("id") id: string, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    const quote = await this.quotes.findById(id);
    if (!quote) throw new NotFoundException("Cotización no encontrada.");
    return quote;
  }
}
