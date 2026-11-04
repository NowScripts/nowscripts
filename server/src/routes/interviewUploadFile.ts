import express from 'express';
import mongoose from 'mongoose';
import isAuthenticated, { adminGuard } from '../middlewares/auth';
import { InterviewModule, InterviewUpload } from '../models/AIInterview';
import { interviewCatalog } from '../services/ai/interviewCatalog';

const router = express.Router();
const maxBytes = 20 * 1024 * 1024;
const fail = (message: string, status = 400): never => { throw Object.assign(new Error(message), { status }); };

router.post('/', isAuthenticated, adminGuard, express.raw({ type: ['application/pdf', 'application/json', 'application/octet-stream'], limit: maxBytes, inflate: false }), async (req, res, next) => {
  try {
    if (!Buffer.isBuffer(req.body) || !req.body.length) fail('Upload a non-empty PDF or JSON file.');
    const fileName = typeof req.query.name === 'string' ? req.query.name.split(/[\\/]/).pop()!.slice(0, 200) : '';
    const fileType = typeof req.query.type === 'string' ? req.query.type : '';
    const moduleId = typeof req.query.moduleId === 'string' ? req.query.moduleId : '';
    if (!fileName || !['pdf', 'json'].includes(fileType)) fail('Invalid interview upload details.');
    if (!(interviewCatalog.some(module => module.id === moduleId) || await InterviewModule.exists({ id: moduleId }))) fail('Choose a valid module.');
    if (!mongoose.connection.db) fail('Database is not connected.', 503);
    const contentType = fileType === 'pdf' ? 'application/pdf' : 'application/json';
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'interview_uploads' });
    const fileId = new mongoose.Types.ObjectId();
    await new Promise<void>((resolve, reject) => {
      const upload = bucket.openUploadStreamWithId(fileId, fileName, { contentType, metadata: { uploadedBy: req.userId } });
      upload.on('error', reject);
      upload.on('finish', () => resolve());
      upload.end(req.body);
    });
    const record = await InterviewUpload.create({ fileName, fileType, moduleId, questionCount: 0, uploadedBy: req.userId, fileId, contentType, fileSize: req.body.length });
    res.status(201).json(record);
  } catch (error) { next(error); }
});

router.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(error.type === 'entity.too.large' ? 413 : error.status || 503).json({ message: error.type === 'entity.too.large' ? 'File exceeds 20 MB.' : error.message || 'File upload failed.' });
});

export default router;
