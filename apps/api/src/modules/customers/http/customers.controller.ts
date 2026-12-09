import { Body, Controller, Get, NotFoundException, Param, Put, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { readWhatsApp } from "../../quote-requests/domain/quote-request-draft.js";
import { parseCustomerUpdate } from "../domain/customer.js";
import { OracleCustomerRepository } from "../infrastructure/oracle-customer.repository.js";
import { rethrowCustomerError } from "./customer-errors.js";

@Controller("customers")
@UseGuards(SessionAuthGuard)
export class CustomersController {
  constructor(private readonly customers: OracleCustomerRepository) {}

  @Get("by-whatsapp/:whatsapp")
  async lookup(@Param("whatsapp") whatsapp: string, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      const customer = await this.customers.findByWhatsApp(readWhatsApp(whatsapp));
      if (!customer) throw new NotFoundException("No hay una ficha para este WhatsApp.");
      return customer;
    } catch (error) {
      rethrowCustomerError(error);
    }
  }

  @Get(":id")
  async find(@Param("id") id: string, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    const customer = await this.customers.findById(id);
    if (!customer) throw new NotFoundException("Ficha no encontrada.");
    return customer;
  }

  @Put(":id")
  async update(@Param("id") id: string, @Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      await this.customers.update(id, parseCustomerUpdate(body));
      return { saved: true };
    } catch (error) {
      rethrowCustomerError(error);
    }
  }
}
