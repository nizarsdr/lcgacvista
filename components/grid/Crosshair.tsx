/**
 * A "+" registration mark placed on a grid intersection.
 * Position with logical insets so marks mirror in RTL, e.g.
 * <Crosshair className="-top-[5px] -start-[5px]" />
 */
export function Crosshair({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 11 11"
      className={`pointer-events-none absolute h-[11px] w-[11px] text-navy-2 dark-section:text-steel ${className}`}
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M5.5 0v11M0 5.5h11" />
    </svg>
  );
}
