import { SectionHead } from "./SectionHead";

/** Temporary page body for sections built in later stages. */
export function StubPage({ number, title, label, body }: { number: string; title: string; label: string; body: string }) {
  return (
    <section className="frame min-h-[70svh] py-16 md:py-24">
      <SectionHead number={number} label={label} />
      <h1 className="display mt-12 text-display-l md:mt-20">{title}</h1>
      <p className="mt-8 max-w-[48ch] text-lead text-muted">{body}</p>
    </section>
  );
}
