import { NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/queries/posts";
import { buildRssFeed } from "@/lib/rss";

export async function GET() {
  const posts = await getPublishedPosts("DEVLOG", 20);
  const rss = buildRssFeed(
    {
      title: "Slafurry Studios - Devlog",
      description: "Development blog for Slafurry Studios games",
      path: "/devlog",
    },
    posts
  );

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml",
    },
  });
}
