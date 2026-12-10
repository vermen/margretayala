import { Injectable, OnApplicationShutdown } from "@nestjs/common";
import oracledb, { type BindParameters, type Connection, type Pool } from "oracledb";
import { readDatabaseSettings } from "../../configuration/environment.js";
import type { SqlConnection, SqlDatabase } from "./sql-database.js";

@Injectable()
export class OracleDatabase implements OnApplicationShutdown, SqlDatabase {
  private pool?: Promise<Pool>;

  async query<Row>(sql: string, binds: BindParameters = {}): Promise<Row[]> {
    return this.withConnection(async (connection) => {
      const result = await connection.execute<Row>(sql, binds, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      });
      return result.rows ?? [];
    });
  }

  /** Reserva una conexión del pool para leer varias consultas de forma coherente. */
  async withConnection<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T> {
    const connection = await this.connection();
    try {
      return await work(connection);
    } finally {
      await connection.close();
    }
  }

  /** Ejecuta el trabajo en una sola conexión: commit si termina, rollback si falla. */
  async withTransaction<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T> {
    const connection = await this.connection();
    try {
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback().catch(() => undefined);
      throw error;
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
