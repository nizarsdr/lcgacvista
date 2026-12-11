"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/en";
import { site } from "@/content/site";
import type { Locale } from "@/lib/i18n";

type State = "idle" | "sending" | "sent" | "error" | "not-connected";

/**
 * Enquiry form for one listing. Posts to Formspree as JSON; the reference is
 * sent as a hidden field. A honeypot field catches simple bots. No tracking.
 */
export function EnquiryPanel({ refCode, title, locale, t }: { refCode: string; title: string; locale: Locale; t: Dictionary["property"]["enquiry"] }) {
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const connected = !site.forms.enquiry.includes("[");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return; // bot
    if (!connected) {
      setState("not-connected");
      return;
    }
    setState("sending");
    try {
      const res = await fetch(site.forms.enquiry, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, reference: refCode, listing: title, locale, _subject: `Enquiry ${refCode}` }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
      form.reset();
    } catch {
      setState("error");
    }
  }

  const email = site.contact.email;
  const status =
    state === "sent" ? t.sent : state === "error" ? t.error.replace("{email}", email) : state === "not-connected" ? t.notConnected.replace("{email}", email) : "";

  return (
    <section aria-labelledby={`${id}-h`} className="border-t border-navy pt-6">
      <h2 id={`${id}-h`} className="text-lead">{t.title}</h2>
      <p className="mt-2 text-small text-muted">{t.intro}</p>
      <form onSubmit={onSubmit} className="mt-6 grid gap-5" noValidate={false}>
        <div>
          <label htmlFor={`${id}-name`} className="label text-muted">{t.name}</label>
          <input id={`${id}-name`} name="name" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="label text-muted">{t.email}</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className="field" dir="ltr" />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="label text-muted">{t.phone}</label>
          <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" className="field" dir="ltr" />
        </div>
        <div>
          <label htmlFor={`${id}-msg`} className="label text-muted">{t.message}</label>
          <textarea id={`${id}-msg`} name="message" required className="field" defaultValue={t.messageDefault.replace("{ref}", refCode)} />
        </div>
        {/* honeypot */}
        <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
          <label>
            Leave empty <input name="_gotcha" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="flex gap-3 text-small text-muted">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-navy" />
          <span>
            {t.consent.split(/(privacy policy|سياسة الخصوصية)/).map((part, i) =>
              /privacy policy|سياسة الخصوصية/.test(part) ? (
                // Stage 5 turns the legal links into modals; until then they point at the footer anchors.
                <a key={i} href="#privacy" className="link-wipe text-navy">{part}</a>
              ) : (
                part
              ),
            )}
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="submit" className="btn-line" disabled={state === "sending"}>
            {state === "sending" ? t.sending : t.submit}
          </button>
          <a href={site.contact.whatsapp} className="label link-wipe" rel="noopener" target="_blank">
            {t.whatsapp}
          </a>
        </div>
        <p role="status" aria-live="polite" className="min-h-[1.5em] text-small">
          {status}
        </p>
      </form>
      <p className="mt-2 border-t border-rule pt-4 text-small text-muted">{t.discretion}</p>
    </section>
  );
}
