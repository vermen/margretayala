import { Body, Controller, Get, NotFoundException, Param, Post, Put, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { SessionAuthGuard } from "../../auth/http/session-auth.guard.js";
import { normalizeEmail } from "../../customer-access/access-credentials.js";
import { readRecord } from "../../customers/domain/customer.js";
import { rethrowCustomerError } from "../../customers/http/customer-errors.js";
import { calendarDateInBogota } from "../../orders/domain/calendar-date.js";
import { QuoteRequestValidationError } from "../../quote-requests/domain/quote-request-draft.js";
import { getPublicationStatus, readRevision, type QuotePublication } from "../domain/quote-publication.js";
import { readQuoteTerms } from "../domain/quote.js";
import { OracleQuotePublicationRepository } from "../infrastructure/oracle-quote-publication.repository.js";
import { QuoteLinkToken } from "../infrastructure/quote-link-token.js";

@Controller("quotes/:quoteId")
@UseGuards(SessionAuthGuard)
export class QuotePublicationsController {
  constructor(private readonly publications: OracleQuotePublicationRepository, private readonly tokens: QuoteLinkToken) {}

  @Get("publication")
  async latest(@Param("quoteId") quoteId: string, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    const publication = await this.publications.latest(quoteId);
    return { publication: publication ? this.toStaffView(publication) : null, linkConfigured: this.tokens.configured };
  }

  @Post("publication")
  async publish(@Param("quoteId") quoteId: string, @Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      if (!this.tokens.configured) throw new QuoteRequestValidationError("Falta configurar la clave de enlaces privados.");
      const publication = await this.publications.publish(quoteId, readRevision(readRecord(body).revision));
      if (!publication) throw new NotFoundException("Cotización no encontrada.");
      return this.toStaffView(publication);
    } catch (error) {
      rethrowCustomerError(error);
    }
  }

  @Put("draft")
  async updateDraft(@Param("quoteId") quoteId: string, @Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    response.setHeader("Cache-Control", "no-store");
    try {
      const values = readRecord(body);
      await this.publications.updateDraft(quoteId, readRevision(values.revision), readQuoteTerms(values));
      return { saved: true };
    } catch (error) {
      rethrowCustomerError(error);
    }
  }

  @Post("publication/:version/sent")
  async sent(
    @Param("quoteId") quoteId: string,
    @Param("version") version: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader("Cache-Control", "no-store");
    try {
      await this.publications.markSent(quoteId, readRevision(Number(version)));
      return { saved: true };
    } catch (error) {
      rethrowCustomerError(error);
    }
  }

  private toStaffView({ id, quoteId: _quoteId, ...publication }: QuotePublication) {
    const expired = publication.validUntil < calendarDateInBogota(new Date());
    return { ...publication, expired, token: !expired && this.tokens.configured ? this.tokens.create(id) : null };
  }
}

@Controller("public/quotes")
export class PublicQuotesController {
  constructor(private readonly publications: OracleQuotePublicationRepository, private readonly tokens: QuoteLinkToken) {}

  @Get(":token")
  async find(@Param("token") token: string, @Res({ passthrough: true }) response: Response) {
    this.setPrivateHeaders(response);
    const publication = await this.publications.findPublic(this.requireToken(token));
    if (!publication) throw new NotFoundException("No encontramos esta cotización.");
    const status = getPublicationStatus(publication, new Date());
    const { version, validUntil, description, priceCop, advanceReportingOpen } = publication;
    if (status === "accepted") return {
      status, version, validUntil, description, priceCop, advanceReportingOpen, emailSaved: publication.emailSaved,
    };
    if (status === "available") return { status, version, validUntil, description, priceCop };
    return { status };
  }

  @Post(":token/acceptance-email")
  async saveAcceptanceEmail(
    @Param("token") token: string, @Body() body: unknown, @Res({ passthrough: true }) response: Response,
  ) {
    this.setPrivateHeaders(response);
    const id = this.requireToken(token);
    const fields = body !== null && typeof body === "object" ? body as Record<string, unknown> : {};
    const email = normalizeEmail(fields.email);
    if (!email) {
      response.status(400);
      return { status: "invalid-email" };
    }
    const status = await this.publications.saveInvitationEmail(id, email);
    if (status === "missing") throw new NotFoundException("No encontramos esta cotización.");
    if (status === "already-saved") {
      response.status(409);
      return { status };
    }
    return { status };
  }

  @Post(":token/accept")
  async accept(@Param("token") token: string, @Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    this.setPrivateHeaders(response);
    const id = this.requireToken(token);
    let email: string | null = null;
    try {
      const fields = readRecord(body);
      if (fields.confirm !== true) throw new QuoteRequestValidationError("Confirma explícitamente que aceptas la cotización.");
      const provided = fields.email;
      if (provided != null && !(typeof provided === "string" && provided.trim() === "")) {
        email = normalizeEmail(provided);
        if (!email) {
          response.status(400);
          return { status: "invalid-email" };
        }
      }
    } catch (error) {
      rethrowCustomerError(error);
    }
    const status = await this.publications.accept(id, email);
    if (status === "missing") throw new NotFoundException("No encontramos esta cotización.");
    response.status(status === "accepted" ? 200 : 409);
    return { status };
  }

  private requireToken(token: string): string {
    const id = this.tokens.verify(token);
    if (!id) throw new NotFoundException("No encontramos esta cotización.");
    return id;
  }

  private setPrivateHeaders(response: Response) {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
}
