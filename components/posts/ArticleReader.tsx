import Image from "next/image";
import { IconChevronLeft, IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/PlaceholderMedia";
import { formatDate } from "@/lib/format";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { CommentForm } from "@/components/posts/CommentForm";
import { CommentList } from "@/components/posts/CommentList";
import type { PostArticleData, PostCardData } from "@/lib/queries/posts";
import type { PublicComment } from "@/lib/queries/comments";

export function ArticleReader({
  post,
  prevPost,
  nextPost,
  basePath,
  comments,
  preview = false,
}: {
  post: PostArticleData;
  prevPost: PostCardData | null;
  nextPost: PostCardData | null;
  basePath: string;
  comments: PublicComment[];
  /** Shows an unpublished post: no comments, no navigation. */
  preview?: boolean;
}) {
      return (
    <article className="mx-auto max-w-3xl px-6 py-12 md:px-10">
      {preview && (
        <p role="status" className="mb-6 pixel-border-sm px-4 py-2 font-display text-sm">
          Preview: this is the saved version of the post, which may not be published yet.
        </p>
      )}
      <Link
        href={basePath}
        aria-label="Back"
        className="flex h-11 w-11 items-center justify-center pixel-border-sm text-neutral-900 transition-colors dark:text-white"
      >
        <IconChevronLeft size={20} />
      </Link>

      <h1 className="mt-6 font-display text-4xl tracking-wide sm:text-5xl">
        {post.title}
      </h1>

      <p className="mt-2 font-display text-xs text-neutral-500 dark:text-neutral-400">
        &ldquo;by&rdquo; {post.authorName} |{" "}
        {post.publishedAt ? formatDate(post.publishedAt) : ""} |{" "}
        {post.tags[0] ?? "update"} | {post.commentCount} &ldquo;Comments&rdquo;
      </p>

      <div className="mt-6 overflow-hidden rounded-xl relative aspect-[16/9]">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover"
          />
        ) : (
          <PlaceholderImage label={post.title} className="aspect-[16/9] w-full" />
        )}
      </div>
      {post.coverImageAlt && (
        <p className="mt-3 font-display text-xs italic text-neutral-500 dark:text-neutral-400 text-center">
          {post.coverImageAlt}
        </p>
      )}

      <div
        className="mt-8 space-y-5 font-display prose prose-neutral dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeRichText(post.content) }}
      />

      {!preview && (
        <>
          <CommentList comments={comments} />

          <CommentForm postId={post.id} />

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            <NavCard
              post={prevPost}
              basePath={basePath}
              direction="prev"
              label="Previous"
            />
            <NavCard
              post={nextPost}
              basePath={basePath}
              direction="next"
              label="Next"
            />
          </div>
        </>
      )}
    </article>
  );
}

function NavCard({
  post,
  basePath,
  direction,
  label,
}: {
  post: PostCardData | null;
  basePath: string;
  direction: "prev" | "next";
  label: string;
}) {
  if (!post) {
    return <div />;
  }

  const isNext = direction === "next";

  return (
    <Link
      href={`${basePath}/${post.slug}`}
      className={`flex flex-col pixel-border px-6 py-3 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900 ${
        isNext ? "items-end text-right" : "items-start text-left"
      }`}
    >
      <span className="flex items-center gap-1.5 font-display text-xs text-neutral-500 dark:text-neutral-400">
        {!isNext && <IconArrowLeft size={14} />}
        {label}
        {isNext && <IconArrowRight size={14} />}
      </span>
      <span className="line-clamp-1 font-display text-xl font-semibold">
        {post.title}
      </span>
    </Link>
  );
}
