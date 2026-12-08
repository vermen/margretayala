import { randomUUID } from "node:crypto";
import oracledb from "oracledb";
import { loadEnvironment, readDatabaseSettings } from "../configuration/environment.js";
import { normalizeEmail } from "../modules/auth/domain/staff-account.js";
import { ScryptPasswordHasher } from "../modules/auth/infrastructure/scrypt-password-hasher.js";
import { readArgument } from "./arguments.js";
import { promptHidden } from "./hidden-prompt.js";

const MIN_PASSWORD_LENGTH = 12;

async function main(): Promise<void> {
  loadEnvironment();

  const email = normalizeEmail(readArgument("email") ?? "");
  if (!email.includes("@")) {
    throw new Error("Indica el correo de la cuenta con --email=<correo>.");
  }

  const password = await resolvePassword();
  const passwordHash = await new ScryptPasswordHasher().hash(password);
  const connection = await oracledb.getConnection(readDatabaseSettings());

  try {
    await connection.execute(
      `INSERT INTO staff_accounts (id, email, password_hash)
       VALUES (:id, :email, :passwordHash)`,
      { id: randomUUID(), email, passwordHash },
      { autoCommit: true },
    );
    console.log(`Cuenta creada: ${email}`);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error(`Ya existe una cuenta con el correo ${email}.`);
    }
    throw error;
  } finally {
    await connection.close();
  }
}

async function resolvePassword(): Promise<string> {
  const fromEnvironment = process.env.STAFF_PASSWORD;
  const password = fromEnvironment ?? (await promptHidden("Contraseña: "));

  if (!fromEnvironment) {
    const confirmation = await promptHidden("Repite la contraseña: ");
    if (password !== confirmation) {
      throw new Error("Las contraseñas no coinciden.");
    }
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  }

  return password;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "errorNum" in error &&
    error.errorNum === 1
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
