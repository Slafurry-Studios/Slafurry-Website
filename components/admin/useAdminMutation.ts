"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";

type Mutation = {
  url: string;
  method: "PUT" | "DELETE";
  body?: unknown;
  success: { title: string; description?: string };
};

/**
 * Sends a change from an admin list and reports what really happened. `fetch`
 * doesn't throw on a 4xx/5xx answer, so the status is checked before the
 * success toast.
 */
export function useAdminMutation() {
  const router = useRouter();
  const { toast } = useToast();

  return async function mutate({ url, method, body, success }: Mutation): Promise<void> {
    try {
      const res = await fetch(url, {
        method,
        ...(body !== undefined && {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({
          title: "Error",
          description: data?.error || "The change was not saved. Please try again.",
          type: "error",
        });
        return;
      }
      toast({ ...success, type: "success" });
      router.refresh();
    } catch {
      toast({
        title: "Error",
        description: "Network error. Please try again.",
        type: "error",
      });
    }
  };
}
