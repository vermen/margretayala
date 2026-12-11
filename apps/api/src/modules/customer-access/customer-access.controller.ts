import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, Header, HttpCode, Param, Patch, Post, Req,
  UnauthorizedException, UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { SessionAuthGuard } from "../auth/http/session-auth.guard.js";
import { isAccessCode, isAccessToken, isCustomerPassword, normalizeEmail } from "./access-credentials.js";
import { CustomerAccessService } from "./customer-access.service.js";
import { CustomerOrdersService } from "./customer-orders.service.js";

@Controller("customer-access")
export class CustomerAccessController {
  constructor(private readonly access: CustomerAccessService, private readonly orders: CustomerOrdersService) {}

  @Post("codes")
  @HttpCode(204)
  @Header("Cache-Control", "no-store")
  async requestCode(@Body() body: unknown) {
    await this.access.requestCode(readLinkToken(readFields(body)));
  }

  @Post("session")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async signIn(@Body() body: unknown) {
    const fields = readFields(body);
    const email = normalizeEmail(fields.email);
    if (!email || !isCustomerPassword(fields.password)) {
      throw new UnauthorizedException("Correo o contraseña no válidos.");
    }
    const session = await this.access.signIn(email, fields.password);
    if (!session) throw new UnauthorizedException("Correo o contraseña no válidos.");
    return session;
  }

  @Post("complete-link")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async completeLink(@Body() body: unknown) {
    const fields = readFields(body);
    const token = readLinkToken(fields);
    if (!isAccessCode(fields.code)) throw new BadRequestException("Introduce un código de seis dígitos.");
    if (!isCustomerPassword(fields.password)) {
      throw new BadRequestException("La contraseña debe tener entre 12 y 128 caracteres.");
    }
    const session = await this.access.completeLink(token, fields.code, fields.password);
    if (!session) throw new UnauthorizedException("Código o enlace no válido.");
    return session;
  }

  @Delete("session")
  @HttpCode(204)
  async signOut(@Req() request: Request) {
    await this.access.signOut(readBearer(request));
  }

  @Get("orders")
  @Header("Cache-Control", "private, no-store")
  list(@Req() request: Request) {
    return this.orders.view(readBearer(request));
  }

  @Get("orders/:orderId")
  @Header("Cache-Control", "private, no-store")
  detail(@Req() request: Request, @Param("orderId") orderId: string) {
    return this.orders.view(readBearer(request), readId(orderId));
  }

  @Get("profile")
  @Header("Cache-Control", "private, no-store")
  profile(@Req() request: Request) {
    return this.access.profile(readBearer(request));
  }

  @Patch("profile")
  @Header("Cache-Control", "private, no-store")
  async updateProfile(@Req() request: Request, @Body() body: unknown) {
    const result = await this.access.updateProfile(readBearer(request), readFields(body));
    if (result.status === "unauthorized") throw new UnauthorizedException("Sesión no válida.");
    if (result.status === "conflict") {
      throw new ConflictException("Tus datos cambiaron en otra pestaña. Recarga antes de guardar.");
    }
    if (result.status === "whatsapp-in-use") {
      throw new ConflictException("Ese WhatsApp ya está registrado en otra ficha. Escríbenos si necesitas corregirlo.");
    }
    return result.profile;
  }

  @Post("password")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async changePassword(@Req() request: Request, @Body() body: unknown) {
    const fields = readFields(body);
    const result = await this.access.changePassword(readBearer(request), fields.currentPassword, fields.password);
    if (result.status === "unauthorized") throw new UnauthorizedException("Sesión no válida.");
    if (result.status === "invalid-current") throw new BadRequestException("La contraseña actual no es correcta.");
    return { updated: true };
  }
}

@Controller("staff/customer-access")
@UseGuards(SessionAuthGuard)
export class StaffCustomerAccessController {
  constructor(private readonly access: CustomerAccessService) {}

  @Get(":customerId")
  @Header("Cache-Control", "private, no-store")
  status(@Param("customerId") customerId: string) {
    return this.access.status(readId(customerId));
  }

  @Get("invite/:orderId")
  @Header("Cache-Control", "private, no-store")
  invitationStatus(@Param("orderId") orderId: string) {
    return this.access.invitationStatus(readId(orderId));
  }

  @Post("invite/:orderId")
  @Header("Cache-Control", "private, no-store")
  invite(@Param("orderId") orderId: string, @Body() body: unknown) {
    if (readFields(body).confirmed !== true) {
      throw new BadRequestException("Verifica que el correo registrado corresponda al titular antes de continuar.");
    }
    return this.access.invite(readId(orderId));
  }

  @Post("recover/:customerId")
  @Header("Cache-Control", "private, no-store")
  recover(@Param("customerId") customerId: string, @Body() body: unknown) {
    return this.access.recover(readId(customerId), confirmedEmail(body));
  }

  @Delete(":customerId/link")
  async revoke(@Param("customerId") customerId: string) {
    await this.access.revoke(readId(customerId));
    return { revoked: true };
  }
}

function readLinkToken(fields: Record<string, unknown>): string {
  if (!isAccessToken(fields.token)) throw new BadRequestException("Enlace no válido.");
  return fields.token;
}

function confirmedEmail(value: unknown): string {
  const fields = readFields(value);
  const email = normalizeEmail(fields.email);
  if (!email || fields.confirmed !== true) {
    throw new BadRequestException("Confirma al titular y el correo acordado antes de continuar.");
  }
  return email;
}

function readFields(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

function readBearer(request: Request): string {
  const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!isAccessToken(token)) throw new UnauthorizedException("Sesión no válida.");
  return token;
}

function readId(value: string): string {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new BadRequestException("Identificador no válido.");
  }
  return value;
}
