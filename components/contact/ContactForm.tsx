"use client";

import { submitContactMessage } from "@/lib/actions/contact";
import { IconSend, IconLoader2, IconCheck, IconAlertTriangle } from "@tabler/icons-react";
import { PillButton } from "@/components/ui/PillButton";
import { TurnstileWidget } from "@/components/captcha/TurnstileWidget";
import { useCaptchaForm } from "@/components/captcha/useCaptchaForm";

export function ContactForm() {
  const {
    state,
    isPending,
    formRef,
    formAction,
    onSubmit,
    turnstileToken,
    setTurnstileToken,
    captchaKey,
  } = useCaptchaForm(submitContactMessage);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  return (
    <div className="mt-10 pixel-border bg-neutral-50 p-6 dark:bg-neutral-900/50">
      <h3 className="font-display text-xl font-semibold tracking-tight">
        Leave a message
      </h3>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Messages are reviewed before responding.
      </p>

      {state?.ok === true && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xl text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
          <IconCheck size={16} />
          {state.message}
        </div>
      )}

      {state?.ok === false && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xl text-red-700 dark:bg-red-900/30 dark:text-red-300">
          <IconAlertTriangle size={16} />
          {state.error}
        </div>
      )}

      <form ref={formRef} action={formAction} onSubmit={onSubmit} className="mt-6 space-y-4">
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          aria-hidden="true"
          suppressHydrationWarning
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Name
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={100}
              className="w-full pixel-border-sm bg-white px-3 py-2 text-xl outline-none transition-colors focus:ring-1 focus:ring-neutral-900 dark:bg-neutral-900 dark:focus:ring-white"
              placeholder="Your name"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              required
              type="email"
              className="w-full pixel-border-sm bg-white px-3 py-2 text-xl outline-none transition-colors focus:ring-1 focus:ring-neutral-900 dark:bg-neutral-900 dark:focus:ring-white"
              placeholder="you@example.com"
            />
            <p className="mt-1 text-[10px] text-neutral-400 dark:text-neutral-500">
              Not published — used for contact only.
            </p>
          </div>
        </div>

        <textarea
          name="message"
          rows={6}
          required
          maxLength={2000}
          className="w-full resize-y pixel-border-sm bg-white px-3 py-2 text-xl outline-none transition-colors focus:ring-1 focus:ring-neutral-900 dark:bg-neutral-900 dark:focus:ring-white"
          placeholder="Write your message..."
        />

        <div>
          <label
            htmlFor="category"
            className="mb-1 block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue="GENERAL"
            className="w-full pixel-border-sm bg-transparent px-4 py-2.5 font-display text-xl outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
          >
            <option value="GENERAL">General inquiry</option>
            <option value="BUSINESS">Business partnership</option>
            <option value="PRESS">Press/media</option>
          </select>
        </div>

        <input type="hidden" name="turnstileToken" value={turnstileToken} />

        {siteKey && (
          <TurnstileWidget
            siteKey={siteKey}
            onVerify={setTurnstileToken}
            resetKey={captchaKey}
          />
        )}

        <PillButton
          size="sm"
          type="submit"
          disabled={isPending}
          icon={isPending ? <IconLoader2 size={16} className="animate-spin" /> : <IconSend size={16} />}
          className="w-full sm:w-auto"
        >
          {isPending ? "Sending…" : "Send message"}
        </PillButton>
      </form>
    </div>
  );
}
