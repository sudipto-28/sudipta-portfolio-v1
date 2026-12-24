import type { CSSProperties } from "react";
import SectionHead from "@/components/SectionHead";
import { EXPERIENCE, SECTIONS } from "@/lib/content";

export default function Experience() {
  const head = SECTIONS.experience;
  return (
    <section id="experience" className="section exp" data-scene="3" data-alpha="0.6" data-alpha-sm="0.3" data-x="1.36">
      <div className="wrap">
        <SectionHead eyebrow={head.eyebrow} title={head.title} accent={head.accent} />

        <ol className="timeline">
          {EXPERIENCE.map((job, i) => (
            <li
              key={`${job.role}-${job.period}`}
              className={`timeline__item${job.current ? " is-current" : ""}`}
              data-reveal
              style={{ "--d": `${Math.min(i, 3) * 70}ms` } as CSSProperties}
            >
              <div className="timeline__when">
                <p className="label">{job.period}</p>
                {job.current ? <span className="badge">Now</span> : null}
              </div>
              <div className="timeline__what">
                <h3 className="timeline__role">{job.role}</h3>
                <p className="timeline__company">
                  {job.company} <span aria-hidden="true">·</span> {job.place}
                </p>
                <ul className="timeline__points">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
