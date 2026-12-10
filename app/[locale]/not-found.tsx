import Link from "next/link";

/** 404 inside a locale (unknown property reference, community slug, etc.). */
export default function LocaleNotFound() {
  return (
    <section className="frame flex min-h-[70svh] flex-col justify-center gap-8 py-24">
      <span className="mono text-muted" lang="en">404</span>
      <h1 className="display text-display-l" lang="en">No view from here.</h1>
      <Link href="/" className="label link-wipe self-start" lang="en">Return to the start</Link>
    </section>
  );
}
