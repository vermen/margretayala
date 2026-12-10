import { Controller, Get, Header, ServiceUnavailableException } from "@nestjs/common";
import { SqlDatabase } from "../../infrastructure/database/sql-database.js";

@Controller("health")
export class HealthController {
  constructor(private readonly database: SqlDatabase) {}

  @Get()
  check() {
    return { status: "ok", service: "margret-api" };
  }

  @Get("ready")
  @Header("Cache-Control", "no-store")
  async checkDatabase() {
    try {
      await this.database.withConnection(async (connection) => {
        await connection.execute("SELECT id FROM orders WHERE 1 = 0");
        await connection.execute("SELECT token_hash FROM customer_sessions WHERE 1 = 0");
      });
      return { status: "ready" };
    } catch {
      throw new ServiceUnavailableException("Base de datos no disponible.");
    }
  }
}
