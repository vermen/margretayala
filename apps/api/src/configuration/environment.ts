export interface DatabaseSettings {
  user: string;
  password: string;
  connectString: string;
}

export function loadEnvironment(): void {
  try {
    process.loadEnvFile();
  } catch {
    // Sin .env local: se usan las variables del entorno.
  }
}

export function readDatabaseSettings(): DatabaseSettings {
  const user = process.env.ORACLE_APP_USER;
  const password = process.env.ORACLE_APP_PASSWORD;

  if (!user || !password) {
    throw new Error(
      "Faltan ORACLE_APP_USER y ORACLE_APP_PASSWORD. Copia apps/api/.env.example a apps/api/.env.",
    );
  }

  return {
    user,
    password,
    connectString: process.env.ORACLE_CONNECT_STRING ?? "localhost:1521/XEPDB1",
  };
}
