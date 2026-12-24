import type { CSSProperties } from "react";
import Image from "next/image";
import CountUp from "@/components/CountUp";
import { ABOUT, SECTIONS } from "@/lib/content";

export default function About() {
  const head = SECTIONS.about;
  const [first, ...rest] = ABOUT.paragraphs;
  return (
    <section id="about" className="section about" data-scene="0" data-alpha="0.3" data-x="0.15">
      <div className="wrap about__grid">
        <figure className="about__portrait" data-reveal>
          <div className="about__frame">
            <Image
              src="/myself.png"
              alt="Portrait of Sudipta Mondal"
              width={1122}
              height={1402}
              sizes="(max-width: 599px) 92vw, (max-width: 960px) 40vw, 420px"
            />
          </div>
          <figcaption>
            <span>Sudipta Mondal</span>
            <span>Dhaka, Bangladesh</span>
          </figcaption>
        </figure>

        {/* Two blocks, so a tablet can put the first beside the portrait and
            run the second across the full width below it. */}
        <div className="about__intro">
          <p className="eyebrow" data-reveal>
            {head.eyebrow}
          </p>
          <h2 className="h2" data-reveal style={{ "--d": "80ms" } as CSSProperties}>
            {head.title} <em className="accent">{head.accent}</em>
          </h2>
          <p className="about__text" data-reveal style={{ "--d": "160ms" } as CSSProperties}>
            {first}
          </p>
        </div>

        <div className="about__more">
          {rest.map((text, i) => (
            <p
              key={i}
              className="about__text"
              data-reveal
              style={{ "--d": `${240 + i * 80}ms` } as CSSProperties}
            >
              {text}
            </p>
          ))}

          <dl className="stats" data-reveal style={{ "--d": "320ms" } as CSSProperties}>
            {ABOUT.stats.map((stat) => (
              <div className="stats__cell" key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>
                  {"prefix" in stat ? stat.prefix : ""}
                  <CountUp end={stat.value} />
                  <span className="stats__suffix">{stat.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
