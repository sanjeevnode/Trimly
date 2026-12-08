import mongoose, { Document, Schema } from "mongoose";

export interface IShortUrl extends Document {
  originalUrl: string;
  shortUrl: string;
  userId: Schema.Types.ObjectId;
  clicked: number;
  lastClickedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ShortUrlSchema = new Schema(
  {
    originalUrl: {
      type: String,
      required: true,
    },
    shortUrl: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clicked: {
      type: Number,
      default: 0,
    },
    lastClickedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// The dashboard lists one user's links, newest first.
ShortUrlSchema.index({ userId: 1, createdAt: -1 });

const ShortUrl =
  mongoose.models.ShortUrl ||
  mongoose.model<Document & IShortUrl>("ShortUrl", ShortUrlSchema);

export default ShortUrl;
