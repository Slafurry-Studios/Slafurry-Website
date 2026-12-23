import type { Metadata } from "next";
import { IconMail, IconBriefcase } from "@tabler/icons-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSiteSettings } from "@/lib/queries/home";

const FALLBACK_CONTACT_EMAIL = "hello@slafurrystudios.com";
const FALLBACK_BUSINESS_EMAIL = "business@slafurrystudios.com";
const FALLBACK_INTRO =
  "Got a question, a business proposal, or just want to say the joke worked? Pick a channel below.";

export const metadata: Metadata = {
  title: "Contact - Slafurry Studios",
  description: "Get in touch with Slafurry Studios for questions, business or press.",
};

// ISR: edit SiteSettings dari admin muncul tanpa rebuild (maks. 60 detik).
export const revalidate = 60;

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const heading = settings?.contactHeading || "Contact Us";
  const intro = settings?.contactIntro || FALLBACK_INTRO;
  const contactEmail = settings?.contactEmail || FALLBACK_CONTACT_EMAIL;
  const businessEmail = settings?.businessEmail || FALLBACK_BUSINESS_EMAIL;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:px-10">
      <h1 className="font-display text-5xl tracking-wide">{heading}</h1>
      <p className="mt-3 font-display text-lg text-neutral-600 dark:text-neutral-400">
        {intro}
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a
          href={`mailto:${contactEmail}`}
          className="pixel-border p-4 transition-all hover:scale-[1.02]"
        >
          <IconMail size={20} className="text-neutral-700 dark:text-neutral-300" />
          <p className="mt-2 font-display text-lg font-semibold">&ldquo;Say Hello&rdquo;</p>
          <p className="mt-0.5 font-display text-xs text-neutral-500 dark:text-neutral-400">
            &ldquo;General questions, fan mail&rdquo;
          </p>
        </a>
        <a
          href={`mailto:${businessEmail}`}
          className="pixel-border p-4 transition-all hover:scale-[1.02]"
        >
          <IconBriefcase size={20} className="text-neutral-700 dark:text-neutral-300" />
          <p className="mt-2 font-display text-lg font-semibold">&ldquo;Business Inquiries&rdquo;</p>
          <p className="mt-0.5 font-display text-xs text-neutral-500 dark:text-neutral-400">
            &ldquo;Partnerships, press, publishing&rdquo;
          </p>
        </a>
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-8 dark:border-neutral-800">
        <p className="mb-4 font-display text-lg text-neutral-500 dark:text-neutral-400">
          &ldquo;Or send a message directly&rdquo;
        </p>
        <ContactForm />
      </div>
    </div>
  );
}
