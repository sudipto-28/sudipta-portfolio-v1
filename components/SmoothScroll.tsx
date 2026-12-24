"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    // People who ask for less motion get the browser's own scrolling.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1.05,
      duration: 1,
      // Where an anchor link stops is set once, in CSS (scroll-margin-top on
      // .section). Lenis reads that itself, so no offset is added here.
      anchors: true,
      stopInertiaOnNavigate: true,
    });

    window.__lenis = lenis;

    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
