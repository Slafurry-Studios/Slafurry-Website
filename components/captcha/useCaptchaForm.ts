"use client";

import {
  startTransition,
  useActionState,
  useCallback,
  useRef,
  useState,
  type FormEvent,
} from "react";

type FormResult = { ok: true; message: string } | { ok: false; error: string };
type FormAction = (prev: FormResult | null, formData: FormData) => Promise<FormResult>;

/**
 * State for a public form protected by Turnstile.
 *
 * Submitting through `onSubmit` instead of only `<form action>` matters: React
 * resets a form after its action finishes, even when the server rejected it,
 * and the visitor would lose their text. Here the form is cleared only on
 * success. `action` stays on the form for visitors without JavaScript.
 */
export function useCaptchaForm(action: FormAction) {
  const formRef = useRef<HTMLFormElement>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const submit = useCallback<FormAction>(
    async (prev, formData) => {
      let result: FormResult;
      try {
        result = await action(prev, formData);
      } catch {
        result = { ok: false, error: "Could not send your message. Please try again." };
      }
      // Turnstile tokens work once, so every attempt needs a new one.
      setTurnstileToken("");
      setCaptchaKey((key) => key + 1);
      if (result.ok) formRef.current?.reset();
      return result;
    },
    [action]
  );

  const [state, formAction, isPending] = useActionState(submit, null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, isPending, formRef, formAction, onSubmit, turnstileToken, setTurnstileToken, captchaKey };
}
