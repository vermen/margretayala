import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const postgresMigrationsDirectory = fileURLToPath(new URL("../../../migrations/postgres/", import.meta.url));
const migrationLockId = 9_041_708;

export interface MigrationConnection {
  execute(sql: string, parameters?: string[]): Promise<void>;
  list(sql: string): Promise<{ filename: string }[]>;
}

export async function migratePostgres(connection: MigrationConnection, directory = postgresMigrationsDirectory) {
  const files = (await readdir(directory)).filter((file) => /^\d+_[a-z0-9_]+\.sql$/.test(file)).sort();
  if (files.length === 0) throw new Error("No se encontraron migraciones PostgreSQL.");

  await connection.execute("BEGIN");
  try {
    await connection.execute(`SELECT pg_advisory_xact_lock(${migrationLockId})`);
    await connection.execute(`CREATE TABLE IF NOT EXISTS schema_migrations (
      filename varchar(255) PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    const applied = new Set((await connection.list("SELECT filename FROM schema_migrations")).map((row) => row.filename));
    const pending = files.filter((file) => !applied.has(file));
    for (const file of pending) {
      await connection.execute(await readFile(path.join(directory, file), "utf8"));
      await connection.execute("INSERT INTO schema_migrations (filename) VALUES ($1)", [file]);
    }
    await connection.execute("COMMIT");
    return pending;
  } catch (error) {
    await connection.execute("ROLLBACK").catch(() => undefined);
    throw error;
  }
}
