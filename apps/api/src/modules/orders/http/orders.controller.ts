import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { rethrowCustomerError } from "../../customers/http/customer-errors.js";
import { CreateOrderUseCase } from "../application/create-order.use-case.js";
import { GetOrderUseCase } from "../application/get-order.use-case.js";
import { ListRecentOrdersUseCase } from "../application/list-recent-orders.use-case.js";
import { SetConfirmedDateUseCase } from "../application/set-confirmed-date.use-case.js";
import { UpdateOrderUseCase } from "../application/update-order.use-case.js";
import { OrderValidationError } from "../domain/order-validation-error.js";
import type { Order, OrderUpdateResult } from "../domain/order.js";
import {
  type OrderResponse,
  type OrderSummaryResponse,
  parseOrderConfirmation,
  parseOrderCreation,
  parseOrderUpdate,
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
    private readonly updateOrder: UpdateOrderUseCase,
    private readonly setConfirmedDate: SetConfirmedDateUseCase,
  ) {}

  @Post()
  async create(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponse> {
    const { draft, customerChoice } = parseOrderCreation(body);
    return this.saveOrder(response, () => this.createOrder.execute(draft, customerChoice));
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

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponse> {
    return this.saveOrder(response, async () => {
      const { draft, version } = parseOrderUpdate(body);
      return this.requireUpdatedOrder(await this.updateOrder.execute(id, version, draft));
    });
  }

  @Patch(":id/confirmed-date")
  async confirmDate(
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponse> {
    return this.saveOrder(response, async () => {
      const { confirmedDate, version } = parseOrderConfirmation(body);
      return this.requireUpdatedOrder(await this.setConfirmedDate.execute(id, version, confirmedDate));
    });
  }

  private requireUpdatedOrder(result: OrderUpdateResult): Order {
    if (result.status === "not-found") {
      throw new NotFoundException("Pedido no encontrado");
    }
    if (result.status === "conflict") {
      throw new ConflictException("El pedido cambió mientras lo editabas. Consulta la versión actual.");
    }
    return result.order;
  }

  private async saveOrder(response: Response, save: () => Promise<Order>): Promise<OrderResponse> {
    try {
      const order = await save();
      response.setHeader("Cache-Control", "no-store");
      return toOrderResponse(order);
    } catch (error) {
      if (error instanceof OrderValidationError) {
        throw new BadRequestException(error.message);
      }
      rethrowCustomerError(error);
    }
  }
}
