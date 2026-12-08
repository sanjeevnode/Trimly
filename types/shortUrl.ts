export type TShortUrl = {
  id?: string;
  originalUrl: string;
  shortUrl: string;
  userId: string;
  clicked: number;
  createdAt?: Date;
  updatedAt?: Date;
};

/** One of the signed-in user's links, as the dashboard shows it (plain, serializable). */
export type TLink = {
  id: string;
  /** The ending after the slash, e.g. "aZ3k9Q" or a custom "launch". */
  code: string;
  /** The full short link, BASE_URL + code. */
  shortUrl: string;
  originalUrl: string;
  clicked: number;
  /** ISO timestamps. */
  createdAt: string;
  lastClickedAt: string | null;
};

/** What a server action hands back: never throws to the browser, so its message survives production. */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: "url" | "code" };
