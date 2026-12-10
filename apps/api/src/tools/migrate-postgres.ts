import { loadEnvironment } from "../configuration/environment.js";
import { createPostgresPool } from "../infrastructure/database/postgres-connection.js";
import { migratePostgres } from "../infrastructure/database/postgres-migrations.js";

async function main(): Promise<void> {
  loadEnvironment();
  const pool = createPostgresPool("POSTGRES_MIGRATION_URL");
  try {
    const client = await pool.connect();
    try {
      const applied = await migratePostgres({
        async execute(sql, parameters) { await client.query(sql, parameters); },
        async list(sql) { return (await client.query<{ filename: string }>(sql)).rows; },
      });
      for (const file of applied) console.log(`+ ${file}`);
      console.log("Migraciones PostgreSQL al día.");
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const code = typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
    ? ` (${error.code})`
    : "";
  console.error(`No se pudieron aplicar las migraciones PostgreSQL${code}. Revisa la URL privada y los permisos de la base.`);
  process.exitCode = 1;
});
