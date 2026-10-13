import { NextFunction, Request, Response } from "express";
import ServerError from "../utils/ServerError";
import { logEvent, redact } from "../utils/log";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err.message == "jwt expired")
    return res.status(401).send({ message: "UnAuthorized, JWT Expired" });

  const isServerError = err instanceof ServerError;
  const statusCode = isServerError ? err.statusCode : 500;
  const code = isServerError ? err.code : "INTERNAL_ERROR";

  // The cause is recorded server-side; the response only carries a safe message.
  logEvent(statusCode >= 500 ? "error" : "info", "http.error", {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
    status: statusCode,
    code: code ?? "INTERNAL_ERROR",
    reason: redact(err.message),
  });

  // Controllers that set a 4xx status before throwing are deliberately reporting
  // that message. An unexpected failure must not echo internal text (driver
  // errors, provider responses, host names) back to the client.
  const controllerReportedStatus = res.statusCode >= 400 && res.statusCode < 500;
  const clientMessage = isServerError || controllerReportedStatus
    ? err.message
    : "Something went wrong. Please try again.";

  res.status(statusCode).send({
    message: clientMessage,
    ...(code ? { code } : {}),
    ...(req.requestId ? { requestId: req.requestId } : {}),
  });
};
