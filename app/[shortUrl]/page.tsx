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

    if (!shortUrl || !isCodeShape(shortUrl)) {
        notFound();
    }

    let originalUrl: string | null = null;

    try {
        originalUrl = await ShortUserService.getOriginalUrl(shortUrl);
    } catch (error) {
        console.error("Error finding short URL:", error);
        notFound();
    }

    if (originalUrl) {
        redirect(originalUrl);
    } else {
        notFound();
    }
}

export async function generateMetadata() {
    return {
        title: "Redirecting",
        robots: { index: false, follow: false },
    };
}
