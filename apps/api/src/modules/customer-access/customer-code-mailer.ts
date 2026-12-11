import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Injectable, ServiceUnavailableException } from "@nestjs/common";

@Injectable()
export class CustomerCodeMailer {
  secret(): string {
    const secret = process.env.CUSTOMER_ACCESS_SECRET;
    if (!secret || secret.length < 32 || !this.isAvailable()) {
      throw new ServiceUnavailableException("El correo de Mis pedidos no está habilitado.");
    }
    return secret;
  }

  deliveryReady(): boolean {
    return (process.env.CUSTOMER_ACCESS_SECRET?.length ?? 0) >= 32 && this.isAvailable();
  }

  async send(email: string, code: string): Promise<void> {
    const directory = this.localOutbox();
    if (directory) {
      await writeFile(join(directory, `${randomUUID()}.json`), JSON.stringify({ email, code }), {
        flag: "wx",
        mode: 0o600,
      });
      return;
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.CUSTOMER_EMAIL_API_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "margret-ayala-customer-access/1.0",
      },
      body: JSON.stringify({
        from: process.env.CUSTOMER_EMAIL_FROM,
        to: [email],
        subject: "Tu código para Mis pedidos · Margret Ayala",
        text: `Tu código es ${code}. Vence en 10 minutos. No lo compartas. Si no lo solicitaste, ignora este mensaje.`,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error("No se pudo enviar el código.");
  }

  private isAvailable(): boolean {
    return Boolean(this.localOutbox() || (process.env.CUSTOMER_EMAIL_API_KEY && process.env.CUSTOMER_EMAIL_FROM));
  }

  private localOutbox(): string | undefined {
    return process.env.NODE_ENV === "production" ? undefined : process.env.CUSTOMER_EMAIL_TEST_OUTBOX;
  }
}
