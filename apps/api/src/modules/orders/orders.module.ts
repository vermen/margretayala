import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CustomersModule } from "../customers/customers.module.js";
import { CreateOrderUseCase } from "./application/create-order.use-case.js";
import { GetOrderUseCase } from "./application/get-order.use-case.js";
import { ListOrderAdvancesUseCase } from "./application/list-order-advances.use-case.js";
import { ListRecentOrdersUseCase } from "./application/list-recent-orders.use-case.js";
import { RecordOrderAdvanceUseCase } from "./application/record-order-advance.use-case.js";
import { SetConfirmedDateUseCase } from "./application/set-confirmed-date.use-case.js";
import { UpdateOrderUseCase } from "./application/update-order.use-case.js";
import { VoidOrderAdvanceUseCase } from "./application/void-order-advance.use-case.js";
import { OrderAdvanceRepository } from "./domain/order-advance.js";
import { OrderRepository } from "./domain/order.js";
import { OrderAdvancesController } from "./http/order-advances.controller.js";
import { OrdersController } from "./http/orders.controller.js";
import { OracleOrderAdvanceRepository } from "./infrastructure/oracle-order-advance.repository.js";
import { OracleOrderRepository } from "./infrastructure/oracle-order.repository.js";

@Module({
  imports: [AuthModule, CustomersModule],
  controllers: [OrdersController, OrderAdvancesController],
  providers: [
    OracleOrderRepository,
    { provide: OrderRepository, useExisting: OracleOrderRepository },
    OracleOrderAdvanceRepository,
    { provide: OrderAdvanceRepository, useExisting: OracleOrderAdvanceRepository },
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
    {
      provide: ListOrderAdvancesUseCase,
      inject: [OrderAdvanceRepository],
      useFactory: (advances: OrderAdvanceRepository) => new ListOrderAdvancesUseCase(advances),
    },
    {
      provide: RecordOrderAdvanceUseCase,
      inject: [OrderAdvanceRepository],
      useFactory: (advances: OrderAdvanceRepository) => new RecordOrderAdvanceUseCase(advances),
    },
    {
      provide: VoidOrderAdvanceUseCase,
      inject: [OrderAdvanceRepository],
      useFactory: (advances: OrderAdvanceRepository) => new VoidOrderAdvanceUseCase(advances),
    },
  ],
  exports: [OracleOrderRepository, OracleOrderAdvanceRepository],
})
export class OrdersModule {}
