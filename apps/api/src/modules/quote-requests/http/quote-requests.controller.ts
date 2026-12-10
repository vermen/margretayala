import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { QuoteRequestsUseCase } from "../application/quote-requests.use-case.js";
import { QuoteRequestValidationError } from "../domain/quote-request-draft.js";

@Controller("quote-requests")
export class QuoteRequestsController {
  constructor(private readonly requests: QuoteRequestsUseCase) {}

  @Post(["", "with-measurements"])
  async submit(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      await this.requests.submit(body);
      return { received: true };
    } catch (error) {
      if (error instanceof QuoteRequestValidationError) throw new BadRequestException(error.message);
      throw error;
    }
  }

  @Get()
  @UseGuards(SessionAuthGuard)
  list(@Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    return this.requests.list();
  }

  @Get(":id")
  @UseGuards(SessionAuthGuard)
  async find(@Param("id") id: string, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    const request = await this.requests.find(id);
    if (!request) throw new NotFoundException("Solicitud no encontrada");
    return request;
  }
}
