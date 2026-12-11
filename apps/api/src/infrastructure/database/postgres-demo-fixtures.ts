import { ScryptPasswordHasher } from "../../modules/auth/infrastructure/scrypt-password-hasher.js";
import { isCustomerPassword } from "../../modules/customer-access/access-credentials.js";

export const demoAccounts = {
  staff: "operaciones-demo@example.test",
  customer: "luis-demo@example.test",
} as const;

const ids = {
  staff: "a7118cef-c927-4dba-bb6f-75900755f012",
  customer: "3aa33e43-9319-4d39-844c-e392f55795f2",
  order: "d6fbf437-b90f-4db0-a7f1-650663d647a1",
  advance: "42ef2cb4-46e7-4f59-9655-07f96883a335",
  quote: "484b51bf-7d1a-413f-b05d-b27a3ffb27ad",
  publication: "082a11a3-4d5b-4f85-b0ac-e668c96aa49f",
} as const;

export async function seedPostgresDemo(
  execute: (sql: string, parameters?: string[]) => Promise<void>,
  passwords: { staff?: string; customer?: string },
) {
  if (!isCustomerPassword(passwords.staff) || !isCustomerPassword(passwords.customer)) {
    throw new Error("Define contraseñas de demo de 12 a 128 caracteres para Operación y Luis.");
  }
  if (passwords.staff === passwords.customer) throw new Error("Usa contraseñas distintas para Operación y Luis.");

  const hasher = new ScryptPasswordHasher();
  const [staffHash, customerHash] = await Promise.all([hasher.hash(passwords.staff), hasher.hash(passwords.customer)]);

  await execute("BEGIN");
  try {
    await execute(`INSERT INTO staff_accounts (id, email, password_hash)
      VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`, [ids.staff, demoAccounts.staff, staffHash]);
    await execute(`INSERT INTO customers (id, name, whatsapp) VALUES ($1, 'Luis', '+573000000000')
      ON CONFLICT (id) DO NOTHING`, [ids.customer]);
    await execute(`INSERT INTO orders (id, customer_id, customer_name, customer_email, source, confirmed_date)
      VALUES ($1, $2, 'Luis', $3, 'other', to_char(CURRENT_DATE + 14, 'YYYY-MM-DD'))
      ON CONFLICT (id) DO NOTHING`, [ids.order, ids.customer, demoAccounts.customer]);
    await execute(`INSERT INTO order_items (order_id, position, description, quantity)
      VALUES ($1, 1, 'Camisa a medida', 1) ON CONFLICT (order_id, position) DO NOTHING`, [ids.order]);
    await execute(`INSERT INTO order_advances (id, order_id, amount_cop, paid_date, method)
      VALUES ($1, $2, 40000, to_char(CURRENT_DATE, 'YYYY-MM-DD'), 'cash')
      ON CONFLICT (id) DO NOTHING`, [ids.advance, ids.order]);
    await execute(`INSERT INTO quotes (id, customer_id, order_id, description, price_cop, valid_until, measurement_source)
      VALUES ($1, $2, $3, 'Camisa a medida', 150000, '2099-12-31', 'none')
      ON CONFLICT (id) DO NOTHING`, [ids.quote, ids.customer, ids.order]);
    await execute(`INSERT INTO quote_publications (id, quote_id, version, draft_version, whatsapp,
      description, price_cop, valid_until, measurement_source)
      VALUES ($1, $2, 1, 1, '+573000000000', 'Camisa a medida', 150000, '2099-12-31', 'none')
      ON CONFLICT (id) DO NOTHING`, [ids.publication, ids.quote]);
    await execute(`INSERT INTO quote_acceptances (quote_id, publication_id, order_id, invitation_email)
      VALUES ($1, $2, $3, $4) ON CONFLICT (quote_id) DO NOTHING`,
    [ids.quote, ids.publication, ids.order, demoAccounts.customer]);
    await execute(`INSERT INTO customer_accounts (customer_id, email, invited_order_id, password_hash)
      VALUES ($1, $2, $3, $4) ON CONFLICT (customer_id) DO NOTHING`,
    [ids.customer, demoAccounts.customer, ids.order, customerHash]);
    await execute("COMMIT");
  } catch (error) {
    await execute("ROLLBACK").catch(() => undefined);
    throw error;
  }
}
