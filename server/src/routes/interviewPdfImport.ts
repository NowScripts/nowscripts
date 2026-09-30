import express from 'express';
import isAuthenticated, { adminGuard } from '../middlewares/auth';
import { extractInterviewPdf, MAX_PDF_BYTES } from '../services/ai/interviewPdf';

const router = express.Router();
let importing = false;
router.post('/', isAuthenticated, adminGuard, (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!req.is('application/pdf') || req.headers['content-encoding']) return res.status(415).json({ message: 'Upload an uncompressed application/pdf body.' });
  if (importing) return res.status(429).json({ message: 'Another PDF is being imported. Retry shortly.' });
  importing = true;
  const controller = new AbortController();
  res.once('close', () => { importing = false; controller.abort(); });
  res.locals.importSignal = controller.signal;
  next();
}, express.raw({ type: 'application/pdf', limit: MAX_PDF_BYTES, inflate: false }), async (req, res, next) => {
  try {
    const name = typeof req.query.name === 'string' ? req.query.name.split(/[\\/]/).pop()!.slice(0, 200) : 'import.pdf';
    res.json(await extractInterviewPdf(req.body, name || 'import.pdf', res.locals.importSignal));
  } catch (error) { next(error); }
});
router.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(error.type === 'entity.too.large' ? 413 : error.status || 422).json({ message: error.type === 'entity.too.large' ? 'PDF exceeds 20 MB.' : error.status ? error.message : 'PDF import failed. Retry with a text-based PDF.' });
});
export default router;
