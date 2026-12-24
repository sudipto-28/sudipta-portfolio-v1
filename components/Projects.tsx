"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import SectionHead from "@/components/SectionHead";
import { CLIENT_WORK, PROJECTS, SECTIONS, type Project } from "@/lib/content";

/** What the video dialog needs: a product card or a client-work row with a video. */
type Playable = Pick<Project, "name" | "kind" | "videoId">;

type Playing = { project: Playable; trigger: HTMLElement };

function VideoModal({ project, trigger, onClose }: Playing & { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const lenis = window.__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    // Everything behind the dialog is taken out of the tab order and hidden
    // from assistive tech while the video is open.
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(".page, .nav, .footer, .menu")
    );
    behind.forEach((el) => el.setAttribute("inert", ""));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => el.removeAttribute("inert"));
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      // Hand focus back to the card that opened the video.
      trigger.focus({ preventScroll: true });
    };
  }, [onClose, trigger]);

  return createPortal(
    <div className="modal" role="dialog" aria-modal="true" aria-label={`${project.name} walkthrough video`}>
      <button type="button" className="modal__backdrop" aria-label="Close video" onClick={onClose} tabIndex={-1} />
      <div className="modal__panel">
        <div className="modal__bar">
          <p className="label">
            {project.name} · {project.kind}
          </p>
          <button ref={closeRef} type="button" className="modal__close" onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className="modal__frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${project.videoId}?autoplay=1&rel=0`}
            title={`${project.name} walkthrough`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Projects() {
  const head = SECTIONS.work;
  const [playing, setPlaying] = useState<Playing | null>(null);

  const open = (project: Playable, trigger: HTMLElement) => setPlaying({ project, trigger });
  const close = useCallback(() => setPlaying(null), []);

  return (
    <section id="work" className="section work">
      <div className="work__intro" data-scene="2" data-alpha="0.8" data-hold="0.2">
        <div className="wrap">
          <SectionHead
            eyebrow={head.eyebrow}
            title={head.title}
            accent={head.accent}
            lead={head.lead}
            className="section-head--hero"
          />
        </div>
      </div>

      <div className="wrap work__body" data-scene="2" data-alpha="0.3">
        <div className="work__grid">
          {PROJECTS.map((project, i) => (
            <div
              key={project.name}
              className={`work__cell${project.wide ? " work__cell--wide" : ""}`}
              data-reveal
              style={{ "--d": `${(i % 3) * 80}ms` } as CSSProperties}
            >
              <article className="proj card" data-spot data-tilt>
                <button
                  type="button"
                  className="proj__media"
                  onClick={(e) => open(project, e.currentTarget)}
                  aria-label={`Play the ${project.name} walkthrough video`}
                >
                  <Image
                    src={`https://img.youtube.com/vi/${project.videoId}/${project.hd ? "maxresdefault" : "hqdefault"}.jpg`}
                    alt=""
                    fill
                    sizes={
                      project.wide
                        ? "(max-width: 900px) 100vw, 640px"
                        : "(max-width: 900px) 100vw, 430px"
                    }
                  />
                  <span className="proj__play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </button>
                <div className="proj__body">
                  <p className="label">{project.kind}</p>
                  <h3 className="proj__name">{project.name}</h3>
                  {project.role ? <p className="proj__role">{project.role}</p> : null}
                  <p className="proj__desc">{project.desc}</p>
                  <ul className="chips chips--sm" aria-label="Stack">
                    {project.stack.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                  <div className="proj__links">
                    <button
                      type="button"
                      className="text-link"
                      onClick={(e) => open(project, e.currentTarget)}
                    >
                      Watch the walkthrough <span aria-hidden="true">▸</span>
                    </button>
                    {project.live ? (
                      <a className="text-link" href={project.live} target="_blank" rel="noopener noreferrer">
                        Live site <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="clients">
          <h3 className="label clients__title" data-reveal>
            More client work
          </h3>
          {CLIENT_WORK.map((item, i) => (
            <div
              key={item.name}
              className="clients__row"
              data-reveal
              style={{ "--d": `${i * 80}ms` } as CSSProperties}
            >
              <h4 className="clients__name">{item.name}</h4>
              <p className="label clients__kind">{item.kind}</p>
              <div className="clients__desc">
                <p>{item.desc}</p>
                {item.videoId ? (
                  <button
                    type="button"
                    className="text-link clients__watch"
                    onClick={(e) =>
                      open(
                        { name: item.name, kind: item.kind, videoId: item.videoId as string },
                        e.currentTarget
                      )
                    }
                    aria-label={`Play the ${item.name} walkthrough video`}
                  >
                    Watch the walkthrough <span aria-hidden="true">▸</span>
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {playing ? (
        <VideoModal project={playing.project} trigger={playing.trigger} onClose={close} />
      ) : null}
    </section>
  );
}
