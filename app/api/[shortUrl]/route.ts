import { NextRequest, NextResponse } from "next/server";
import { ShortUserService } from "@/service/shortUrlService";
import { isCodeShape } from "@/lib/shortCode";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortUrl: string }> }
) {
  const { shortUrl } = await params;

  if (!isCodeShape(shortUrl)) {
    return NextResponse.redirect(new URL("/not-found", request.url), 302);
  }

  try {
    const originalUrl = await ShortUserService.getOriginalUrl(shortUrl);

    if (originalUrl) {
      // A temporary redirect: a cached 301 would skip Trimly on repeat visits, so they would not count
      return NextResponse.redirect(originalUrl, 302);
    } else {
      // Short URL not found, return 404
      return NextResponse.redirect(new URL("/not-found", request.url), 302);
    }
  } catch (error) {
    console.error("Error redirecting short URL:", error);
    return NextResponse.redirect(new URL("/not-found", request.url), 302);
  }
}
