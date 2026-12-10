import { Crosshair } from "./Crosshair";

/**
 * Section header: a full-width hairline with a tabular section number and an
 * uppercase label, crosshairs at both ends of the rule.
 *
 *   + ───────────────────────────────────────────── +
 *   02      APPROACH                        LVP / UAE
 */
type SectionHeadProps = {
  number: string;
  label: string;
  /** Optional data on the inline-end side, e.g. a count or a reference. */
  aside?: React.ReactNode;
  id?: string;
};

export function SectionHead({ number, label, aside, id }: SectionHeadProps) {
  return (
    <div className="relative border-t border-rule pt-4">
      <Crosshair className="-top-[6px] -start-[5px]" />
      <Crosshair className="-top-[6px] -end-[5px]" />
      <div className="grid-12 items-baseline">
        <span className="mono col-span-1 text-muted" lang="en">
          {number}
        </span>
        <h2 id={id} className="label col-span-2 md:col-span-5">
          {label}
        </h2>
        {aside && <div className="label col-span-1 text-end text-muted md:col-span-6">{aside}</div>}
      </div>
    </div>
  );
}
