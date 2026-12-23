import { notFound } from "next/navigation";
import { followStoredRedirect } from "@/lib/queries/redirects";
import { PostCategory } from "@prisma/client";
import { ArticleReader } from "@/components/posts/ArticleReader";
import { getPostBySlug, getAdjacentPosts } from "@/lib/queries/posts";
import { getApprovedPostComments } from "@/lib/queries/comments";
import { getSiteSettings } from "@/lib/queries/home";
import { FALLBACK_OG_IMAGE, detailMetadata } from "@/lib/seo";

export default async function DevlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [post, { prev, next }] = await Promise.all([
    getPostBySlug(slug, PostCategory.DEVLOG),
    getAdjacentPosts(slug, PostCategory.DEVLOG),
  ]);

  if (!post) {
    await followStoredRedirect(`/devlog/${slug}`);
    notFound();
  }

  const comments = await getApprovedPostComments(post.id);

  return (
    <ArticleReader
      post={post}
      prevPost={prev}
      nextPost={next}
      basePath="/devlog"
      comments={comments}
    />
  );
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;

  const [post, settings] = await Promise.all([
    getPostBySlug(slug, PostCategory.DEVLOG),
    getSiteSettings(),
  ]);

  if (!post) {
    return {
      title: "Slafurry Studios - Devlog Article",
      description: "Development blog for Slafurry Studios games",
      openGraph: {
        images: [
          {
            url: FALLBACK_OG_IMAGE,
            alt: "Slafurry Studios",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
      },
    };
  }

  return detailMetadata(
    { ...post, summary: post.excerpt, body: post.content },
    settings?.defaultOgImage
  );
};
