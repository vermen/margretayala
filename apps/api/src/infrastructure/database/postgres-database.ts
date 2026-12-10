import oracledb, { type BindParameters, type ExecuteOptions } from "oracledb";
import { types } from "pg";
import { createPostgresPool } from "./postgres-connection.js";
import { createPostgresStatement } from "./postgres-sql.js";
import type { SqlConnection, SqlDatabase } from "./sql-database.js";

interface PostgresResult {
  fields: { name: string; dataTypeID: number }[];
  rows: unknown[][];
  rowCount: number | null;
}

interface PostgresLease {
  query(text: string, values?: unknown[]): Promise<PostgresResult>;
  release(): void;
}

interface PostgresPool {
  connect(): Promise<PostgresLease>;
  end(): Promise<void>;
}

export class PostgresDatabase implements SqlDatabase {
  constructor(private readonly pool: PostgresPool = createRuntimePool()) {}

  query<Row>(sql: string, binds: BindParameters = {}): Promise<Row[]> {
    return this.withConnection(async (connection) => {
      const result = await connection.execute<Row>(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    });
  }

  execute(sql: string, binds: BindParameters = {}): Promise<number> {
    return this.withConnection(async (connection) => (await connection.execute(sql, binds)).rowsAffected ?? 0);
  }

  withConnection<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T> {
    return this.withLease((client) => work(new PostgresConnection(client)));
  }

  withTransaction<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T> {
    return this.withLease(async (client) => {
      await client.query("BEGIN");
      try {
        const result = await work(new PostgresConnection(client));
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
      }
    });
  }

  onApplicationShutdown(): Promise<void> {
    return this.pool.end();
  }

  private async withLease<T>(work: (client: PostgresLease) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      return await work(client);
    } finally {
      client.release();
    }
  }
}

class PostgresConnection implements SqlConnection {
  constructor(private readonly client: PostgresLease) {}

  async execute<Row>(sql: string, binds?: BindParameters, options?: ExecuteOptions) {
    const { text, values, aliases } = createPostgresStatement(sql, binds);
    const result = await this.client.query(text, values);
    const fields = result.fields.map(({ name, dataTypeID }) => ({
      key: aliases.has(name) ? name : name.toUpperCase(),
      dataTypeID,
    }));
    const rows = result.rows.map((row) => {
      const values = row.map((value, index) => adaptValue(value, fields[index].dataTypeID));
      return options?.outFormat === oracledb.OUT_FORMAT_OBJECT
        ? Object.fromEntries(fields.map(({ key }, index) => [key, values[index]]))
        : values;
    }) as Row[];
    return { rows, rowsAffected: result.rowCount ?? 0 };
  }
}

function adaptValue(value: unknown, oid: number): unknown {
  if (value === null || value === undefined) return value;
  if (oid === types.builtins.INT8 || oid === types.builtins.NUMERIC) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || Math.abs(numeric) > Number.MAX_SAFE_INTEGER) {
      throw new Error("El valor numérico está fuera del rango de la aplicación.");
    }
    return numeric;
  }
  if (oid === types.builtins.BYTEA && value instanceof Uint8Array) return Buffer.from(value);
  return value;
}

function createRuntimePool(): PostgresPool {
  const pool = createPostgresPool("POSTGRES_URL");
  pool.on("error", () => console.error("Se perdió una conexión inactiva con PostgreSQL."));
  return {
    async connect() {
      const client = await pool.connect();
      return {
        query: (text, values) => client.query({ text, values, rowMode: "array" }),
        release: () => client.release(),
      };
    },
    end: () => pool.end(),
  };
}
