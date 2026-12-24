import type { CSSProperties } from "react";
import { RESUME_URL } from "@/components/siteData";
import { HERO } from "@/lib/content";

export default function Hero() {
  return (
    <section id="top" className="hero" data-scene="0" data-alpha="0.95" data-x="1">
      <div className="wrap hero__inner">
        <p className="hero__status">
          <span className="live-dot" aria-hidden="true" />
          <span>{HERO.status}</span>
          <span className="hero__place">{HERO.place}</span>
        </p>

        <h1 className="display hero__title">
          <span className="line">
            <span style={{ "--d": "0ms" } as CSSProperties}>AI systems that</span>
          </span>
          <span className="line">
            <span style={{ "--d": "80ms" } as CSSProperties}>
              run in <em className="accent">production.</em>
            </span>
          </span>
        </h1>

        <div className="hero__bottom">
          <p className="lead hero__lead">{HERO.lead}</p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#systems">
              See the systems
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </a>
            <a className="btn" href="#contact">
              Get in touch
            </a>
            <a className="btn btn--ghost" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
              Resume <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className="wrap hero__telemetry">
        <div className="telemetry">
          <p className="telemetry__label">
            <span className="live-dot live-dot--amber" aria-hidden="true" />
            {HERO.telemetryLabel}
          </p>
          <dl className="telemetry__grid">
            {HERO.telemetry.map((cell) => (
              <div className="telemetry__cell" key={cell.label}>
                <dt>{cell.label}</dt>
                <dd>{cell.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
