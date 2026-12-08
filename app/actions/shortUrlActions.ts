"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { customCodeError, normalizeDestination } from "@/lib/shortCode";
import { ShortCodeTakenError, ShortUserService } from "@/service/shortUrlService";
import { ActionResult, TShortUrl } from "@/types/shortUrl";

/**
 * Trims a link for the signed-in user. The owner comes from the session
 * cookie, never from the browser. Errors come back as values so their
 * wording reaches the form in production too.
 */
export async function createShortUrl(
  originalUrl: string,
  customCode?: string
): Promise<ActionResult<TShortUrl>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Log in to trim links" };
  }

  const destination = normalizeDestination(originalUrl ?? "");
  if (!destination) {
    return { ok: false, error: "That is not a web address", field: "url" };
  }

  const ownHost = process.env.BASE_URL ? safeHost(process.env.BASE_URL) : null;
  if (ownHost && safeHost(destination) === ownHost) {
    return { ok: false, error: "That is already a Trimly link", field: "url" };
  }

  const code = customCode?.trim() || undefined;
  if (code) {
    const problem = customCodeError(code);
    if (problem) return { ok: false, error: problem, field: "code" };
  }

  try {
    const data = await ShortUserService.createShortUrl(destination, user.id, code);
    revalidatePath("/dashboard");
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ShortCodeTakenError) {
      return { ok: false, error: "That ending is taken, pick another", field: "code" };
    }
    console.error("Error creating short URL:", error);
    return { ok: false, error: "Could not trim that link" };
  }
}

/** Deletes one of the signed-in user's links. */
export async function deleteShortUrl(id: string): Promise<ActionResult<null>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Log in to manage links" };
  }
  try {
    const deleted = await ShortUserService.deleteForUser(id, user.id);
    if (!deleted) return { ok: false, error: "That link is already gone" };
    revalidatePath("/dashboard");
    return { ok: true, data: null };
  } catch (error) {
    console.error("Error deleting short URL:", error);
    return { ok: false, error: "Could not delete that link" };
  }
}

function safeHost(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}
