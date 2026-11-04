import express, { Request, Response, NextFunction } from 'express';
import mongoose, { isValidObjectId } from 'mongoose';
import { randomUUID, createHash } from 'crypto';
import { adminGuard } from '../middlewares/auth';
import { InterviewBank, InterviewModule, InterviewSession, InterviewUpload } from '../models/AIInterview';
import { interviewCatalog } from '../services/ai/interviewCatalog';
import { bankFields, bankProblems } from '../services/ai/interviewBankValidation';
import { validSetup, selectQuestions, publicSession } from '../services/ai/interviewLogic';
import { evaluateAnswer, evaluatorConfigured } from '../services/ai/interviewEvaluator';
import { createInterviewGuest, interviewAccess, localGuestAllowed } from '../middlewares/aiInterviewAccess';
import { AIInterviewVoucher } from '../models/AIInterviewAccess';
import { createVoucher, getInterviewEligibility, claimInterviewAccess, redeemVoucher, serializeVoucher } from '../services/ai/interviewAccess';

const router = express.Router();
const fail = (message: string, status = 400): never => { throw Object.assign(new Error(message), { status }); };
const wrap = (fn: (req: Request, res: Response) => Promise<any>) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};
const requestTimezone = (req: Request) => typeof req.headers['x-client-timezone'] === 'string' ? req.headers['x-client-timezone'] : undefined;
const getInterviewModules = async () => {
  const custom = await InterviewModule.find().sort({ title: 1 }).lean();
  const customIds = new Set(custom.map(module => module.id));
  return [...interviewCatalog.filter(module => !customIds.has(module.id)), ...custom.map(({ id, title }) => ({ id, title }))];
};
router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (Buffer.byteLength(JSON.stringify(req.body || {})) > 180000) return res.status(413).json({ message: 'Interview payload too large.' });
  next();
});
router.get('/access', (req, res) => res.json({ localGuestEnabled: localGuestAllowed(req) }));
router.post('/guest', createInterviewGuest);
router.use(interviewAccess);
const owned = async (req: Request) => {
  if (!isValidObjectId(req.params.id)) fail('Session not found.', 404);
  const session = await InterviewSession.findOne({ _id: req.params.id, userId: req.userId });
  if (!session) return fail('Session not found.', 404);
  return session;
};
async function expire(s: any) {
  if (s.status === 'in_progress' && s.deadline && +s.deadline <= Date.now()) {
    await InterviewSession.updateOne({ _id: s._id, status: 'in_progress' }, { $set: { status: 'finalizing', completion: 'Time expired' } });
    return (await InterviewSession.findById(s._id))!;
  }
  return s;
}
router.get('/catalog', wrap(async (_req, res) => {
  const counts = await InterviewBank.aggregate([{ $match: { status: 'published', active: { $ne: false } } },
    { $group: { _id: { moduleId: '$moduleId', difficulty: '$difficulty' }, count: { $sum: 1 } } }]);
  const modules = await getInterviewModules();
  res.json({ modules: modules.map(m => ({ ...m, difficulties: counts.filter(c => c._id.moduleId === m.id).map(c => c._id.difficulty) })), evaluatorReady: evaluatorConfigured() });
}));
router.get('/eligibility', wrap(async (req, res) => {
  res.json(await getInterviewEligibility(req.userId, requestTimezone(req)));
}));
router.get('/sessions', wrap(async (req, res) => {
  const sessions = await InterviewSession.find({ userId: req.userId }).sort({ updatedAt: -1 }).limit(10);
  res.json({ sessions: sessions.map(publicSession) });
}));
router.post('/sessions', wrap(async (req, res) => {
  const { moduleId, duration, difficulty, requestId } = req.body;
  const module = (await getInterviewModules()).find(m => m.id === moduleId);
  if (!module || !validSetup(duration, difficulty) || typeof requestId !== 'string' || !/^[\w-]{16,80}$/.test(requestId)) fail('Invalid interview setup.');
  const existing = await InterviewSession.findOne({ userId: req.userId, $or: [{ requestId }, { activeKey: req.userId }] });
  if (existing) {
    if (existing.moduleId !== moduleId || existing.duration !== duration || existing.difficulty !== difficulty) fail('An interview with different settings already exists. Resume or cancel that setup before starting another.', 409);
    return res.json(publicSession(await expire(existing)));
  }
  const bank = await InterviewBank.find({ moduleId, difficulty, status: 'published', active: { $ne: false } })
    .select('_id questionId version question topic estimatedSeconds').sort({ updatedAt: -1 }).limit(2000).lean();
  const history = await InterviewSession.find({ userId: req.userId, moduleId }).sort({ createdAt: -1 }).limit(3).select('questions');
  const recent = new Set(history.flatMap(s => s.questions.map(q => q.questionId!)));
  const questions = selectQuestions(bank, duration, recent);
  if (!questions.length) fail('No published questions fit this module, difficulty and duration.', 409);
  let session;
  try {
    session = await InterviewSession.create({ userId: req.userId, activeKey: req.userId, requestId, moduleId,
      guestExpiresAt: res.locals.interviewGuestExpiresAt,
      moduleTitle: module!.title, duration, difficulty,
      bankVersion: createHash('sha256').update(JSON.stringify(bank.map(q => [q.questionId, q.version]).sort())).digest('hex'),
      questions: questions.map(q => ({ bankId: String(q._id), questionId: q.questionId, version: q.version, question: q.question })) });
  } catch (error: any) {
    if (error.code !== 11000) throw error;
    session = await InterviewSession.findOne({ userId: req.userId, $or: [{ requestId }, { activeKey: req.userId }] });
    if (!session || session.moduleId !== moduleId || session.duration !== duration || session.difficulty !== difficulty) fail('Another interview was created. Reload to resume it.', 409);
  }
  res.json(publicSession(session));
}));
router.get('/sessions/:id', wrap(async (req, res) => res.json(publicSession(await expire(await owned(req))))));
router.post('/sessions/:id/start', wrap(async (req, res) => {
  const s = await owned(req);
  const started = await InterviewSession.findOneAndUpdate(
    { _id: s._id, status: 'ready' },
    { $set: { status: 'in_progress', deadline: new Date(Date.now() + s.duration! * 60000) } },
    { new: true },
  );
  if (!started) return res.json(publicSession(await expire(await owned(req))));
  const claim = await claimInterviewAccess(req.userId, requestTimezone(req));
  if (claim.kind === 'blocked') {
    await InterviewSession.updateOne({ _id: s._id, status: 'in_progress', answers: { $size: 0 } }, { $set: { status: 'ready' }, $unset: { deadline: 1 } });
    const eligibility = await getInterviewEligibility(req.userId, requestTimezone(req));
    return res.status(429).json({ message: "You've already used today's interview. Try again tomorrow or redeem a voucher.", ...eligibility });
  }
  res.json(publicSession(await expire(await owned(req))));
}));
router.post('/vouchers/redeem', wrap(async (req, res) => {
  await redeemVoucher(req.userId, req.body?.code, requestTimezone(req));
  res.json({ message: 'Voucher redeemed successfully. You can start one additional interview today.' });
}));
router.post('/sessions/:id/cancel', wrap(async (req, res) => {
  const s = await owned(req);
  await InterviewSession.updateOne({ _id: s._id, status: 'ready' }, { $set: { status: 'cancelled', completion: 'Cancelled' }, $unset: { activeKey: 1 } });
  res.json(publicSession(await owned(req)));
}));
router.post('/sessions/:id/answers', wrap(async (req, res) => {
  const s = await expire(await owned(req));
  const { questionId, text, skipped } = req.body;
  if (typeof text !== 'string' || text.length > 12000 || typeof skipped !== 'boolean') fail('Invalid answer.');
  const previous = s.answers.find((a: any) => a.questionId === questionId);
  if (previous) {
    if (previous.text !== text.trim() || previous.skipped !== skipped) fail('This answer is already submitted.', 409);
    return res.json(publicSession(s));
  }
  if (s.status !== 'in_progress') fail('Interview has ended. Your latest saved draft will be used.', 409);
  if (s.questions[s.answers.length]?.questionId !== questionId) fail('Answer does not match the current question.', 409);
  await InterviewSession.updateOne({ _id: s._id, status: 'in_progress', deadline: { $gt: new Date() }, 'answers.questionId': { $ne: questionId }, 'answers': { $size: s.answers.length } },
    { $push: { answers: { questionId, text: text.trim(), skipped } }, $unset: { draft: 1 } });
  res.json(publicSession(await expire(await owned(req))));
}));
// Persist the editable final transcript. Interim browser hypotheses are never saved.
router.put('/sessions/:id/draft', wrap(async (req, res) => {
  const s = await owned(req);
  const { questionId, text } = req.body;
  if (typeof text !== 'string' || text.length > 12000 || s.questions[s.answers.length]?.questionId !== questionId) fail('Invalid draft.');
  const result = await InterviewSession.updateOne({ _id: s._id, status: 'in_progress', deadline: { $gt: new Date() }, answers: { $size: s.answers.length } }, { $set: { draft: { questionId, text } } });
  if (!result.matchedCount) fail('This question is closed. The draft was not saved.', 409);
  res.json({ saved: true });
}));
router.post('/sessions/:id/finish', wrap(async (req, res) => {
  const s = await owned(req);
  if (s.status === 'ready') fail('Start or cancel this interview first.');
  const set: any = { status: 'finalizing', completion: s.deadline && +s.deadline <= Date.now() ? 'Time expired' : s.answers.length === s.questions.length ? 'All questions submitted' : 'Ended early' };
  // A bounded transport allowance saves text frozen by the browser at expiry.
  const { questionId, text } = req.body;
  if (typeof text === 'string' && text.length <= 12000 && s.questions[s.answers.length]?.questionId === questionId
    && s.deadline && Date.now() <= +s.deadline + 5000) set.draft = { questionId, text: text.trim() };
  await InterviewSession.updateOne({ _id: s._id, status: 'in_progress' }, { $set: set });
  res.json(publicSession(await owned(req)));
}));
// One bounded evaluation per request, with a persisted lease for reconnects/restarts.
router.post('/sessions/:id/report', wrap(async (req, res) => {
  let s = await expire(await owned(req));
  if (!['finalizing', 'completed'].includes(s.status)) fail('End the interview before requesting feedback.', 409);
  if (s.status === 'completed') return res.json(publicSession(s));
  const token = randomUUID();
  const locked = await InterviewSession.findOneAndUpdate({ _id: s._id, status: 'finalizing', $or: [{ evaluationLease: { $exists: false } }, { evaluationLease: { $lt: new Date() } }] },
    { $set: { evaluationLease: new Date(Date.now() + 60000), evaluationToken: token } }, { new: true });
  if (!locked) return res.status(202).json(publicSession(s));
  try {
    s = locked;
    const q = s.questions.find((q: any) => !s.feedback.some((f: any) => f.questionId === q.questionId));
    if (q) {
      const answer = s.answers.find((a: any) => a.questionId === q.questionId);
      const text = answer ? (answer.skipped ? '' : answer.text) : (s.draft?.questionId === q.questionId ? s.draft.text : '');
      const reference = await InterviewBank.findOne({ _id: q.bankId, questionId: q.questionId, version: q.version, status: { $in: ['published', 'retired'] } }).lean();
      const feedback = text?.trim() ? await evaluateAnswer(reference, text) : { status: 'not_answered', text: 'Score: 0/100 (Required: 0; Optional: 0; Misconceptions: 0)\n\nNot answered.' };
      const update: any = { $push: { feedback: { questionId: q.questionId, ...feedback } } };
      if (!answer) update.$push.answers = { questionId: q.questionId, text: text || '', skipped: !text?.trim() };
      await InterviewSession.updateOne({ _id: s._id, evaluationToken: token }, update);
    }
    s = await owned(req);
    if (s.feedback.length === s.questions.length) await InterviewSession.updateOne({ _id: s._id, evaluationToken: token }, { $set: { status: 'completed' }, $unset: { activeKey: 1, draft: 1 } });
  } finally {
    await InterviewSession.updateOne({ _id: s._id, evaluationToken: token }, { $unset: { evaluationLease: 1, evaluationToken: 1 } });
  }
  res.json(publicSession(await owned(req)));
}));

router.get('/bank', adminGuard, wrap(async (req, res) => {
  const offset = Number(req.query.offset || 0);
  if (!Number.isSafeInteger(offset) || offset < 0) fail('Invalid bank offset.');
  res.json(await InterviewBank.find().sort({ updatedAt: -1, _id: -1 }).skip(offset).limit(200));
}));
router.get('/uploads', adminGuard, wrap(async (_req, res) => {
  const uploads = await InterviewUpload.find().sort({ createdAt: -1 }).limit(200).lean();
  const knownFiles = new Set(uploads.map(upload => upload.fileName));
  const legacyUploads = await InterviewBank.aggregate([
    { $match: { sourceDocument: { $type: 'string', $ne: '' } } },
    { $group: {
      _id: '$sourceDocument',
      moduleId: { $first: '$moduleId' },
      questionCount: { $sum: 1 },
      createdAt: { $max: '$createdAt' },
    } },
    { $sort: { createdAt: -1 } },
    { $limit: 200 },
  ]);
  const legacy = legacyUploads
    .filter(upload => !knownFiles.has(upload._id))
    .map(upload => ({
      _id: `legacy-${upload._id}`,
      fileName: upload._id,
      fileType: /\.pdf$/i.test(upload._id) ? 'pdf' : 'json',
      moduleId: upload.moduleId,
      questionCount: upload.questionCount,
      createdAt: upload.createdAt,
      legacy: true,
    }));
  res.json({ uploads: [...uploads, ...legacy].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) });
}));
router.get('/uploads/:id/file', adminGuard, wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id)) fail('Upload not found.', 404);
  const upload = await InterviewUpload.findById(req.params.id).lean();
  const record = upload as NonNullable<typeof upload>;
  if (!record || !record.fileId || !mongoose.connection.db) fail('Original file is not available.', 404);
  const fileId = record.fileId!;
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'interview_uploads' });
  res.setHeader('Content-Type', record.contentType || (record.fileType === 'pdf' ? 'application/pdf' : 'application/json'));
  res.setHeader('Content-Disposition', `inline; filename="${record.fileName.replace(/["\\\r\n]/g, '_')}"`);
  bucket.openDownloadStream(fileId).on('error', () => { if (!res.headersSent) res.status(404).json({ message: 'Original file is not available.' }); }).pipe(res);
}));
router.post('/uploads', adminGuard, wrap(async (req, res) => {
  const { fileName, fileType, moduleId, questionCount, uploadId } = req.body || {};
  if (typeof fileName !== 'string' || !fileName.trim() || fileName.length > 200
    || !['pdf', 'json'].includes(fileType) || typeof moduleId !== 'string'
    || !Number.isInteger(questionCount) || questionCount < 0 || questionCount > 200) {
    fail('Invalid upload history details.');
  }
  if (!(interviewCatalog.some(module => module.id === moduleId) || await InterviewModule.exists({ id: moduleId }))) fail('Choose a valid module.');
  if (uploadId && isValidObjectId(uploadId)) {
    const updated = await InterviewUpload.findOneAndUpdate({ _id: uploadId, uploadedBy: req.userId }, { $set: { fileName: fileName.trim(), fileType, moduleId, questionCount } }, { new: true });
    if (!updated) fail('Upload record not found.', 404);
    return res.json(updated);
  }
  res.status(201).json(await InterviewUpload.create({ fileName: fileName.trim(), fileType, moduleId, questionCount, uploadedBy: req.userId }));
}));
router.post('/modules', adminGuard, wrap(async (req, res) => {
  const id = typeof req.body?.id === 'string' ? req.body.id.trim().toLowerCase() : '';
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !title || title.length > 120) fail('Provide a module name and a URL-safe module ID.');
  if (interviewCatalog.some(module => module.id === id) || await InterviewModule.exists({ id })) fail('A module with this ID already exists.', 409);
  if (interviewCatalog.some(module => module.title.toLowerCase() === title.toLowerCase()) || await InterviewModule.exists({ title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })) fail('A module with this name already exists.', 409);
  res.status(201).json(await InterviewModule.create({ id, title }));
}));
router.post('/bank/:id/active', adminGuard, wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id) || typeof req.body?.active !== 'boolean') fail('Invalid question status.');
  const question = await InterviewBank.findByIdAndUpdate(req.params.id, { $set: { active: req.body.active } }, { new: true });
  if (!question) fail('Question not found.', 404);
  res.json(question);
}));
router.delete('/bank/:id', adminGuard, wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id)) fail('Question not found.', 404);
  const question = await InterviewBank.findByIdAndDelete(req.params.id);
  if (!question) fail('Question not found.', 404);
  res.json({ deleted: true });
}));
router.post('/bank', adminGuard, wrap(async (req, res) => {
  const q = req.body;
  const problems = bankProblems(q);
  if (problems.length) fail(problems.join(' '));
  if (!(interviewCatalog.some(module => module.id === q.moduleId) || await InterviewModule.exists({ id: q.moduleId }))) fail('Choose a module from the catalogue.');
  const data = Object.fromEntries(bankFields.map(k => [k, q[k]]));
  const existing = await InterviewBank.findOne({ questionId: q.questionId, version: q.version });
  if (existing && existing.status !== 'draft') {
    if (Object.keys(data).every(k => JSON.stringify((existing as any)[k]) === JSON.stringify(data[k]))) return res.json(existing);
    fail('Published revisions are immutable. Create a new version.', 409);
  }
  const saved = await InterviewBank.findOneAndUpdate({ questionId: q.questionId, version: q.version, status: 'draft' }, { $set: data }, { upsert: true, new: true, runValidators: true });
  res.json(saved);
}));
router.post('/bank/:id/publish', adminGuard, wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id) || req.body.reviewed !== true) fail('Explicit review confirmation is required.');
  const draft = await InterviewBank.findById(req.params.id);
  if (!draft) fail('Draft not found.', 404);
  // Retrying a successful publication must survive a lost response.
  if (draft!.status === 'published') return res.json({ published: true });
  if (bankProblems(draft).length) fail('This revision is incomplete. Correct and save it before publication.');
  // Compare the reviewed snapshot atomically, so a concurrent save cannot publish unseen edits.
  if (req.body.expectedUpdatedAt && new Date(req.body.expectedUpdatedAt).getTime() !== draft!.updatedAt.getTime()) fail('Draft changed. Reload and review it again.', 409);
  const q = await InterviewBank.findOneAndUpdate({ _id: req.params.id, status: 'draft', updatedAt: draft!.updatedAt }, { $set: { status: 'published', reviewedBy: req.userId, reviewedAt: new Date() } }, { new: true });
  if (!q && !(await InterviewBank.exists({ _id: req.params.id, status: 'published' }))) fail('Draft changed. Reload and review it again.', 409);
  res.json({ published: true });
}));
router.post('/vouchers', adminGuard, wrap(async (req, res) => {
  res.status(201).json(serializeVoucher(await createVoucher(req.userId)));
}));
router.get('/vouchers', adminGuard, wrap(async (_req, res) => {
  const vouchers = await AIInterviewVoucher.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ vouchers: vouchers.map(serializeVoucher) });
}));
router.post('/vouchers/:id/revoke', adminGuard, wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id)) fail('Voucher not found.', 404);
  const voucher = await AIInterviewVoucher.findOneAndUpdate({ _id: req.params.id, status: 'ACTIVE' }, { $set: { status: 'REVOKED' } }, { new: true });
  if (!voucher) fail('Voucher not found or already used.', 404);
  res.json(serializeVoucher(voucher));
}));
router.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
  res.status(error.status || (error.code === 11000 ? 409 : 503)).json({ message: error.status ? error.message : 'Interview service unavailable. Retry shortly; saved progress is retained.' });
});
export default router;
