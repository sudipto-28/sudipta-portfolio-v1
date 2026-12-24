import type { CSSProperties } from "react";
import SectionHead from "@/components/SectionHead";
import { SECTIONS, STACK } from "@/lib/content";

export default function Stack() {
  const head = SECTIONS.stack;
  return (
    <section id="stack" className="section stack" data-scene="4" data-alpha="0.38">
      <div className="wrap">
        <SectionHead eyebrow={head.eyebrow} title={head.title} accent={head.accent} />

        <div className="stack__grid">
          {STACK.map((group, i) => (
            <div
              key={group.group}
              className="stack__group"
              data-reveal
              style={{ "--d": `${i * 80}ms` } as CSSProperties}
            >
              <h3 className="label stack__title">
                <span aria-hidden="true">0{i + 1}</span> {group.group}
              </h3>
              <ul className="chips chips--lg">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
