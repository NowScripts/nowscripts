import { createHash, randomInt } from 'crypto';
import User from '../../models/user';
import { AIInterviewDailyUsage, AIInterviewVoucher } from '../../models/AIInterviewAccess';

const VOUCHER_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const VOUCHER_PATTERN = /^NS[A-Za-z0-9]{10}$/;

export type InterviewEligibility = {
  allowed: boolean;
  isAdmin: boolean;
  normalUsed: boolean;
  voucherCredits: number;
  nextAvailableAt?: string;
  reason?: 'DAILY_LIMIT_REACHED';
};

const DEFAULT_TIMEZONE = 'UTC';

function timezoneParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .formatToParts(date).reduce<Record<string, string>>((result, part) => ({ ...result, [part.type]: part.value }), {});
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), hour: Number(parts.hour), minute: Number(parts.minute), second: Number(parts.second) };
}

function normalizeTimezone(timezone?: string) {
  if (!timezone) return DEFAULT_TIMEZONE;
  try { new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format(); return timezone; }
  catch { return DEFAULT_TIMEZONE; }
}

function dayKey(date = new Date(), timezone = DEFAULT_TIMEZONE) {
  const parts = timezoneParts(date, normalizeTimezone(timezone));
  return `${parts.year.toString().padStart(4, '0')}-${parts.month.toString().padStart(2, '0')}-${parts.day.toString().padStart(2, '0')}`;
}

function nextLocalMidnight(date = new Date(), timezone = DEFAULT_TIMEZONE) {
  const zone = normalizeTimezone(timezone);
  const parts = timezoneParts(date, zone);
  const target = Date.UTC(parts.year, parts.month - 1, parts.day + 1);
  const atTarget = timezoneParts(new Date(target), zone);
  const represented = Date.UTC(atTarget.year, atTarget.month - 1, atTarget.day, atTarget.hour, atTarget.minute, atTarget.second);
  return new Date(target + target - represented).toISOString();
}

function isGuest(userId: string) {
  return userId.startsWith('interview-guest:');
}

async function isAdmin(userId: string) {
  if (isGuest(userId)) return false;
  const user = await User.findById(userId).select('role').lean();
  return user?.role === 'Admin' || user?.role === 'Super Admin';
}

async function ensureUsage(userId: string, key = dayKey()) {
  await AIInterviewDailyUsage.updateOne(
    { userId, dayKey: key },
    { $setOnInsert: { userId, dayKey: key, normalUsed: false, voucherCredits: 0 } },
    { upsert: true },
  );
  return AIInterviewDailyUsage.findOne({ userId, dayKey: key });
}

export async function getInterviewEligibility(userId: string, timezone?: string): Promise<InterviewEligibility> {
  const admin = await isAdmin(userId);
  if (admin || isGuest(userId)) return { allowed: true, isAdmin: admin, normalUsed: false, voucherCredits: 0 };

  const key = dayKey(new Date(), timezone);
  const usage = await AIInterviewDailyUsage.findOne({ userId, dayKey: key }).lean();
  const normalUsed = usage?.normalUsed === true;
  const voucherCredits = usage?.voucherCredits ?? 0;
  if (!normalUsed || voucherCredits > 0) return { allowed: true, isAdmin: false, normalUsed, voucherCredits };
  return { allowed: false, isAdmin: false, normalUsed, voucherCredits, reason: 'DAILY_LIMIT_REACHED', nextAvailableAt: nextLocalMidnight(new Date(), timezone) };
}

export async function claimInterviewAccess(userId: string, timezone?: string) {
  const admin = await isAdmin(userId);
  if (admin || isGuest(userId)) return { unrestricted: true, kind: 'unrestricted' as const };

  const key = dayKey(new Date(), timezone);
  await ensureUsage(userId, key);
  const usage = await AIInterviewDailyUsage.findOneAndUpdate(
    { userId, dayKey: key, $or: [{ normalUsed: { $ne: true } }, { voucherCredits: { $gt: 0 } }] },
    [{ $set: {
      normalUsed: { $cond: [{ $ne: [{ $ifNull: ['$normalUsed', false] }, true] }, true, { $ifNull: ['$normalUsed', false] }] },
      voucherCredits: { $cond: [{ $ne: [{ $ifNull: ['$normalUsed', false] }, true] }, { $ifNull: ['$voucherCredits', 0] }, { $subtract: [{ $ifNull: ['$voucherCredits', 0] }, 1] }] },
    } }],
    { new: true },
  );
  if (!usage) return { unrestricted: false, kind: 'blocked' as const };
  return { unrestricted: false, kind: usage.normalUsed && usage.voucherCredits > 0 ? 'normal' as const : usage.normalUsed ? 'voucher' as const : 'normal' as const };
}

function voucherHash(code: string) {
  return createHash('sha256').update(code.toUpperCase()).digest('hex');
}

function generateCode() {
  let code = 'NS';
  for (let index = 0; index < 10; index += 1) code += VOUCHER_ALPHABET[randomInt(VOUCHER_ALPHABET.length)];
  return code;
}

export async function createVoucher(createdBy: string) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try { return await AIInterviewVoucher.create({ code: generateCode(), createdBy }); } catch (error: any) { if (error.code !== 11000) throw error; }
  }
  throw new Error('Could not generate a unique voucher.');
}

export async function redeemVoucher(userId: string, rawCode: unknown, timezone?: string) {
  if (typeof rawCode !== 'string' || !VOUCHER_PATTERN.test(rawCode.trim())) throw Object.assign(new Error('Enter a valid voucher code.'), { status: 400 });
  const code = rawCode.trim();
  const now = new Date();
  const voucher = await AIInterviewVoucher.findOneAndUpdate(
    { code, status: 'ACTIVE', $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: now } }] },
    { $set: { status: 'USED', usedBy: userId, usedAt: now } },
    { new: true },
  );
  if (!voucher) throw Object.assign(new Error('This voucher is invalid, expired, revoked, or already used.'), { status: 400 });
  const key = dayKey(new Date(), timezone);
  await ensureUsage(userId, key);
  await AIInterviewDailyUsage.updateOne({ userId, dayKey: key }, { $inc: { voucherCredits: 1 } });
  return voucher;
}

export function serializeVoucher(voucher: any) {
  return { id: String(voucher._id), code: voucher.code, status: voucher.status, createdBy: voucher.createdBy,
    createdAt: voucher.createdAt, usedBy: voucher.usedBy, usedAt: voucher.usedAt, expiresAt: voucher.expiresAt, purpose: voucher.purpose };
}
