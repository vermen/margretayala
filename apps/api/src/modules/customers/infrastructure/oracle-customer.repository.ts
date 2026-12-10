import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import oracledb from "oracledb";
import { SqlDatabase, type SqlConnection as Connection } from "../../../infrastructure/database/sql-database.js";
import { type Customer, CustomerConflictError, type CustomerSelection } from "../domain/customer.js";

const columns = `id AS "id", name AS "name", whatsapp AS "whatsapp", version AS "version",
  bust_cm AS "bustCm", waist_cm AS "waistCm", hip_cm AS "hipCm"`;

@Injectable()
export class OracleCustomerRepository {
  constructor(private readonly database: SqlDatabase) {}

  async findByWhatsApp(whatsapp: string): Promise<Customer | null> {
    const [customer] = await this.database.query<Customer>(
      `SELECT ${columns} FROM customers WHERE whatsapp = :whatsapp`, { whatsapp },
    );
    return customer ?? null;
  }

  async findById(id: string): Promise<Customer | null> {
    const [customer] = await this.database.query<Customer>(`SELECT ${columns} FROM customers WHERE id = :id`, { id });
    return customer ?? null;
  }

  async selectForTransaction(connection: Connection, selection: CustomerSelection): Promise<Customer> {
    const { choice, whatsapp, name } = selection;
    if (choice === "new") {
      const id = randomUUID();
      await this.handleContactConflict(() => connection.execute(
        "INSERT INTO customers (id, name, whatsapp) VALUES (:id, :name, :whatsapp)", { id, name, whatsapp },
      ));
      return { id, name, whatsapp, version: 1, bustCm: null, waistCm: null, hipCm: null };
    }
    const result = await connection.execute<Customer>(
      `SELECT ${columns} FROM customers WHERE id = :id AND whatsapp = :whatsapp FOR UPDATE`,
      { id: choice, whatsapp },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    const customer = result.rows?.[0];
    if (!customer) throw new CustomerConflictError("La ficha no coincide con el WhatsApp actual. Busca y confirma la ficha de nuevo.");
    return customer;
  }

  async update(id: string, customer: Omit<Customer, "id">): Promise<void> {
    const affected = await this.handleContactConflict(() => this.database.execute(
      `UPDATE customers
          SET name = :name, whatsapp = :whatsapp, bust_cm = :bustCm, waist_cm = :waistCm,
              hip_cm = :hipCm, version = version + 1
        WHERE id = :id AND version = :version`,
      { id, ...customer },
    ));
    if (affected !== 1) throw new CustomerConflictError("La ficha cambió. Recarga la página antes de guardar.");
  }

  private async handleContactConflict<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof Error && (/CUSTOMERS_WHATSAPP_UQ/i.test(error.message)
        || ("constraint" in error && error.constraint === "customers_whatsapp_uq"))) {
        throw new CustomerConflictError("Ya existe una ficha para este WhatsApp. Búscala y confirma la vinculación.");
      }
      throw error;
    }
  }
}
