import { redirect, notFound } from "next/navigation";
import { ShortUserService } from "@/service/shortUrlService";
import { isCodeShape } from "@/lib/shortCode";

// Every visit has to reach the database to be counted: never serve this page from a cache
export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{
        shortUrl: string;
    }>;
}

export default async function ShortUrlRedirect({ params }: PageProps) {
    const { shortUrl } = await params;

    // Generated endings are six characters; custom ones 3 to 30
    if (!shortUrl || !isCodeShape(shortUrl)) {
        notFound();
    }

    let originalUrl: string | null = null;

    try {
        // Only wrap the database operation in try-catch
        originalUrl = await ShortUserService.getOriginalUrl(shortUrl);
    } catch (error) {
        // If it's a database/service error, log it and show not found
        console.error("Error finding short URL:", error);
        notFound();
    }

    if (originalUrl) {
        // Redirect to the original URL - let NEXT_REDIRECT bubble up naturally
        redirect(originalUrl);
    } else {
        // Short URL not found
        notFound();
    }

    // This return should never be reached, but TypeScript requires it
    return null;
}

// Optional: Add metadata for the page
export async function generateMetadata() {
    return {
        title: "Redirecting...",
        description: "Redirecting to the original URL",
    };
}
