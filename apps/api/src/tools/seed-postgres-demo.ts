import { loadEnvironment } from "../configuration/environment.js";
import { createPostgresPool } from "../infrastructure/database/postgres-connection.js";
import { demoAccounts, seedPostgresDemo } from "../infrastructure/database/postgres-demo-fixtures.js";

async function main() {
  loadEnvironment();
  const pool = createPostgresPool("POSTGRES_MIGRATION_URL");
  try {
    const client = await pool.connect();
    try {
      await seedPostgresDemo(async (sql, parameters) => { await client.query(sql, parameters); }, {
        staff: process.env.DEMO_STAFF_PASSWORD,
        customer: process.env.DEMO_CUSTOMER_PASSWORD,
      });
      console.log(`Demo lista: ${demoAccounts.staff} y ${demoAccounts.customer}. No se sobrescribieron cuentas existentes.`);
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
  console.error(`No se cargaron los datos de demo${code}. Revisa migraciones y contraseñas de prueba distintas de 12 a 128 caracteres.`);
  process.exitCode = 1;
});
