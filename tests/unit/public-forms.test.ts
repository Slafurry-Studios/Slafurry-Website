import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  post: { findUnique: vi.fn() },
  game: { findUnique: vi.fn() },
  comment: { create: vi.fn() },
  contactMessage: { create: vi.fn() },
}));
const checkRateLimit = vi.hoisted(() => vi.fn());

vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/actions/turnstile", () => ({ verifyTurnstile: async () => ({ success: true }) }));
vi.mock("@/lib/actions/form-guards", () => ({
  checkHoneypot: async () => ({ isBot: false }),
  checkRateLimit,
}));

import { submitComment } from "@/lib/actions/comment";
import { submitContactMessage } from "@/lib/actions/contact";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const comment = { authorName: "A", authorEmail: "a@example.com", content: "Hi" };
const contact = { name: "A", email: "a@example.com", message: "Hi", category: "PRESS" };

beforeEach(() => {
  vi.clearAllMocks();
  checkRateLimit.mockResolvedValue({ allowed: true });
});

describe("submitComment", () => {
  it("accepts a comment on a visible, published post", async () => {
    db.post.findUnique.mockResolvedValue({ status: "PUBLISHED", isHidden: false });
    expect((await submitComment(null, form({ ...comment, postId: "p" }))).ok).toBe(true);
    expect(db.comment.create).toHaveBeenCalledOnce();
  });

  it("rejects hidden posts and games", async () => {
    db.post.findUnique.mockResolvedValue({ status: "PUBLISHED", isHidden: true });
    db.game.findUnique.mockResolvedValue({ isHidden: true });
    expect((await submitComment(null, form({ ...comment, postId: "p" }))).ok).toBe(false);
    expect((await submitComment(null, form({ ...comment, gameId: "g" }))).ok).toBe(false);
    expect(db.comment.create).not.toHaveBeenCalled();
  });
});

describe("submitContactMessage", () => {
  it("stores a valid message", async () => {
    expect((await submitContactMessage(null, form(contact))).ok).toBe(true);
    expect(db.contactMessage.create).toHaveBeenCalledOnce();
  });

  it("rejects unknown categories without using up the rate limit", async () => {
    for (const category of ["OTHER", "toString", ""]) {
      expect((await submitContactMessage(null, form({ ...contact, category }))).ok).toBe(false);
    }
    expect(checkRateLimit).not.toHaveBeenCalled();
    expect(db.contactMessage.create).not.toHaveBeenCalled();
  });
});
