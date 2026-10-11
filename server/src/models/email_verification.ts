import { Schema, model, InferSchemaType } from "mongoose";

const emailVerificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "users", required: true, unique: true },
    email: { type: String, required: true, index: true },
    code: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

type EmailVerification = InferSchemaType<typeof emailVerificationSchema>;
export default model<EmailVerification>("email_verifications", emailVerificationSchema);
