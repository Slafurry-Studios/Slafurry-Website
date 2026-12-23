import type { Metadata } from "next";

/** Used when neither the page nor SiteSettings has an OG image. Must exist in /public. */
export const FALLBACK_OG_IMAGE = "/slafurry-logo.png";

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&amp;": "&",
};

/** Rich text to a one-line description: tags removed, whitespace collapsed, cut at a word. */
export function htmlToDescription(html: string | null | undefined, max = 200): string {
  const text = (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

type DetailPage = {
  title: string;
  /** Shown when metaDescription is empty. */
  summary: string;
  /** Rich text, the last resort for the description. */
  body: string;
  metaTitle: string | null;
  metaDescription: string | null;
  ogImage: string | null;
};

/** Metadata for a game, news or devlog page. Admin SEO fields win over the defaults. */
export function detailMetadata(page: DetailPage, defaultOgImage?: string | null): Metadata {
  const title = page.metaTitle || page.title;
  return {
    title,
    description: page.metaDescription || page.summary || htmlToDescription(page.body),
    openGraph: {
      images: [
        // No width/height: uploads can be any size and a wrong hint is worse than none.
        { url: page.ogImage || defaultOgImage || FALLBACK_OG_IMAGE, alt: title },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
