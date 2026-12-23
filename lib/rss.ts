import { SITE_URL } from "@/lib/site";
import type { PostCardData } from "@/lib/queries/posts";

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/** Escapes text for XML and drops control characters that XML 1.0 forbids. */
export function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

type FeedPost = Pick<PostCardData, "title" | "excerpt" | "slug" | "publishedAt">;

export function buildRssFeed(
  channel: { title: string; description: string; path: string },
  posts: FeedPost[],
  now = new Date()
): string {
  const channelUrl = escapeXml(`${SITE_URL}${channel.path}`);
  const items = posts
    .map((post) => {
      const url = escapeXml(`${SITE_URL}${channel.path}/${encodeURIComponent(post.slug)}`);
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <description>${escapeXml(post.excerpt)}</description>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${(post.publishedAt ? new Date(post.publishedAt) : now).toUTCString()}</pubDate>
    </item>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(channel.title)}</title>
    <description>${escapeXml(channel.description)}</description>
    <link>${channelUrl}</link>
    <lastBuildDate>${now.toUTCString()}</lastBuildDate>${items}
  </channel>
</rss>`;
}
