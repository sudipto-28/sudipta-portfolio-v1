"use client";

import { useEffect, useRef, useState } from "react";
import LogoMark from "@/components/LogoMark";
import { NAV_LINKS, RESUME_URL, SOCIAL_LINKS, SocialIcon } from "@/components/siteData";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const progressRef = useRef<HTMLSpanElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // On scroll: glass background once the page moves, the reading-progress
  // line, and which link is highlighted.
  useEffect(() => {
    // Every section of the page, in order, not only the ones with a nav link:
    // a section without one (About, Reviews, Stack) has to clear the highlight.
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    const linked = new Set<string>(NAV_LINKS.map((l) => l.href));

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }

      // The current section is the last one whose top has passed the middle
      // of the screen. It is highlighted only if the nav has a link to it.
      const middle = window.innerHeight * 0.5;
      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= middle) current = `#${section.id}`;
      }
      setActive(linked.has(current) ? current : "");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // While the mobile menu is open: no page scroll, Escape closes it.
  useEffect(() => {
    if (!open) return;
    const lenis = window.__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";

    // The menu covers the page, so what sits under it is taken out of the
    // tab order and hidden from assistive tech until the menu closes.
    const behind = Array.from(document.querySelectorAll<HTMLElement>(".skip-link, .page, .footer"));
    behind.forEach((el) => el.setAttribute("inert", ""));

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      // Focus was on a menu link that is about to be hidden.
      burgerRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);

    // Wider than this the burger is gone (see the 960px rule in globals.css),
    // so a menu left open by a rotation or resize could not be closed.
    const wide = window.matchMedia("(min-width: 961px)");
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", onWide);

    return () => {
      behind.forEach((el) => el.removeAttribute("inert"));
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      <header className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <div className="nav__bar">
          <a href="#top" className="nav__brand" onClick={() => setOpen(false)}>
            <LogoMark className="nav__mark" />
            <span className="nav__name">Sudipta Mondal</span>
          </a>

          <nav className="nav__links" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={active === link.href ? "is-active" : undefined}
                aria-current={active === link.href ? "true" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav__right">
            <a
              className="btn btn--sm btn--ghost nav__resume"
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume <span aria-hidden="true">↗</span>
            </a>
            <a className="btn btn--sm btn--primary nav__cta" href="#contact">
              Let&apos;s talk
            </a>
            <button
              ref={burgerRef}
              type="button"
              className="nav__burger"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="nav__progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </header>

      <div id="mobile-menu" className={`menu${open ? " is-open" : ""}`} hidden={!open}>
        <nav className="menu__links" aria-label="Mobile">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              style={{ animationDelay: `${60 + i * 50}ms` }}
            >
              <span className="menu__index">0{i + 1}</span>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a className="btn btn--primary" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            Resume <span aria-hidden="true">↗</span>
          </a>
          <div className="socials">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.title}>
                <SocialIcon id={s.id} size={17} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
