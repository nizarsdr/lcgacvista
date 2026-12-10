/**
 * The LegaC Vista mark: the LegaC compass, with a vertical sight-line rising
 * through it to a single point, the view.
 *
 * PLACEHOLDER ARTWORK: drawn for this build as an interpretation of the LegaC
 * compass mark. Replace the geometry with the master LegaC mark when supplied,
 * keeping the added sight-line and the square at its top.
 *
 * Drawn on a 48 × 64 unit grid; uses currentColor so it renders navy or white.
 */
type MarkProps = {
  className?: string;
  title?: string;
  /** Stroke weight in grid units; 1.25 reads as a hairline at nav size. */
  weight?: number;
};

export function Mark({ className, title, weight = 1.25 }: MarkProps) {
  const labelled = Boolean(title);
  return (
    <svg
      viewBox="0 0 48 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="square"
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
    >
      {labelled && <title>{title}</title>}
      {/* Compass ring */}
      <circle cx="24" cy="42" r="16" />
      {/* Cardinal ticks east, west and south, outside the ring */}
      <path d="M4 42h6M38 42h6M24 58v4" />
      {/* Inner compass rose: a slim lozenge on the north–south axis */}
      <path d="M24 30 L27 42 L24 54 L21 42 Z" strokeLinejoin="miter" />
      {/* Sight-line: rises from the centre of the compass to the view */}
      <path d="M24 30V6" />
      {/* The view: a square point at the top of the sight-line */}
      <rect x="21.5" y="1.5" width="5" height="5" fill="currentColor" stroke="none" />
    </svg>
  );
}
