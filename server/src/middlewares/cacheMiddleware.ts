import { Request, Response, NextFunction } from "express";

/**
 * Cache-Control header helper for public, high-volume read endpoints.
 * Enables CDN / reverse proxy and browser-level caching.
 * @param seconds Max-age in seconds for client / CDN cache (default: 60s)
 * @param staleWhileRevalidate Time in seconds where stale data can be served while refreshing (default: 300s)
 */
export const publicCache = (seconds: number = 60, staleWhileRevalidate: number = 300) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Only cache safe idempotent read requests
    if (req.method === "GET" || req.method === "HEAD") {
      res.setHeader(
        "Cache-Control",
        `public, max-age=${seconds}, stale-while-revalidate=${staleWhileRevalidate}`
      );
    }
    next();
  };
};
