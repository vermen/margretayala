import type { BindParameters, ExecuteOptions } from "oracledb";

export interface SqlConnection {
  execute<Row>(statement: string, binds?: BindParameters, options?: ExecuteOptions): Promise<{
    rows?: Row[];
    rowsAffected?: number;
  }>;
}

export abstract class SqlDatabase {
  abstract query<Row>(sql: string, binds?: BindParameters): Promise<Row[]>;
  abstract execute(sql: string, binds?: BindParameters): Promise<number>;
  abstract withConnection<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T>;
  abstract withTransaction<T>(work: (connection: SqlConnection) => Promise<T>): Promise<T>;
}
