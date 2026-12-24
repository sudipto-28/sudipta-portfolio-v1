import type { CSSProperties } from "react";

type Props = {
  eyebrow: string;
  title: string;
  accent: string;
  lead?: string;
  className?: string;
};

/** Eyebrow label, heading with one italic accent, optional intro line. */
export default function SectionHead({ eyebrow, title, accent, lead, className }: Props) {
  return (
    <header className={`section-head${className ? ` ${className}` : ""}`}>
      <p className="eyebrow" data-reveal>
        {eyebrow}
      </p>
      <h2 className="h2" data-reveal style={{ "--d": "80ms" } as CSSProperties}>
        {title} <em className="accent">{accent}</em>
      </h2>
      {lead ? (
        <p className="lead section-head__lead" data-reveal style={{ "--d": "160ms" } as CSSProperties}>
          {lead}
        </p>
      ) : null}
    </header>
  );
}
