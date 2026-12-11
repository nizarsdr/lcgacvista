/**
 * Slow marquee of community names. Pure CSS: the list is rendered twice and
 * the track moves half its width per cycle (reversed in RTL). Pauses on hover;
 * static for reduced motion. The duplicate is hidden from assistive tech.
 */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((name) => (
        <li key={name} className="display flex items-center whitespace-nowrap text-display-m">
          <span className="px-[clamp(1.25rem,3vw,3rem)]">{name}</span>
          <span aria-hidden="true" className="h-2 w-2 shrink-0 border border-current" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden border-y border-rule py-6 md:py-8" aria-label={label} role="region">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
