"use client";

import { useEffect, useRef } from "react";

/**
 * Page-wide behaviour that does not belong to one section:
 *  - reveals [data-reveal] elements as they scroll into view
 *  - feeds the pointer position to [data-spot] cards (spotlight) and
 *    [data-tilt] cards (tilt)
 *  - a ring that trails the native cursor and grows over things you can click
 */
export default function Effects() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups: (() => void)[] = [];

    // Reveal on scroll.
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reduce) {
      targets.forEach((el) => el.setAttribute("data-revealed", "true"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // Also reveal anything already scrolled past, so a deep link to a
            // later section never leaves blank space above it.
            if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
              entry.target.setAttribute("data-revealed", "true");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -6% 0px" }
      );
      targets.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    if (fine && !reduce) {
      const ring = ringRef.current;
      let tilted: HTMLElement | null = null;
      let rx = -100;
      let ry = -100;
      let px = -100;
      let py = -100;
      let raf = 0;
      let running = false;

      const tick = () => {
        rx += (px - rx) * 0.18;
        ry += (py - ry) * 0.18;
        if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        if (Math.abs(px - rx) + Math.abs(py - ry) > 0.2) {
          raf = requestAnimationFrame(tick);
        } else {
          running = false;
        }
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        px = e.clientX;
        py = e.clientY;
        if (!running) {
          running = true;
          raf = requestAnimationFrame(tick);
        }

        const target = e.target instanceof Element ? e.target : null;
        if (ring) {
          ring.classList.add("is-on");
          ring.classList.toggle(
            "is-hover",
            !!target?.closest("a, button, [role='button'], summary, select, label")
          );
        }

        const spot = target?.closest<HTMLElement>("[data-spot]");
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
          spot.style.setProperty("--my", `${e.clientY - r.top}px`);
        }

        const tilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
        if (tilted && tilted !== tilt) {
          tilted.style.setProperty("--rx", "0deg");
          tilted.style.setProperty("--ry", "0deg");
        }
        if (tilt) {
          const r = tilt.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          tilt.style.setProperty("--rx", `${(-ny * 5).toFixed(2)}deg`);
          tilt.style.setProperty("--ry", `${(nx * 6).toFixed(2)}deg`);
        }
        tilted = tilt;
      };

      const onLeave = () => {
        ring?.classList.remove("is-on");
        if (tilted) {
          tilted.style.setProperty("--rx", "0deg");
          tilted.style.setProperty("--ry", "0deg");
          tilted = null;
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return <div ref={ringRef} className="cursor-ring" aria-hidden="true" />;
}
