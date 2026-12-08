import { Global, Module } from "@nestjs/common";
import { OracleDatabase } from "./oracle-database.js";

@Global()
@Module({
  providers: [OracleDatabase],
  exports: [OracleDatabase],
})
export class DatabaseModule {}
