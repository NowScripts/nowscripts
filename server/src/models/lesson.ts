import { Schema, model, InferSchemaType } from "mongoose";

const lessonSchema = new Schema({
  moduleId: {
    type: Schema.Types.ObjectId,
    ref: "modules",
    required: true,
  },
  contentMarkdown: {
    type: String,
    required: true,
  },
  title: String,
  slug: { type: String, index: true },
  categorySlug: { type: String, index: true },
  status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
  publishedAt: Date,
  codeExamples: [{
    title: String,
    code: String,
    language: String
  }],
  resources: [{
    title: String,
    url: String
  }]
}, { timestamps: true });

type lessonSchemaInferType = InferSchemaType<typeof lessonSchema>;

lessonSchema.index({ moduleId: 1 });
lessonSchema.index({ moduleId: 1, slug: 1 }, { unique: true, sparse: true });
lessonSchema.index({ categorySlug: 1, slug: 1, status: 1 });

export default model<lessonSchemaInferType>("lessons", lessonSchema);
