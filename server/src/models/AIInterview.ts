import { Schema, model } from 'mongoose';

// Immutable published revisions; existing interview-prep content is separate and unreviewed.
const question = new Schema({
  questionId: { type: String, required: true }, version: { type: String, required: true },
  moduleId: { type: String, required: true }, topic: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Medium', 'Hard'], required: true },
  question: { type: String, required: true }, referenceAnswer: { type: String, required: true },
  requiredPoints: [String], optionalPoints: [String], misconceptions: [String],
  estimatedSeconds: { type: Number, required: true },
  sourceDocument: String, sourceVersion: String, page: String,
  status: { type: String, enum: ['draft', 'published', 'retired'], default: 'draft' },
  active: { type: Boolean, default: true },
  reviewedBy: String, reviewedAt: Date,
}, { timestamps: true });
question.index({ questionId: 1, version: 1 }, { unique: true });
question.index({ moduleId: 1, difficulty: 1, status: 1 });
export const InterviewBank = model('AIInterviewQuestion', question);

const interviewModule = new Schema({
  id: { type: String, required: true, unique: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  title: { type: String, required: true, trim: true, maxlength: 120 },
}, { timestamps: true });
export const InterviewModule = model('AIInterviewModule', interviewModule);

const interviewUpload = new Schema({
  fileName: { type: String, required: true, maxlength: 200 },
  fileType: { type: String, enum: ['pdf', 'json'], required: true },
  moduleId: { type: String, required: true },
  questionCount: { type: Number, required: true, min: 0 },
  uploadedBy: { type: String, required: true },
  fileId: { type: Schema.Types.ObjectId },
  contentType: { type: String },
  fileSize: { type: Number },
}, { timestamps: true });
interviewUpload.index({ createdAt: -1 });
export const InterviewUpload = model('AIInterviewUpload', interviewUpload);

const session = new Schema({
  userId: { type: String, required: true }, requestId: { type: String, required: true },
  activeKey: String,
  moduleId: String, moduleTitle: String, difficulty: String, duration: Number, bankVersion: String,
  status: { type: String, enum: ['ready', 'in_progress', 'finalizing', 'completed', 'cancelled'], default: 'ready' },
  deadline: Date, completion: String,
  // Snapshot only public prompts. References stay in immutable bank revisions.
  questions: [{ _id: false, bankId: String, questionId: String, version: String, question: String }],
  answers: [{ _id: false, questionId: String, text: String, skipped: Boolean }],
  draft: { questionId: String, text: String },
  feedback: [{ _id: false, questionId: String, text: String, status: String }],
  evaluationLease: Date, evaluationToken: String,
  guestExpiresAt: Date,
}, { timestamps: true });
session.index({ userId: 1, requestId: 1 }, { unique: true });
session.index({ activeKey: 1 }, { unique: true, sparse: true });
session.index({ userId: 1, updatedAt: -1 });
session.index({ guestExpiresAt: 1 }, { expireAfterSeconds: 0 });
export const InterviewSession = model('AIInterviewSession', session);

const guest = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});
guest.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const InterviewGuest = model('AIInterviewGuest', guest);
