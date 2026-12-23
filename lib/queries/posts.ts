import { prisma } from "@/lib/prisma";
import { CommentStatus, PostCategory, PostStatus } from "@prisma/client";

// ─── Public type for list cards ────────────────────────────────
export type PostCardData = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  category: "DEVLOG" | "NEWS";
  tags: string[];
  authorName: string;
  publishedAt: string | null;
  commentCount: number;
  featured: boolean;
};

// ─── Public type for article reader ────────────────────────────
export type PostArticleData = PostCardData & {
  content: string; // HTML from Tiptap
  metaTitle: string | null;
  metaDescription: string | null;
  ogImage: string | null;
};

// ─── Query helpers ─────────────────────────────────────────────

// Visitors only see approved comments, so only those are counted.
const PUBLIC_COMMENT_COUNT = {
  select: { comments: { where: { status: CommentStatus.APPROVED } } },
} as const;

type CardRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  category: PostCategory;
  tags: string[];
  authorName: string;
  publishedAt: Date | null;
  _count: { comments: number };
  featured: boolean;
};

function toCardData(row: CardRow): PostCardData {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    coverImageAlt: row.coverImageAlt,
    category: row.category,
    tags: row.tags,
    authorName: row.authorName,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    commentCount: row._count.comments,
    featured: row.featured,
  };
}

/** Fetch published posts for a category (list view). */
export async function getPublishedPosts(
  category: PostCategory,
  limit?: number
): Promise<PostCardData[]> {
  try {
    const rows = await prisma.post.findMany({
      where: { category, status: PostStatus.PUBLISHED, isHidden: false },
      orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        coverImageAlt: true,
        category: true,
        tags: true,
        authorName: true,
        publishedAt: true,
        featured: true,
        _count: PUBLIC_COMMENT_COUNT,
      },
      ...(limit ? { take: limit } : {}),
    });
    return rows.map(toCardData);
  } catch {
    return [];
  }
}

/** Fetch featured posts (for hero/hero sections). */
export async function getFeaturedPosts(
  category: PostCategory,
  limit?: number
): Promise<PostCardData[]> {
  try {
    const rows = await prisma.post.findMany({
      where: {
        category,
        status: PostStatus.PUBLISHED,
        isHidden: false,
        featured: true,
      },
      orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        coverImageAlt: true,
        category: true,
        tags: true,
        authorName: true,
        publishedAt: true,
        featured: true,
        _count: PUBLIC_COMMENT_COUNT,
      },
      ...(limit ? { take: limit } : {}),
    });
    return rows.map(toCardData);
  } catch {
    return [];
  }
}

/** Fetch a single published post by slug (article view). */
export async function getPostBySlug(
  slug: string,
  category: PostCategory
): Promise<PostArticleData | null> {
  try {
    const row = await prisma.post.findFirst({
      where: { slug, category, status: PostStatus.PUBLISHED, isHidden: false },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        coverImageAlt: true,
        category: true,
        tags: true,
        authorName: true,
        publishedAt: true,
        featured: true,
        _count: PUBLIC_COMMENT_COUNT,
        content: true,
        metaTitle: true,
        metaDescription: true,
        ogImage: true,
      },
    });
    if (!row) return null;
    return {
      ...toCardData(row),
      content: row.content,
      metaTitle: row.metaTitle,
      metaDescription: row.metaDescription,
      ogImage: row.ogImage,
    };
  } catch {
    return null;
  }
}

/** Fetch adjacent (prev/next) published posts for navigation. */
export async function getAdjacentPosts(
  currentSlug: string,
  category: PostCategory
): Promise<{ prev: PostCardData | null; next: PostCardData | null }> {
  try {
    const current = await prisma.post.findUnique({
      where: { slug: currentSlug },
      select: { publishedAt: true, prevPostId: true, nextPostId: true },
    });
    if (!current) return { prev: null, next: null };

    let prev: PostCardData | null = null;
    let next: PostCardData | null = null;

    const cardFields = {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverImage: true,
      coverImageAlt: true,
      category: true,
      tags: true,
      authorName: true,
      publishedAt: true,
      featured: true,
      _count: PUBLIC_COMMENT_COUNT,
    } as const;

    // Prev: manual override → fallback to publishedAt order
    if (current.prevPostId) {
      const row = await prisma.post.findFirst({
        where: { id: current.prevPostId, status: PostStatus.PUBLISHED, isHidden: false },
        select: cardFields,
      });
      if (row) prev = toCardData(row);
    }
    if (!prev && current.publishedAt) {
      const row = await prisma.post.findFirst({
        where: {
          category,
          status: PostStatus.PUBLISHED,
          isHidden: false,
          publishedAt: { gt: current.publishedAt },
        },
        orderBy: { publishedAt: "asc" },
        select: cardFields,
      });
      if (row) prev = toCardData(row);
    }

    // Next: manual override → fallback to publishedAt order
    if (current.nextPostId) {
      const row = await prisma.post.findFirst({
        where: { id: current.nextPostId, status: PostStatus.PUBLISHED, isHidden: false },
        select: cardFields,
      });
      if (row) next = toCardData(row);
    }
    if (!next && current.publishedAt) {
      const row = await prisma.post.findFirst({
        where: {
          category,
          status: PostStatus.PUBLISHED,
          isHidden: false,
          publishedAt: { lt: current.publishedAt },
        },
        orderBy: { publishedAt: "desc" },
        select: cardFields,
      });
      if (row) next = toCardData(row);
    }

    return { prev, next };
  } catch {
    return { prev: null, next: null };
  }
}

/** Get all unique tags for published posts in a category. */
export async function getPostTags(
  category: PostCategory
): Promise<string[]> {
  try {
    const rows = await prisma.post.findMany({
      where: { category, status: PostStatus.PUBLISHED, isHidden: false },
      select: { tags: true },
    });
    const allTags = rows.flatMap((r) => r.tags);
    return [...new Set(allTags)].sort();
  } catch {
    return [];
  }
}

/**
 * Fetch a post by its secret preview token, whatever its status. Only for the
 * unlisted /preview page: every other public query must filter on PUBLISHED.
 */
export async function getPostByPreviewToken(token: string): Promise<PostArticleData | null> {
  try {
    const row = await prisma.post.findUnique({
      where: { previewToken: token },
      include: { _count: { select: { comments: true } } },
    });
    if (!row) return null;
    return {
      ...toCardData(row),
      content: row.content,
      metaTitle: row.metaTitle,
      metaDescription: row.metaDescription,
      ogImage: row.ogImage,
    };
  } catch {
    return null;
  }
}
