export type TShortUrl = {
  id?: string;
  originalUrl: string;
  shortUrl: string;
  userId: string;
  clicked: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export type TLink = {
  id: string;
  code: string;
  shortUrl: string;
  originalUrl: string;
  clicked: number;
  createdAt: string;
  lastClickedAt: string | null;
};

export type ActionResult<T, F extends string = "url" | "code"> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: F };
