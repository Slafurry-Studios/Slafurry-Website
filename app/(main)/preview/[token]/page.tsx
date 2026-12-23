import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/posts/ArticleReader";
import { getPostByPreviewToken } from "@/lib/queries/posts";

// Always read the latest autosave, and never cache an unpublished post.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preview - Slafurry Studios",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PostPreviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const post = await getPostByPreviewToken(token);
  if (!post) notFound();

  return (
    <ArticleReader
      post={post}
      prevPost={null}
      nextPost={null}
      basePath={post.category === "NEWS" ? "/news" : "/devlog"}
      comments={[]}
      preview
    />
  );
}
