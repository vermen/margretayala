import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CreateOrderUseCase } from "./application/create-order.use-case.js";
import { GetOrderUseCase } from "./application/get-order.use-case.js";
import { ListRecentOrdersUseCase } from "./application/list-recent-orders.use-case.js";
import { SetConfirmedDateUseCase } from "./application/set-confirmed-date.use-case.js";
import { UpdateOrderUseCase } from "./application/update-order.use-case.js";
import { OrderRepository } from "./domain/order.js";
import { OrdersController } from "./http/orders.controller.js";
import { OracleOrderRepository } from "./infrastructure/oracle-order.repository.js";

@Module({
  imports: [AuthModule],
  controllers: [OrdersController],
  providers: [
    { provide: OrderRepository, useClass: OracleOrderRepository },
    {
      provide: CreateOrderUseCase,
      inject: [OrderRepository],
      useFactory: (orders: OrderRepository) => new CreateOrderUseCase(orders),
    },
    {
      provide: GetOrderUseCase,
      inject: [OrderRepository],
      useFactory: (orders: OrderRepository) => new GetOrderUseCase(orders),
    },
    {
      provide: ListRecentOrdersUseCase,
      inject: [OrderRepository],
      useFactory: (orders: OrderRepository) => new ListRecentOrdersUseCase(orders),
    },
    {
      provide: UpdateOrderUseCase,
      inject: [OrderRepository],
      useFactory: (orders: OrderRepository) => new UpdateOrderUseCase(orders),
    },
    {
      provide: SetConfirmedDateUseCase,
      inject: [OrderRepository],
      useFactory: (orders: OrderRepository) => new SetConfirmedDateUseCase(orders),
    },
  ],
})
export class OrdersModule {}
