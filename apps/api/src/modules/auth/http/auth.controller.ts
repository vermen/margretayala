import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import {
  type AuthenticatedStaff,
  type LoginCommand,
  LoginUseCase,
} from "../application/login.use-case.js";
import { LogoutUseCase } from "../application/logout.use-case.js";
import { SessionSettings } from "../application/session-settings.js";
import { VerifySessionUseCase } from "../application/verify-session.use-case.js";
import { InvalidCredentialsError } from "../domain/authentication.errors.js";
import { clearSessionCookie, readSessionToken, setSessionCookie } from "./session-cookie.js";

interface SessionResponse {
  account: AuthenticatedStaff;
  expiresAt: string;
}

@Controller("auth/session")
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly verifySessionUseCase: VerifySessionUseCase,
    private readonly settings: SessionSettings,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionResponse> {
    const command = parseLoginCommand(body);

    try {
      const result = await this.loginUseCase.execute(command);
      setSessionCookie(response, this.settings, result.token, result.expiresAt);
      response.setHeader("Cache-Control", "no-store");

      return {
        account: result.account,
        expiresAt: result.expiresAt.toISOString(),
      };
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        throw new UnauthorizedException("Credenciales inválidas");
      }
      throw error;
    }
  }

  @Get()
  async current(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ account: AuthenticatedStaff }> {
    const account = await this.verify(request);
    response.setHeader("Cache-Control", "no-store");

    return { account };
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.logoutUseCase.execute(
      readSessionToken(request, this.settings.cookieName),
    );
    clearSessionCookie(response, this.settings);
  }

  private async verify(request: Request): Promise<AuthenticatedStaff> {
    const account = await this.verifySessionUseCase.execute(
      readSessionToken(request, this.settings.cookieName),
    );

    if (!account) {
      throw new UnauthorizedException("Sesión no válida");
    }

    return account;
  }
}

function parseLoginCommand(body: unknown): LoginCommand {
  if (typeof body !== "object" || body === null) {
    throw new BadRequestException("Correo y contraseña son obligatorios");
  }

  const { email, password } = body as Record<string, unknown>;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.trim() === "" ||
    password === ""
  ) {
    throw new BadRequestException("Correo y contraseña son obligatorios");
  }

  return { email, password };
}
