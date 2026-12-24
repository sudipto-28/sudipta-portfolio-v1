import { MARQUEE } from "@/lib/content";

/** Decorative band of the things he does. The same words appear as real text elsewhere. */
export default function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <div className="marquee__row" key={copy}>
            {row.map((word, i) => (
              <span className="marquee__item" key={`${copy}-${i}`}>
                {word}
                <i className="marquee__star">✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
