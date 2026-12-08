import type { Metadata } from "next";

const FALLBACK_URL = "https://trimly.sanjeevnode.in";

function siteUrl(): string {
  const raw = process.env.SITE_URL || process.env.BASE_URL || FALLBACK_URL;
  try {
    return new URL(raw).origin;
  } catch {
    return FALLBACK_URL;
  }
}

export const SITE = {
  name: "Trimly",
  url: siteUrl(),
  title: "Trimly: URL shortener with custom endings and click counts",
  description:
    "Shorten long URLs into six-character links or your own custom ending, count every click and download QR codes. All your links in one dashboard.",
  locale: "en_US",
  themeColor: "#f8fbfe",
} as const;

export const SHARE_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Trimly. Cut any link down to six characters: paste a long URL, share the short link and count its clicks.",
};

export function pageMetadata({
  title,
  description = SITE.description,
  path,
  index = true,
}: {
  title?: string;
  description?: string;
  path: string;
  index?: boolean;
}): Metadata {
  const fullTitle = title ? `${title} | ${SITE.name}` : SITE.title;
  return {
    title: title ?? { absolute: SITE.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      url: path,
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
      : { index: false, follow: false },
  };
}
