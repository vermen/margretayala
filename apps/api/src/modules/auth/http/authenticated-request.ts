import type { Request } from "express";
import type { AuthenticatedStaff } from "../application/login.use-case.js";

export interface AuthenticatedRequest extends Request {
  staffAccount?: AuthenticatedStaff;
}
