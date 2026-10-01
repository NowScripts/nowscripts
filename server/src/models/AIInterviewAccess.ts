import { Schema, model } from 'mongoose';

const dailyUsage = new Schema({
  userId: { type: String, required: true },
  dayKey: { type: String, required: true },
  normalUsed: { type: Boolean, default: false },
  voucherCredits: { type: Number, default: 0, min: 0 },
}, { timestamps: true });
dailyUsage.index({ userId: 1, dayKey: 1 }, { unique: true });

export const AIInterviewDailyUsage = model('AIInterviewDailyUsage', dailyUsage);

const voucher = new Schema({
  code: { type: String, required: true, unique: true, match: /^NS[A-Za-z0-9]{10}$/ },
  status: { type: String, enum: ['ACTIVE', 'USED', 'EXPIRED', 'REVOKED'], default: 'ACTIVE' },
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  usedBy: String,
  usedAt: Date,
  expiresAt: Date,
  purpose: { type: String, default: 'Second AI interview' },
});
voucher.index({ status: 1, expiresAt: 1 });
voucher.index({ createdAt: -1 });

export const AIInterviewVoucher = model('AIInterviewVoucher', voucher);
