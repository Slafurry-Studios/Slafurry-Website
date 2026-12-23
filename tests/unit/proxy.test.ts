import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { CookieStore, SessionResult } from "@/lib/auth/adapter";

const getProxySession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/proxy-session", () => ({ getProxySession }));

import { proxy } from "@/proxy";

const USER = { id: "1", email: null, name: null };

/** Mimics Supabase: rotates the session cookie, then returns the user. */
function refreshSession(user: SessionResult["user"]) {
  getProxySession.mockImplementation(async (cookies: CookieStore) => {
    cookies.setAll([{ name: "sb", value: "new", options: { httpOnly: true, path: "/" } }]);
    return { user };
  });
}

function request(path: string, init?: { method?: string; headers?: Record<string, string> }) {
  return new NextRequest(`https://example.com${path}`, {
    ...init,
    headers: { cookie: "sb=old; other=1", ...init?.headers },
  });
}

beforeEach(() => {
  getProxySession.mockReset();
});

describe("proxy session refresh", () => {
  it("gives the refreshed cookie to the page and the browser", async () => {
    refreshSession(USER);
    const res = await proxy(request("/admin/posts"));
    expect(res.headers.get("x-middleware-request-cookie")).toBe("sb=new; other=1");
    expect(res.cookies.get("sb")).toMatchObject({ value: "new", httpOnly: true, path: "/" });
  });

  it("keeps cookies from several writes", async () => {
    getProxySession.mockImplementation(async (cookies: CookieStore) => {
      cookies.setAll([{ name: "a", value: "1" }]);
      cookies.setAll([{ name: "b", value: "2" }]);
      return { user: USER };
    });
    const res = await proxy(request("/admin"));
    expect(res.cookies.get("a")?.value).toBe("1");
    expect(res.cookies.get("b")?.value).toBe("2");
  });

  it("keeps the refreshed cookie on redirects and API errors", async () => {
    refreshSession(USER);
    const loggedIn = await proxy(request("/admin/login"));
    expect(loggedIn.headers.get("location")).toBe("https://example.com/admin");
    expect(loggedIn.cookies.get("sb")?.value).toBe("new");

    const crossSite = await proxy(
      request("/api/admin/posts", { method: "POST", headers: { "sec-fetch-site": "cross-site" } })
    );
    expect(crossSite.status).toBe(403);
    expect(crossSite.cookies.get("sb")?.value).toBe("new");
  });
});

describe("proxy access rules", () => {
  it("sends visitors without a session to the login page", async () => {
    getProxySession.mockResolvedValue({ user: null });
    const res = await proxy(request("/admin/posts"));
    expect(res.headers.get("location")).toBe("https://example.com/admin/login?returnTo=%2Fadmin%2Fposts");
    expect((await proxy(request("/api/admin/posts"))).status).toBe(401);
  });
});
