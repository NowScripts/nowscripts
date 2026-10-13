import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";

const INCOMING_ID_PATTERN = /^[A-Za-z0-9._-]{8,64}$/;

/**
 * Assigns a correlation ID to every request so a user-visible failure can be traced
 * back to one server-side log line. An upstream proxy may supply `X-Request-Id`;
 * anything that is not a plain, bounded token is discarded rather than logged.
 */
export default function requestId(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.get("x-request-id");
  const id = typeof incoming === "string" && INCOMING_ID_PATTERN.test(incoming)
    ? incoming
    : randomUUID();

  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
}
