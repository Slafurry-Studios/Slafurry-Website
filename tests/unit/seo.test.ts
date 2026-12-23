import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FALLBACK_OG_IMAGE, detailMetadata, htmlToDescription } from "@/lib/seo";

const page = {
  title: "Title",
  summary: "Summary",
  body: "<h1>Heading</h1><p>Rock &amp; roll</p>",
  metaTitle: null,
  metaDescription: null,
  ogImage: null,
};

describe("htmlToDescription", () => {
  it("returns plain text", () => {
    expect(htmlToDescription(page.body)).toBe("Heading Rock & roll");
    expect(htmlToDescription(null)).toBe("");
  });

  it("decodes each entity once", () => {
    expect(htmlToDescription("<p>&amp;lt;b&amp;gt;</p>")).toBe("&lt;b&gt;");
  });

  it("cuts long text at a word", () => {
    const text = htmlToDescription(`<p>${"word ".repeat(100)}</p>`, 50);
    expect(text.length).toBeLessThanOrEqual(50);
    expect(text).toMatch(/word…$/);
  });
});

describe("detailMetadata", () => {
  it("prefers the admin's SEO fields", () => {
    const meta = detailMetadata({ ...page, metaTitle: "SEO title", metaDescription: "SEO text" });
    expect(meta.title).toBe("SEO title");
    expect(meta.description).toBe("SEO text");
  });

  it("falls back to title, summary, then body text", () => {
    expect(detailMetadata(page).title).toBe("Title");
    expect(detailMetadata(page).description).toBe("Summary");
    expect(detailMetadata({ ...page, summary: "" }).description).toBe("Heading Rock & roll");
  });

  it("picks the OG image from page, then settings, then the bundled file", () => {
    const image = (meta: ReturnType<typeof detailMetadata>) =>
      (meta.openGraph?.images as { url: string }[])[0].url;
    expect(image(detailMetadata({ ...page, ogImage: "/a.png" }, "/b.png"))).toBe("/a.png");
    expect(image(detailMetadata(page, "/b.png"))).toBe("/b.png");
    expect(image(detailMetadata(page, ""))).toBe(FALLBACK_OG_IMAGE);
  });

  it("bundles the fallback image", () => {
    expect(existsSync(`public${FALLBACK_OG_IMAGE}`)).toBe(true);
  });
});
