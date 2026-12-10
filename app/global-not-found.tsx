import Link from "next/link";
import "./globals.css";
import { latin, mono } from "@/lib/fonts";

/** Fallback for paths outside a locale segment (the proxy redirects most of these). */
export default function NotFound() {
  return (
    <html lang="en" dir="ltr" className={`${latin.variable} ${mono.variable}`}>
      <body>
        <main className="frame flex min-h-svh flex-col justify-center gap-8">
          <span className="mono text-muted">404</span>
          <h1 className="display text-display-l">No view from here.</h1>
          <Link href="/en" className="label link-wipe self-start">Return to the start</Link>
        </main>
      </body>
    </html>
  );
}
