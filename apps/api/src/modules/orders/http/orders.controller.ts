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
import { CreateOrderUseCase } from "../application/create-order.use-case.js";
import { GetOrderUseCase } from "../application/get-order.use-case.js";
import { ListRecentOrdersUseCase } from "../application/list-recent-orders.use-case.js";
import { OrderValidationError } from "../domain/order-draft.js";
import {
  type OrderResponse,
  type OrderSummaryResponse,
  parseOrderDraft,
  toOrderResponse,
  toOrderSummaryResponse,
} from "./order-http.js";

@Controller("orders")
@UseGuards(SessionAuthGuard)
export class OrdersController {
  constructor(
    private readonly createOrder: CreateOrderUseCase,
    private readonly getOrder: GetOrderUseCase,
    private readonly listRecentOrders: ListRecentOrdersUseCase,
  ) {}

  @Post()
  async create(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponse> {
    try {
      const order = await this.createOrder.execute(parseOrderDraft(body));
      response.setHeader("Cache-Control", "no-store");

      return toOrderResponse(order);
    } catch (error) {
      if (error instanceof OrderValidationError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }

  @Get()
  async list(@Res({ passthrough: true }) response: Response): Promise<OrderSummaryResponse[]> {
    const orders = await this.listRecentOrders.execute();
    response.setHeader("Cache-Control", "no-store");
    return orders.map(toOrderSummaryResponse);
  }

  @Get(":id")
  async find(
    @Param("id") id: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponse> {
    const order = await this.getOrder.execute(id);

    if (!order) {
      throw new NotFoundException("Pedido no encontrado");
    }

    response.setHeader("Cache-Control", "no-store");

    return toOrderResponse(order);
  }
}
