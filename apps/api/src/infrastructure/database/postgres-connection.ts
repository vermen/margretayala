import { Pool } from "pg";

export type PostgresConnectionVariable = "POSTGRES_URL" | "POSTGRES_MIGRATION_URL";

export function readPostgresUrl(variable: PostgresConnectionVariable): string {
  const value = process.env[variable];
  if (!value) throw new Error(`Falta ${variable}.`);

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variable} no es una URL válida.`);
  }

  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || !url.username || url.pathname.length < 2) {
    throw new Error(`${variable} debe indicar el servidor, usuario y base PostgreSQL.`);
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const tlsModes = url.searchParams.getAll("sslmode");
  const hasUnexpectedParameter = [...url.searchParams.keys()].some((key) => !["sslmode", "channel_binding"].includes(key));
  if (hasUnexpectedParameter || (!local && (tlsModes.length !== 1 || tlsModes[0] !== "verify-full"))) {
    throw new Error(`${variable} debe verificar el certificado remoto con sslmode=verify-full y sin sustituir el servidor.`);
  }
  if (variable === "POSTGRES_MIGRATION_URL" && url.hostname.split(".")[0].endsWith("-pooler")) {
    throw new Error("Para migrar, usa la URL directa de PostgreSQL, no la del pooler.");
  }
  return value;
}

export function createPostgresPool(variable: PostgresConnectionVariable): Pool {
  const connectionString = readPostgresUrl(variable);
  return new Pool({
    connectionString,
    enableChannelBinding: new URL(connectionString).searchParams.get("channel_binding") === "require",
    max: variable === "POSTGRES_MIGRATION_URL" ? 1 : 3,
    connectionTimeoutMillis: 10_000,
  });
}
