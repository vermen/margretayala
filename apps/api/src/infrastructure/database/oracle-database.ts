import { Injectable, OnApplicationShutdown } from "@nestjs/common";
import oracledb, { type BindParameters, type Connection, type Pool } from "oracledb";
import { readDatabaseSettings } from "../../configuration/environment.js";

@Injectable()
export class OracleDatabase implements OnApplicationShutdown {
  private pool?: Promise<Pool>;

  async query<Row>(sql: string, binds: BindParameters = {}): Promise<Row[]> {
    const connection = await this.connection();
    try {
      const result = await connection.execute<Row>(sql, binds, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      });
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async execute(sql: string, binds: BindParameters = {}): Promise<number> {
    const connection = await this.connection();
    try {
      const result = await connection.execute(sql, binds, { autoCommit: true });
      return result.rowsAffected ?? 0;
    } finally {
      await connection.close();
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (!this.pool) {
      return;
    }

    const pool = await this.pool.catch(() => undefined);
    this.pool = undefined;

    if (pool) {
      await pool.close(10);
    }
  }

  private connection(): Promise<Connection> {
    this.pool ??= this.createPool();
    return this.pool.then((pool) => pool.getConnection());
  }

  private async createPool(): Promise<Pool> {
    const settings = readDatabaseSettings();
    return oracledb.createPool({
      user: settings.user,
      password: settings.password,
      connectString: settings.connectString,
      poolMin: 0,
      poolMax: 5,
    });
  }
}
