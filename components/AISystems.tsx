import type { CSSProperties } from "react";
import SectionHead from "@/components/SectionHead";
import { AI_SYSTEMS, SECTIONS, STEP_LEGEND, type Pipeline } from "@/lib/content";

const KIND_NAME = {
  auto: "Automation step",
  llm: "LLM step",
  human: "Human step",
  out: "Output",
} as const;

/**
 * A pipeline drawn as a row of steps under a rail. A pulse travels the rail on
 * a loop and each step lights as it passes, so the diagram reads as running.
 */
function PipelineDiagram({ pipeline }: { pipeline: Pipeline }) {
  const n = pipeline.steps.length;
  return (
    <div className="pipe" style={{ "--n": n } as CSSProperties}>
      <p className="label pipe__label">{pipeline.label}</p>
      <div className="pipe__body">
        <div className="pipe__rail" aria-hidden="true">
          <span className="pipe__pulse" />
        </div>
        <ol className="pipe__track">
          {pipeline.steps.map((step, i) => (
            <li
              key={step.tag}
              className={`pipe__node pipe__node--${step.kind}`}
              style={{ "--i": i } as CSSProperties}
            >
              <span className="pipe__tag">
                {step.tag}
                <span className="sr-only"> ({KIND_NAME[step.kind]})</span>
              </span>
              <strong className="pipe__title">{step.title}</strong>
              <span className="pipe__text">{step.text}</span>
            </li>
          ))}
        </ol>
      </div>
      {pipeline.loop ? (
        <p className="pipe__loop">
          <span aria-hidden="true">↺</span> {pipeline.loop}
        </p>
      ) : null}
    </div>
  );
}

export default function AISystems() {
  const head = SECTIONS.systems;
  return (
    <section id="systems" className="section systems">
      <div
        className="systems__intro"
        data-scene="1"
        data-alpha="0.85"
        data-x="0.95"
        data-scale="0.62"
        data-hold="0.3"
        data-follow
      >
        <div className="wrap">
          <SectionHead
            eyebrow={head.eyebrow}
            title={head.title}
            accent={head.accent}
            lead={head.lead}
            className="section-head--hero section-head--side"
          />
          <ul className="legend" data-reveal style={{ "--d": "240ms" } as CSSProperties}>
            {STEP_LEGEND.map((item) => (
              <li key={item.kind} className={`legend__item legend__item--${item.kind}`}>
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wrap systems__list" data-scene="1" data-alpha="0.3">
        {AI_SYSTEMS.map((system, i) => (
          <article key={system.id} id={system.id} className="system card" data-spot data-reveal>
            <header className="system__head">
              <span className="system__num" aria-hidden="true">
                0{i + 1}
              </span>
              <div className="system__titles">
                <p className="label">{system.kind}</p>
                <h3 className="h3">{system.title}</h3>
              </div>
              <p className="label system__period">{system.period}</p>
            </header>

            <p className="system__summary">{system.summary}</p>

            {system.pipelines.map((pipeline) => (
              <PipelineDiagram key={pipeline.label} pipeline={pipeline} />
            ))}

            <div className="system__grid">
              <ul className="system__points">
                {system.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className="system__side">
                <dl className="system__stats">
                  {system.stats.map((stat) => (
                    <div key={stat.label}>
                      <dt>{stat.label}</dt>
                      <dd>{stat.value}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="chips chips--notes" aria-label="How it is kept running">
                  {system.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <ul className="chips" aria-label="Stack">
                  {system.stack.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
