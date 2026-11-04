import { Schema, model, InferSchemaType } from "mongoose";

const contentAssetSchema = new Schema({
  fileId: { type: Schema.Types.ObjectId, required: true, unique: true },
  filename: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "users", required: true },
}, { timestamps: true });

contentAssetSchema.index({ createdAt: -1 });

type ContentAsset = InferSchemaType<typeof contentAssetSchema>;
export default model<ContentAsset>("content_assets", contentAssetSchema);
