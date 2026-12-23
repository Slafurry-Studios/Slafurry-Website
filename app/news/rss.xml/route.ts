import { NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/queries/posts";
import { buildRssFeed } from "@/lib/rss";

export async function GET() {
  const posts = await getPublishedPosts("NEWS", 20);
  const rss = buildRssFeed(
    {
      title: "Slafurry Studios - News",
      description: "Latest studio news and updates",
      path: "/news",
    },
    posts
  );

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml",
    },
  });
}
