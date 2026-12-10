import { Global, Module } from "@nestjs/common";
import { OracleDatabase } from "./oracle-database.js";
import { PostgresDatabase } from "./postgres-database.js";
import { SqlDatabase } from "./sql-database.js";

function selectDatabase(): SqlDatabase {
  const provider = process.env.DATABASE_PROVIDER ?? "oracle";
  if (provider === "oracle") return new OracleDatabase();
  if (provider === "postgres") return new PostgresDatabase();
  throw new Error("DATABASE_PROVIDER debe ser oracle o postgres.");
}

@Global()
@Module({
  providers: [{ provide: SqlDatabase, useFactory: selectDatabase }],
  exports: [SqlDatabase],
})
export class DatabaseModule {}
