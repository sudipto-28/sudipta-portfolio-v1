"use client";

import type { ComponentType } from "react";
import { useCallback, useEffect, useState } from "react";

type SceneComponent = ComponentType<{ onReady?: () => void }>;

/** Tries a WebGL 2 context on a throwaway canvas, and releases it at once. */
function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

export default function SceneCanvas() {
  const [Scene, setScene] = useState<SceneComponent | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Data saver on: keep the CSS backdrop and never download three.js.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    let cancelled = false;
    let frameA = 0;
    let frameB = 0;
    let idle = 0;
    let timer = 0;

    // three.js and the scene live in their own file, fetched here and never
    // with the page. If that fails, the CSS backdrop simply stays.
    const begin = () => {
      // No WebGL 2, which three.js needs: keep the CSS backdrop and skip the
      // download, which would only end in console errors from three.js.
      if (!hasWebGL()) return;
      performance.mark("scene:load");
      import("./scene/Scene")
        .then((mod) => {
          if (!cancelled) setScene(() => mod.default);
        })
        .catch(() => {});
    };

    // Two frames on, the first paint is on screen. Then wait until the main
    // thread has nothing else to do before fetching and starting the scene.
    frameA = requestAnimationFrame(() => {
      frameB = requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(begin, { timeout: 1500 });
        } else {
          timer = window.setTimeout(begin, 200);
        }
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameA);
      cancelAnimationFrame(frameB);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);

  const handleReady = useCallback(() => setReady(true), []);

  return (
    <div className={`scene${ready ? " is-ready" : ""}`} aria-hidden="true">
      {Scene && <Scene onReady={handleReady} />}
    </div>
  );
}
