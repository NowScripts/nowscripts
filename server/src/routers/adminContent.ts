import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Course from "../models/course";
import Module from "../models/module";
import Lesson from "../models/lesson";
import Quiz from "../models/quiz";
import ContentAsset from "../models/contentAsset";
import { cacheService } from "../utils/cache";

const router = express.Router();
const fail = (message: string, status = 400): never => { throw Object.assign(new Error(message), { status }); };
const wrap = (fn: (req: Request, res: Response) => Promise<void>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };
const validId = (value: string) => mongoose.isValidObjectId(value);

router.get("/catalog", wrap(async (_req, res) => {
  const courses = await Course.find().select("title slug level order").sort({ order: 1 }).lean();
  const modules = await Module.find().select("courseId title order difficulty").sort({ order: 1 }).lean();
  res.json({ courses, modules });
}));

router.post("/modules/ensure", wrap(async (req, res) => {
  const { key, title, level } = req.body || {};
  if (typeof key !== "string" || !key.trim() || typeof title !== "string" || !title.trim()) fail("Module key and title are required.");
  const course = await Course.findOneAndUpdate(
    { title: "Admin Content" },
    { $setOnInsert: { title: "Admin Content", description: "Content managed from the admin panel.", level: ["Beginner", "Intermediate", "Advanced"].includes(level) ? level : "Beginner", order: 9998, modules: [] } },
    { upsert: true, new: true },
  );
  const module = await Module.findOneAndUpdate(
    { courseId: course._id, title: title.trim() },
    { $setOnInsert: { courseId: course._id, trackSlug: typeof key === "string" ? key : undefined, title: title.trim(), description: `Content for ${title.trim()}`, difficulty: ["Beginner", "Intermediate", "Advanced"].includes(level) ? level : "Beginner", order: 0 } },
    { upsert: true, new: true },
  );
  await Course.updateOne({ _id: course._id }, { $addToSet: { modules: module._id } });
  res.json({ module });
}));

router.post("/courses", wrap(async (req, res) => {
  const { slug, title, level } = req.body || {};
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || typeof title !== "string" || !title.trim()
    || !["Beginner", "Intermediate", "Advanced"].includes(level)) {
    fail("Track slug, title, and level are required.");
  }
  const existing = await Course.findOne({ $or: [{ slug }, { title: title.trim() }] });
  if (existing) fail("A course track with this slug or title already exists.", 409);
  const course = await Course.create({ slug, title: title.trim(), level, description: `Content for ${title.trim()}`, order: 9999, modules: [] });
  cacheService.del("all_courses");
  res.status(201).json({ course });
}));

router.patch("/courses/:id", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Course track not found.", 404);
  const { title, slug } = req.body || {};
  const updates: Record<string, string> = {};
  if (typeof title === "string" && title.trim()) updates.title = title.trim();
  if (typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) updates.slug = slug;
  if (!Object.keys(updates).length) fail("Provide a valid track name or slug.");
  const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).lean();
  if (!course) return fail("Course track not found.", 404);
  res.json({ course });
}));

router.post("/modules", wrap(async (req, res) => {
  const { trackSlug, title, level } = req.body || {};
  if (typeof trackSlug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trackSlug) || typeof title !== "string" || !title.trim()) fail("Track and module name are required.");
  const course = await Course.findOne({ slug: trackSlug }) || await Course.findOneAndUpdate(
    { title: "Admin Content" },
    { $setOnInsert: { title: "Admin Content", description: "Content managed from the admin panel.", level: ["Beginner", "Intermediate", "Advanced"].includes(level) ? level : "Beginner", order: 9998, modules: [] } },
    { upsert: true, new: true },
  );
  if (!course) {
    res.status(500).json({ message: "Unable to create the course track." });
    return;
  }
  const module = await Module.create({ courseId: course._id, trackSlug, title: title.trim(), description: `Content for ${title.trim()}`, difficulty: ["Beginner", "Intermediate", "Advanced"].includes(level) ? level : "Beginner", order: 0 });
  await Course.updateOne({ _id: course._id }, { $addToSet: { modules: module._id } });
  cacheService.del("all_courses");
  res.status(201).json({ module });
}));

router.patch("/modules/:id", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Module not found.", 404);
  const { title } = req.body || {};
  if (typeof title !== "string" || !title.trim()) fail("Module name is required.");
  const module = await Module.findByIdAndUpdate(req.params.id, { title: title.trim() }, { new: true, runValidators: true }).lean();
  if (!module) return fail("Module not found.", 404);
  res.json({ module });
}));

router.delete("/modules/:id", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Module not found.", 404);
  const module = await Module.findById(req.params.id).lean();
  if (!module) return fail("Module not found.", 404);
  await Promise.all([
    Lesson.deleteMany({ moduleId: module._id }),
    Quiz.deleteMany({ moduleId: module._id }),
    Module.deleteOne({ _id: module._id }),
    Course.updateOne({ _id: module.courseId }, { $pull: { modules: module._id } }),
  ]);
  res.json({ deleted: true });
}));

router.get("/lessons", wrap(async (req, res) => {
  const filter = typeof req.query.moduleId === "string" && validId(req.query.moduleId)
    ? { moduleId: req.query.moduleId }
    : typeof req.query.categorySlug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(req.query.categorySlug)
      ? { categorySlug: req.query.categorySlug }
      : {};
  const lessons = await Lesson.find(filter).populate("moduleId", "title").sort({ updatedAt: -1 }).lean();
  res.json({ lessons });
}));

router.post("/lessons", wrap(async (req, res) => {
  const { moduleId, title, slug, categorySlug, contentMarkdown, codeExamples, resources, status } = req.body || {};
  if (!validId(moduleId) || typeof title !== "string" || !title.trim() || typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || typeof categorySlug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categorySlug)
    || typeof contentMarkdown !== "string") fail("Module, category slug, title, slug, and Markdown content are required.");
  if (!await Module.exists({ _id: moduleId })) fail("Module not found.", 404);
  const lesson = await Lesson.create({
    moduleId, categorySlug, title: title.trim(), slug, contentMarkdown,
    codeExamples: Array.isArray(codeExamples) ? codeExamples : [],
    resources: Array.isArray(resources) ? resources : [],
    status: status === "published" ? "published" : "draft",
    publishedAt: status === "published" ? new Date() : undefined,
  });
  cacheService.del(`module_${moduleId}`);
  cacheService.del("all_courses");
  res.status(201).json({ lesson });
}));

router.patch("/lessons/:id", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Lesson not found.", 404);
  const allowed = ["moduleId", "categorySlug", "title", "slug", "contentMarkdown", "codeExamples", "resources"];
  const updates = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
  if (updates.slug !== undefined && (typeof updates.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(updates.slug))) fail("Slug must use lowercase letters, numbers, and hyphens.");
  if (updates.categorySlug !== undefined && (typeof updates.categorySlug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(updates.categorySlug))) fail("Category slug must use lowercase letters, numbers, and hyphens.");
  const lesson = await Lesson.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).lean();
  if (!lesson) return fail("Lesson not found.", 404);
  cacheService.del(`module_${lesson.moduleId}`);
  cacheService.del("all_courses");
  res.json({ lesson });
}));

router.post("/lessons/:id/publish", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Lesson not found.", 404);
  const lesson = await Lesson.findByIdAndUpdate(req.params.id, { $set: { status: "published", publishedAt: new Date() } }, { new: true }).lean();
  if (!lesson) return fail("Lesson not found.", 404);
  cacheService.del(`module_${lesson.moduleId}`);
  cacheService.del("all_courses");
  res.json({ lesson });
}));

router.get("/quizzes", wrap(async (req, res) => {
  const filter = typeof req.query.moduleId === "string" && validId(req.query.moduleId) ? { moduleId: req.query.moduleId } : {};
  const quizzes = await Quiz.find(filter).populate("moduleId", "title").sort({ updatedAt: -1 }).lean();
  res.json({ quizzes });
}));

router.post("/quizzes", wrap(async (req, res) => {
  const { moduleId, title, questions, status } = req.body || {};
  if (!validId(moduleId) || !await Module.exists({ _id: moduleId }) || !Array.isArray(questions) || !questions.length) fail("Module and at least one quiz question are required.");
  const quiz = await Quiz.create({ moduleId, title: typeof title === "string" ? title.trim() : "Module quiz", questions, status: status === "published" ? "published" : "draft", publishedAt: status === "published" ? new Date() : undefined });
  res.status(201).json({ quiz });
}));

router.post("/quizzes/:id/publish", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Quiz not found.", 404);
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, { $set: { status: "published", publishedAt: new Date() } }, { new: true }).lean();
  if (!quiz) fail("Quiz not found.", 404);
  res.json({ quiz });
}));

router.post("/assets", express.raw({ type: ["image/*", "application/pdf", "text/plain"], limit: "20mb" }), wrap(async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) fail("Upload a non-empty image, PDF, or text file.");
  const contentType = typeof req.headers["content-type"] === "string" ? req.headers["content-type"].split(";")[0] : "";
  const filename = typeof req.query.filename === "string" && req.query.filename.trim() ? req.query.filename.trim() : `upload-${Date.now()}`;
  if (!contentType || !["image/", "application/pdf", "text/"].some(prefix => contentType.startsWith(prefix))) fail("Unsupported content type.");
  if (!mongoose.connection.db) fail("Database is not connected.", 503);
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "content_assets" });
  const fileId = new mongoose.Types.ObjectId();
  await new Promise<void>((resolve, reject) => {
    const upload = bucket.openUploadStreamWithId(fileId, filename, { contentType, metadata: { uploadedBy: req.userId } });
    upload.on("error", reject);
    upload.on("finish", () => resolve());
    upload.end(req.body);
  });
  const asset = await ContentAsset.create({ fileId, filename, contentType, size: req.body.length, uploadedBy: req.userId });
  res.status(201).json({ asset, url: `/learn/assets/${asset._id}` });
}));

router.delete("/assets/:id", wrap(async (req, res) => {
  if (!validId(req.params.id)) fail("Asset not found.", 404);
  if (!mongoose.connection.db) fail("Database is not connected.", 503);
  const asset = await ContentAsset.findById(req.params.id);
  if (!asset) {
    res.status(404).json({ message: "Asset not found." });
    return;
  }

  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "content_assets" });
  try {
    await bucket.delete(asset.fileId);
  } catch (error: any) {
    if (error?.code !== 26) throw error;
  }
  await ContentAsset.deleteOne({ _id: asset._id });
  res.json({ deleted: true });
}));

export default router;
