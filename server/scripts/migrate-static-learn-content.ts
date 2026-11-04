import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { config } from "dotenv";
import Course from "../src/models/course";
import Module from "../src/models/module";
import Lesson from "../src/models/lesson";
import env from "../src/utils/envalid";

config();

const contentRoot = path.resolve(__dirname, "../../client/src/content/learn");
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const titleFromMarkdown = (markdown: string, fallback: string) => markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallback;

async function filesIn(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name === "_orphaned") continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(target));
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(target);
  }
  return files;
}

async function migrate() {
  await mongoose.connect(env.MONGO_URI);
  const files = await filesIn(contentRoot);
  const course = await Course.findOneAndUpdate(
    { title: "Imported Learning Content" },
    { $setOnInsert: { title: "Imported Learning Content", description: "Content migrated from the repository Markdown lessons.", level: "Beginner", order: 9999, modules: [] } },
    { upsert: true, new: true },
  );
  const modules = new Map<string, mongoose.Types.ObjectId>();
  let imported = 0;
  for (const file of files) {
    const relative = path.relative(contentRoot, file);
    const [categorySlug] = relative.split(path.sep);
    const slug = slugify(path.basename(file, ".md"));
    const markdown = (await fs.readFile(file, "utf8")).replace(/^---[\s\S]+?---\r?\n/, "");
    const module = await Module.findOneAndUpdate(
      { courseId: course._id, title: categorySlug },
      { $setOnInsert: { courseId: course._id, title: categorySlug, description: `Imported ${categorySlug} lessons`, order: modules.size } },
      { upsert: true, new: true },
    );
    modules.set(categorySlug, module._id);
    await Lesson.findOneAndUpdate(
      { categorySlug, slug },
      { $set: { moduleId: module._id, categorySlug, slug, title: titleFromMarkdown(markdown, slug), contentMarkdown: markdown, status: "published", publishedAt: new Date() }, $setOnInsert: { codeExamples: [], resources: [] } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    imported++;
  }
  await Course.updateOne({ _id: course._id }, { $set: { modules: [...modules.values()] } });
  console.log(`Migrated ${imported} Markdown lessons into MongoDB.`);
  await mongoose.disconnect();
}

migrate().catch(async error => {
  console.error("Static learning content migration failed:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
