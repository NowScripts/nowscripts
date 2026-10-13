import { NextFunction, Request, Response } from "express";
import { logEvent } from "../utils/log";

/**
 * Request completion log. Emits one structured line carrying the correlation ID so an
 * auth failure reported by a user can be matched to its mail/DB log entries.
 * Request bodies are never logged.
 */
const logger = (req: Request, res: Response, next: NextFunction) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    logEvent("info", "http.request", {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
};

export default logger;
