import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import oracledb, { type Connection } from "oracledb";
import { loadEnvironment, readDatabaseSettings } from "../configuration/environment.js";

const MIGRATIONS_DIRECTORY = fileURLToPath(new URL("../../migrations/", import.meta.url));

async function main(): Promise<void> {
  loadEnvironment();

  const connection = await oracledb.getConnection(readDatabaseSettings());

  try {
    await ensureMigrationsTable(connection);
    const applied = await readAppliedMigrations(connection);
    const files = (await readdir(MIGRATIONS_DIRECTORY))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`= ${file}`);
        continue;
      }

      await applyMigration(connection, file);
      console.log(`+ ${file}`);
    }

    console.log("Migraciones al día.");
  } finally {
    await connection.close();
  }
}

async function ensureMigrationsTable(connection: Connection): Promise<void> {
  const existing = await connection.execute(
    `SELECT 1 FROM user_tables WHERE table_name = 'SCHEMA_MIGRATIONS'`,
  );

  if (existing.rows && existing.rows.length > 0) {
    return;
  }

  await connection.execute(
    `CREATE TABLE schema_migrations (
       filename VARCHAR2(255) NOT NULL,
       applied_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
       CONSTRAINT schema_migrations_pk PRIMARY KEY (filename)
     )`,
  );
}

async function readAppliedMigrations(connection: Connection): Promise<Set<string>> {
  const result = await connection.execute<[string]>(
    `SELECT filename FROM schema_migrations`,
  );

  return new Set((result.rows ?? []).map(([filename]) => filename));
}

async function applyMigration(connection: Connection, file: string): Promise<void> {
  const sql = await readFile(path.join(MIGRATIONS_DIRECTORY, file), "utf8");

  for (const statement of splitStatements(sql)) {
    await connection.execute(statement);
  }

  await connection.execute(
    `INSERT INTO schema_migrations (filename) VALUES (:filename)`,
    { filename: file },
    { autoCommit: true },
  );
}

function splitStatements(sql: string): string[] {
  return sql
    .split(/\r?\n/)
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n")
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
