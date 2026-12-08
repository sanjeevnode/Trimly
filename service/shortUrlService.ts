import connectDB from "@/config/database";
import ShortUrl from "@/models/ShortUrl";
import { TLink, TShortUrl } from "@/types/shortUrl";
import { isValidObjectId } from "mongoose";

const BASE_URL = process.env.BASE_URL as string;

/** Thrown when a custom ending is already somebody's link. */
export class ShortCodeTakenError extends Error {
  constructor(code: string) {
    super(`The ending '${code}' is taken`);
    this.name = "ShortCodeTakenError";
  }
}

function isDuplicateKey(err: unknown): boolean {
  return !!err && typeof err === "object" && "code" in err && (err as { code?: number }).code === 11000;
}

type LinkDoc = {
  _id: { toString(): string };
  shortUrl: string;
  originalUrl: string;
  clicked?: number;
  createdAt?: Date;
  lastClickedAt?: Date | null;
};

function toLink(doc: LinkDoc): TLink {
  return {
    id: doc._id.toString(),
    code: doc.shortUrl,
    shortUrl: (BASE_URL ?? "") + doc.shortUrl,
    originalUrl: doc.originalUrl,
    clicked: doc.clicked ?? 0,
    createdAt: (doc.createdAt ?? new Date(0)).toISOString(),
    lastClickedAt: doc.lastClickedAt ? doc.lastClickedAt.toISOString() : null,
  };
}

export class ShortUserService {
  /**
   * Stores a link for the user. With customCode the ending is that code or
   * nothing (ShortCodeTakenError); without it a free six-character ending is drawn.
   */
  static async createShortUrl(
    originalUrl: string,
    userId: string,
    customCode?: string
  ): Promise<TShortUrl> {
    await connectDB();

    if (customCode) {
      try {
        const url = await ShortUrl.create({ originalUrl, shortUrl: customCode, userId });
        return {
          id: url._id.toString(),
          originalUrl,
          shortUrl: BASE_URL + url.shortUrl,
          userId,
          clicked: url.clicked,
        };
      } catch (err: unknown) {
        if (isDuplicateKey(err)) throw new ShortCodeTakenError(customCode);
        throw err;
      }
    }

    // 62^6 endings: a clash is rare, so a few draws always find a free one.
    for (let attempt = 0; attempt < 8; attempt++) {
      const shortUrl = this.generateBase62Id(6);
      try {
        const url = await ShortUrl.create({ originalUrl, shortUrl, userId });
        return {
          id: url._id.toString(),
          originalUrl: originalUrl,
          shortUrl: BASE_URL + url.shortUrl,
          userId: userId,
          clicked: url.clicked,
        };
      } catch (err: unknown) {
        if (isDuplicateKey(err)) continue;
        throw err;
      }
    }
    throw new Error("Could not find a free ending");
  }

  static generateBase62Id(length = 6): string {
    const chars =
      "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /** The destination for an ending, counting the visit. Null when there is no such link. */
  static async getOriginalUrl(shortUrl: string): Promise<string | null> {
    try {
      await connectDB();
      // Find and count in one step, so two visits at once both count.
      const urlDoc = await ShortUrl.findOneAndUpdate(
        { shortUrl },
        { $inc: { clicked: 1 }, $set: { lastClickedAt: new Date() } },
        { new: false, projection: { originalUrl: 1 } }
      );

      if (!urlDoc) {
        return null;
      }

      let originalUrl = urlDoc.originalUrl as string;

      // Ensure the URL has a protocol
      if (
        !originalUrl.startsWith("http://") &&
        !originalUrl.startsWith("https://")
      ) {
        originalUrl = "https://" + originalUrl;
      }

      return originalUrl;
    } catch (error) {
      console.error("Error finding short URL:", error);
      return null;
    }
  }

  /** Every link the user owns, newest first. */
  static async listForUser(userId: string): Promise<TLink[]> {
    await connectDB();
    const docs = await ShortUrl.find({ userId })
      .sort({ createdAt: -1 })
      .select({ shortUrl: 1, originalUrl: 1, clicked: 1, createdAt: 1, lastClickedAt: 1 })
      .lean<LinkDoc[]>();
    return docs.map(toLink);
  }

  /** Deletes the link only when the user owns it. True when one was deleted. */
  static async deleteForUser(id: string, userId: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    await connectDB();
    const result = await ShortUrl.deleteOne({ _id: id, userId });
    return result.deletedCount === 1;
  }
}
