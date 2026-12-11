/**
 * Section header: a hairline and an uppercase label. Kept deliberately quiet;
 * `number` and `aside` are accepted for the section index but not shown.
 */
type SectionHeadProps = {
  number?: string;
  label: string;
  aside?: React.ReactNode;
  id?: string;
};

export function SectionHead({ label, id }: SectionHeadProps) {
  return (
    <div className="border-t border-rule pt-4">
      <h2 id={id} className="label">
        {label}
      </h2>
    </div>
  );
}
