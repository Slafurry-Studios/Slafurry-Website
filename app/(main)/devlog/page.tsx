import type { Metadata } from "next";
import { PostCategory } from "@prisma/client";
import { getPublishedPosts, getPostTags } from "@/lib/queries/posts";
import { PostListClient } from "@/components/posts/PostListClient";

export const metadata: Metadata = {
  title: "Devlog - Slafurry Studios",
  description: "How Slafurry Studios builds its games: what worked, what broke and what we learned.",
};

// ISR: devlog baru muncul tanpa rebuild (maks. 60 detik).
export const revalidate = 10;

export default async function DevlogPage() {
  
  const [posts, tags] = await Promise.all([
    getPublishedPosts(PostCategory.DEVLOG),
    getPostTags(PostCategory.DEVLOG),
  ]);

  return (
    <PostListClient
      posts={posts}
      tags={tags}
      heading="Devlog"
      intro="A semi-honest record of what we built, what we broke, and what we swore we'd fix &quot;next update.&quot;"
      subIntro="Progress not guaranteed, entertainment mostly guaranteed."
      searchPlaceholder="Search devlogs..."
    />
  );
}
