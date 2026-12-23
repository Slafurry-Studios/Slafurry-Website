import { describe, expect, it } from "vitest";
import { buildRssFeed, escapeXml } from "@/lib/rss";

describe("escapeXml", () => {
  it("escapes markup and drops forbidden control characters", () => {
    expect(escapeXml(`a & b < c > "d" 'e'\u0008`)).toBe("a &amp; b &lt; c &gt; &quot;d&quot; &apos;e&apos;");
  });
});

describe("buildRssFeed", () => {
  const feed = buildRssFeed(
    { title: "News", description: "Studio news", path: "/news" },
    [{ title: "Art & Code <3", excerpt: "Tom & Jerry", slug: "art-code", publishedAt: "2026-11-11T08:45:14.000Z" }]
  );

  it("has no unescaped ampersands or stray tags from content", () => {
    expect(feed).toContain("<title>Art &amp; Code &lt;3</title>");
    expect(feed).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
  });

  it("starts with the XML declaration and links to the post", () => {
    expect(feed.startsWith("<?xml")).toBe(true);
    expect(feed).toMatch(/<link>https?:\/\/[^<]+\/news\/art-code<\/link>/);
    expect(feed).toContain("<pubDate>Wed, 11 Nov 2026 08:45:14 GMT</pubDate>");
  });
});
