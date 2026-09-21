import { Request, Response, NextFunction } from "express";
import env from "../utils/envalid";
import jwt from "jsonwebtoken";
import User from "../models/user";

export interface JWTPayload {
  _id: string;
  iat: number;
}

function isValidUserId(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
}

function getBearerToken(req: Request): string | null {
  const authorization = req.headers.authorization;

  if (typeof authorization !== "string") return null;

  const match = authorization.trim().match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

function getVerifiedUserId(token: string): string | null {
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (typeof decoded !== "object" || decoded === null) {
    return null;
  }

  return isValidUserId(decoded._id) ? decoded._id : null;
}

const isAuthenticated = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = getBearerToken(req);

  if (!token) {
    res.status(401).json({
      message: "Authentication required. Please sign in.",
    });
    return;
  }

  let userId: string | null;

  try {
    userId = getVerifiedUserId(token);
  } catch {
    res.status(401).json({
      message: "Invalid or expired session. Please sign in again.",
    });
    return;
  }

  if (!userId) {
    res.status(401).json({
      message: "Invalid user session. Please sign in again.",
    });
    return;
  }

  req.userId = userId;
  next();
};

export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = getBearerToken(req);

  if (token) {
    try {
      const userId = getVerifiedUserId(token);

      if (userId) {
        req.userId = userId;
      }
    } catch {
      // Optional authentication allows anonymous access
      // when the supplied token is invalid or expired.
    }
  }

  next();
};

export const adminGuard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!isValidUserId(req.userId)) {
    res.status(401).json({
      message: "Authentication required. Please sign in again.",
    });
    return;
  }

  try {
    const user = await User.findById(req.userId).select("role");

    if (!user) {
      res.status(401).json({
        message: "User no longer exists. Please sign in again.",
      });
      return;
    }

    if (user.role !== "Admin" && user.role !== "Super Admin") {
      res.status(403).json({
        message: "Admin access required.",
      });
      return;
    }
  } catch (error) {
    next(error);
    return;
  }

  next();
};

export const superAdminGuard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!isValidUserId(req.userId)) {
    res.status(401).json({
      message: "Authentication required. Please sign in again.",
    });
    return;
  }

  try {
    const user = await User.findById(req.userId).select("role");

    if (!user) {
      res.status(401).json({
        message: "User no longer exists. Please sign in again.",
      });
      return;
    }

    if (user.role !== "Super Admin") {
      res.status(403).json({
        message: "Super Admin access required.",
      });
      return;
    }
  } catch (error) {
    next(error);
    return;
  }

  next();
};

export default isAuthenticated;