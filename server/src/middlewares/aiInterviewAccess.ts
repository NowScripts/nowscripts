import { Request, Response, NextFunction } from 'express';
import { createHash, randomBytes } from 'crypto';
import isAuthenticated from './auth';
import { InterviewGuest } from '../models/AIInterview';

export function guestDevelopmentEnabled(environment = process.env) {
  return environment.AI_INTERVIEW_LOCAL_GUEST === 'true'
    && environment.NODE_ENV === 'development'
    && environment.DEV !== 'false' && environment.DEV !== '0';
}
const loopback = (host: string) => ['localhost', '127.0.0.1', '::1', '[::1]', '::ffff:127.0.0.1'].includes(host);
export function localGuestAllowed(req: Request) {
  if (!guestDevelopmentEnabled() || !loopback(req.socket.remoteAddress || '')) return false;
  try {
    // Do not trust forwarded host/address headers or reverse-proxy loopback hops.
    if (req.headers['x-forwarded-for'] || req.headers['forwarded']) return false;
    if (!loopback(new URL(`http://${req.headers.host}`).hostname)) return false;
    const origin = req.headers.origin;
    if (origin && (!['http:', 'https:'].includes(new URL(origin).protocol) || !loopback(new URL(origin).hostname))) return false;
    return true;
  } catch { return false; }
}
export const guestDigest = (token: string) => createHash('sha256').update(token).digest('hex');

export async function createInterviewGuest(req: Request, res: Response, next: NextFunction) {
  if (!localGuestAllowed(req)) return res.status(403).json({ message: 'Local guest testing is disabled for this request.' });
  try {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    await InterviewGuest.create({ tokenHash: guestDigest(token), expiresAt });
    res.json({ token, expiresAt });
  } catch (error) { next(error); }
}

export function interviewAccess(req: Request, res: Response, next: NextFunction) {
  // Real credentials always use normal auth; invalid auth never falls back to guest.
  // Content management is never accessible via guest credentials.
  if (req.headers.authorization || /^\/bank(?:\/|$)/i.test(req.path)) return isAuthenticated(req, res, next);
  if (!localGuestAllowed(req)) return isAuthenticated(req, res, next);
  const token = req.headers['x-interview-guest'];
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(401).json({ message: 'Start a local guest session to test AI Interview.' });
  }
  InterviewGuest.findOne({ tokenHash: guestDigest(token), expiresAt: { $gt: new Date() } }).lean().then(guest => {
    if (!guest) return res.status(401).json({ message: 'Local guest session expired. Reload to start a new guest session.' });
    // This is an interview-only owner namespace, not an authenticated user account.
    req.userId = `interview-guest:${guest._id}`;
    res.locals.interviewGuestExpiresAt = guest.expiresAt;
    next();
  }).catch(next);
}
