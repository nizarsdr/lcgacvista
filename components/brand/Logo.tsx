import { Mark } from "./Mark";

/**
 * Full lock-up: mark + "LEGAC VISTA" wordmark with "PROPERTIES" beneath.
 * Set in the site grotesk with wide tracking. Colour follows currentColor:
 * navy on light grounds, white on navy.
 *
 * The wordmark is always Latin and LTR, including on Arabic pages (dir="ltr").
 * Standalone outlined SVG files (navy and white) are in public/brand/.
 */
type LogoProps = {
  className?: string;
  size?: "nav" | "lg";
};

export function Logo({ className = "", size = "nav" }: LogoProps) {
  const lg = size === "lg";
  return (
    <span dir="ltr" lang="en" className={`inline-flex items-center ${lg ? "gap-5" : "gap-3"} ${className}`}>
      <Mark className={lg ? "h-16 w-12" : "h-9 w-[1.6875rem]"} />
      <span className="flex flex-col leading-none" style={{ letterSpacing: 0 }}>
        <span
          className={`font-medium ${lg ? "text-[1.75rem]" : "text-[0.9375rem]"}`}
          style={{ letterSpacing: "0.22em", marginInlineEnd: "-0.22em" }}
        >
          LEGAC VISTA
        </span>
        <span
          className={`font-normal ${lg ? "mt-2 text-[0.75rem]" : "mt-[0.3rem] text-[0.5rem]"}`}
          style={{ letterSpacing: "0.5em", marginInlineEnd: "-0.5em" }}
        >
          PROPERTIES
        </span>
      </span>
    </span>
  );
}
