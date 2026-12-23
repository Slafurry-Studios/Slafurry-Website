"use server";

import { prisma } from "@/lib/prisma";
import { ContactStatus, ContactCategory } from "@prisma/client";
import { checkHoneypot, checkRateLimit } from "@/lib/actions/form-guards";
import { verifyTurnstile } from "@/lib/actions/turnstile";
import { headers } from "next/headers";
import { createHash } from "crypto";

type ContactResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

// Resend configuration — set NEXT_PUBLIC_RESEND_API_KEY and/or RESEND_API_KEY
// in your environment to enable email notifications.
const RES_API_KEY = process.env.NEXT_PUBLIC_RESEND_API_KEY || process.env.RESEND_API_KEY;
const RES_SENDER = "Slafurry Studios <onboarding@resend.dev>";

// Map form categories to delivery email addresses
const CATEGORY_EMAILS: Record<ContactCategory, string> = {
  GENERAL: "hello@slafurrystudios.com",
  BUSINESS: "business@slafurrystudios.com",
  PRESS: "press@slafurrystudios.com",
};

function isContactCategory(value: string): value is ContactCategory {
  return Object.hasOwn(CATEGORY_EMAILS, value);
}

export async function submitContactMessage(
  _prevState: ContactResult | null,
  formData: FormData
): Promise<ContactResult> {
  // Headers must be read before any other awaits (Next.js restriction).
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 16);

  // ─── Honeypot check ───
  const honeypotResult = await checkHoneypot(formData, "company");
  if (honeypotResult.isBot) {
    return { ok: false, error: "Spam detected." };
  }

  // ─── Captcha (Turnstile) ───
  const captcha = await verifyTurnstile(
    String(formData.get("turnstileToken") ?? "").trim()
  );
  if (!captcha.success) {
    return {
      ok: false,
      error: `Captcha verification failed.${captcha.error ? ` (${captcha.error})` : ""} Please try again.`,
    };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const category = String(formData.get("category") ?? "GENERAL").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || name.length > 100)
    return { ok: false, error: "Name is required (max 100 chars)." };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { ok: false, error: "A valid email is required." };
  if (!isContactCategory(category))
    return { ok: false, error: "Please pick a category from the list." };
  if (!message || message.length > 2000)
    return { ok: false, error: "Message is required (max 2000 chars)." };

  // ─── Rate limit ───
  const rateLimit = await checkRateLimit("contact", 3, 60 * 60 * 1000, ip);
  if (!rateLimit.allowed) {
    return { ok: false, error: rateLimit.reason };
  }

  // Persist to database
  await prisma.contactMessage.create({
    data: {
      name,
      email,
      category,
      message,
      status: "NEW" as ContactStatus,
      ipHash,
    },
  });

  // Attempt email notification via Resend (best-effort — failure does not block submit)
  try {
    if (RES_API_KEY) {
      const targetEmail = CATEGORY_EMAILS[category];

      const res = await fetch(`https://api.resend.com/emails`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RES_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: RES_SENDER,
          to: [targetEmail],
          subject: `New contact form — ${category}`,
          text: `
Name: ${name}
Email: ${email}
Category: ${category}
Message: ${message}
IP hash: ${ipHash}
          `,
        }),
      });
      // fetch only throws on network errors, so a rejected email needs its own check.
      if (!res.ok) {
        console.error("Resend rejected the email:", res.status, await res.text());
      }
    }
  } catch (err) {
    // Resend failure is non-blocking — the message is still saved to the DB
    console.error("Resend email failed:", err);
  }

  return { ok: true, message: "Message submitted! It will be reviewed shortly." };
}