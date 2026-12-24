/**
 * The "SM" logo mark: one continuous line that writes both letters and ends in a dot.
 * Colours come from the theme (--amber for the line, --ember for the dot).
 * Decorative here: the name is always shown as text beside it.
 */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="224 381 578 262"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id="logo-mark-cut" maskUnits="userSpaceOnUse" x="200" y="360" width="640" height="320">
          <rect x="200" y="360" width="640" height="320" fill="#fff" />
          <circle cx="765" cy="606" r="48" fill="#000" />
        </mask>
      </defs>
      <g mask="url(#logo-mark-cut)">
        <path
          fill="none"
          stroke="var(--amber)"
          strokeWidth="36"
          strokeLinejoin="round"
          d="M 244 618 H 435 A 53 53 0 0 0 435 512 H 301.5 A 53.5 53.5 0 0 1 301.5 405 H 525 A 30 30 0 0 1 553.6 426 L 594 553.4 A 29.4 29.4 0 0 0 650 553.4 L 688.2 432.5 A 39.3 39.3 0 0 1 765 444.3 V 600"
        />
        <path fill="var(--amber)" d="M 462 405 V 484 A 84 84 0 0 1 498 503 V 405 Z" />
      </g>
      <circle cx="765" cy="606" r="30" fill="var(--ember)" />
    </svg>
  );
}
