"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene as ThreeScene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { FORMATION_WIDTH, buildCloud } from "./formations";
import { fragmentShader, vertexShader } from "./shaders";

const CAMERA_Z = 8;
const FOV = 45;
const HALF_HEIGHT = Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
/** Below this width-to-height ratio the cloud is centred and dimmed. */
const NARROW_ASPECT = 0.95;

/** Vertical placement of each formation: [wide screens, narrow screens]. */
const FORMATION_Y: [number, number][] = [
  [0.1, 1.45],
  [0, -1.9],
  [-0.15, -0.3],
  [0, 0],
  [0.15, 1.0],
];

type Key = { y: number; m: number; a: number; x: number; s: number; f: number };

/**
 * Sections declare what the cloud should be doing behind them:
 *   data-scene="0..4"  which formation
 *   data-alpha="0..1"  how bright (dim it behind dense text)
 *   data-alpha-sm       the same for narrow screens, where it sits under the text
 *   data-x="-1..1"     horizontal placement on wide screens
 *   data-scale="0..1"  size on wide screens (to sit beside text, not under it)
 *   data-hold="0..0.5" keep these values while the block is within this share
 *                      of the screen height from the middle, so a short block
 *                      still gets its moment without reserving empty scroll
 *   data-follow        on wide screens the formation travels with the block
 *                      instead of staying in the middle of the screen
 * The scroll position is mapped onto those values and damped every frame.
 */
function readKeys(): { keys: Key[]; followed: number[] } {
  const vh = window.innerHeight;
  const sy = window.scrollY;
  const narrow = window.innerWidth / vh < NARROW_ASPECT;
  const keys: Key[] = [];
  const followed: number[] = [];
  document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height === 0) return;
    const top = r.top + sy;
    const bottom = r.bottom + sy;
    const m = Number(el.dataset.scene) || 0;
    const base = narrow && el.dataset.alphaSm ? el.dataset.alphaSm : el.dataset.alpha;
    const a = base ? Number(base) : 0.5;
    const x = el.dataset.x ? Number(el.dataset.x) : 0;
    const s = el.dataset.scale ? Number(el.dataset.scale) : 1;
    const f = el.dataset.follow !== undefined ? 1 : 0;
    const middle = (top + bottom) / 2;
    const hold = el.dataset.hold ? Number(el.dataset.hold) * vh : 0;
    const inset = Math.min(vh * 0.42, (bottom - top) / 2);
    keys.push(
      { y: Math.min(top + inset, middle - hold), m, a, x, s, f },
      { y: Math.max(bottom - inset, middle + hold), m, a, x, s, f }
    );
    if (f) followed.push(middle);
  });
  keys.sort((p, q) => p.y - q.y);
  return { keys, followed };
}

function sample(keys: Key[], y: number): Key {
  if (keys.length === 0) return { y, m: 0, a: 0.8, x: 0, s: 1, f: 0 };
  if (y <= keys[0].y) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const q = keys[i];
    if (y <= q.y) {
      const p = keys[i - 1];
      const span = q.y - p.y;
      const t = span > 1 ? (y - p.y) / span : 1;
      const e = t * t * (3 - 2 * t);
      // A formation that stops travelling with its heading has to cross the
      // content to get back to the middle. Dim it for that stretch, so it
      // fades out beside the heading and back in behind the cards.
      const crossing = p.m === q.m && p.f !== q.f ? 1 - 0.85 * Math.sin(Math.PI * e) : 1;
      return {
        y,
        m: p.m + (q.m - p.m) * e,
        a: (p.a + (q.a - p.a) * e) * crossing,
        x: p.x + (q.x - p.x) * e,
        s: p.s + (q.s - p.s) * e,
        f: p.f + (q.f - p.f) * e,
      };
    }
  }
  return keys[keys.length - 1];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hands the main thread back, so setting the scene up never blocks input for long. */
const nextTask = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

export default function Scene({ onReady }: { onReady?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    const cleanups: (() => void)[] = [];

    const setup = async () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;

      // Weak hardware gets fewer particles and a lower pixel ratio. Phones report
      // their memory only on Android, which is where the slow ones are.
      const device = navigator as Navigator & { deviceMemory?: number };
      const lowPower =
        (device.deviceMemory !== undefined && device.deviceMemory <= 4) ||
        (!small && (device.hardwareConcurrency ?? 8) <= 4);

      performance.mark("scene:init");

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: lowPower ? "low-power" : "high-performance",
        });
      } catch {
        // No WebGL: the CSS gradient behind the canvas stays as the backdrop.
        return;
      }
      cleanups.push(() => renderer.dispose());

      const maxPixelRatio = lowPower ? 1.25 : small ? 1.5 : 1.75;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      renderer.setClearColor(0x000000, 0);

      const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
      camera.position.set(0, 0, CAMERA_Z);

      performance.mark("scene:gl");
      await nextTask();
      if (disposed) return;

      const count = small ? (lowPower ? 9000 : 14000) : lowPower ? 22000 : 36000;
      const cloud = buildCloud(count);

      performance.mark("scene:cloud");
      await nextTask();
      if (disposed) return;

      const scene = new ThreeScene();
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new BufferAttribute(cloud.formations[0], 3));
      geometry.setAttribute("aP1", new BufferAttribute(cloud.formations[1], 3));
      geometry.setAttribute("aP2", new BufferAttribute(cloud.formations[2], 3));
      geometry.setAttribute("aP3", new BufferAttribute(cloud.formations[3], 3));
      geometry.setAttribute("aP4", new BufferAttribute(cloud.formations[4], 3));
      geometry.setAttribute("aRand", new BufferAttribute(cloud.rand, 4));
      geometry.setAttribute("aMeta", new BufferAttribute(cloud.meta, 4));

      const uniforms = {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: small ? (lowPower ? 33 : 30) : lowPower ? 29 : 26 },
        uAlpha: { value: 0 },
        uIntro: { value: reduce ? 0 : 1 },
        uMouse: { value: new Vector3(99, 99, 0) },
        uMouseForce: { value: 0 },
      };

      const material = new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
      });

      const points = new Points(geometry, material);
      points.frustumCulled = false;
      scene.add(points);
      cleanups.push(() => {
        geometry.dispose();
        material.dispose();
      });

      let keys: Key[] = [];
      let followed: number[] = [];
      const measure = () => {
        ({ keys, followed } = readKeys());
      };

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        uniforms.uPixelRatio.value = renderer.getPixelRatio();
        measure();
      };
      resize();

      const first = sample(keys, window.scrollY + window.innerHeight * 0.5);
      let morph = first.m;
      let alpha = first.a;
      let xo = first.x;
      let so = first.s;
      let fo = first.f;

      // Pointer, in normalised device coordinates.
      let tmx = 0;
      let tmy = 0;
      let mx = 0;
      let my = 0;
      let force = 0;
      let targetForce = 0;

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        tmx = (e.clientX / window.innerWidth) * 2 - 1;
        tmy = -((e.clientY / window.innerHeight) * 2 - 1);
        targetForce = 1;
      };
      const onPointerLeave = () => {
        targetForce = 0;
      };

      let raf = 0;
      let last = performance.now();
      let time = 0;
      let elapsed = 0;
      let announced = false;

      const frame = (now: number) => {
        // With reduced motion there is no loop: one still frame is drawn, and
        // another only when the page scrolls or changes size.
        raf = reduce ? 0 : requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;
        if (!reduce) time += dt;

        const target = sample(keys, window.scrollY + window.innerHeight * 0.5);
        const k = reduce ? 1 : 1 - Math.exp(-dt * 3.4);
        morph += (target.m - morph) * k;
        alpha += (target.a - alpha) * k;
        xo += (target.x - xo) * k;
        so += (target.s - so) * k;
        fo += (target.f - fo) * k;

        const pk = 1 - Math.exp(-dt * 5);
        mx += (tmx - mx) * pk;
        my += (tmy - my) * pk;
        force += (targetForce - force) * pk;

        const aspect = camera.aspect;
        const halfW = HALF_HEIGHT * aspect;
        const narrow = aspect < NARROW_ASPECT;
        const i0 = Math.min(Math.floor(morph), FORMATION_WIDTH.length - 2);
        const t = Math.min(1, Math.max(0, morph - i0));

        const width = lerp(FORMATION_WIDTH[i0], FORMATION_WIDTH[i0 + 1], t);
        const scale = Math.min(1, (halfW * 2 * 0.94) / width) * (narrow ? 1 : so);
        const col = narrow ? 1 : 0;
        let y = lerp(FORMATION_Y[i0][col], FORMATION_Y[i0 + 1][col], t);
        const x = narrow ? 0 : xo * halfW * 0.44;

        // Travel with the block that asked for it. This part is not damped,
        // so the formation moves exactly with the page.
        if (!narrow && fo > 0.001 && followed.length > 0) {
          const centre = window.scrollY + window.innerHeight * 0.5;
          let nearest = followed[0];
          for (const c of followed) {
            if (Math.abs(c - centre) < Math.abs(nearest - centre)) nearest = c;
          }
          const offset = ((centre - nearest) / (window.innerHeight * 0.5)) * HALF_HEIGHT;
          y = lerp(y, Math.max(-HALF_HEIGHT, Math.min(HALF_HEIGHT, offset)), fo);
        }

        points.scale.setScalar(scale);
        points.position.set(x, y, 0);
        points.rotation.y = reduce ? 0 : mx * 0.16;
        points.rotation.x = reduce ? 0 : -my * 0.1;

        const intro = reduce ? 1 : Math.min(1, elapsed / 2.4);
        const eased = 1 - Math.pow(1 - intro, 3);
        const fadeIn = reduce ? 1 : Math.min(1, elapsed / 1.2);

        uniforms.uTime.value = time;
        uniforms.uMorph.value = morph;
        uniforms.uIntro.value = 1 - eased;
        uniforms.uAlpha.value = alpha * (narrow ? 0.62 : 1) * fadeIn;
        uniforms.uMouseForce.value = reduce ? 0 : force;
        uniforms.uMouse.value.set((mx * halfW - x) / scale, (my * HALF_HEIGHT - y) / scale, 0);

        renderer.render(scene, camera);

        if (!announced) {
          announced = true;
          performance.mark("scene:ready");
          onReady?.();
        }
      };

      const start = () => {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const stop = () => cancelAnimationFrame(raf);

      // Nothing is drawn while the tab is hidden, the canvas is off screen or
      // the graphics context is gone.
      let onScreen = true;
      let contextLost = false;
      const sync = () => {
        if (document.hidden || !onScreen || contextLost) stop();
        else start();
      };
      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        sync();
      };
      const onContextRestored = () => {
        contextLost = false;
        sync();
      };
      const visibility = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        sync();
      });
      visibility.observe(canvas);

      // Reduced motion draws on demand, so anything that moves the page asks
      // for one new frame.
      const redraw = () => {
        if (reduce) sync();
      };
      const onResize = () => {
        resize();
        redraw();
      };

      // Section heights change as fonts and images load.
      const observer = new ResizeObserver(() => {
        measure();
        redraw();
      });
      observer.observe(document.body);

      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
      document.addEventListener("visibilitychange", sync);
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
      if (reduce) window.addEventListener("scroll", redraw, { passive: true });

      cleanups.push(() => {
        stop();
        observer.disconnect();
        visibility.disconnect();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", redraw);
        window.removeEventListener("pointermove", onPointerMove);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", sync);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
      });

      performance.mark("scene:built");
      sync();
    };

    void setup();

    return () => {
      disposed = true;
      // Listeners and the loop go first, the renderer last.
      cleanups.reverse().forEach((cleanup) => cleanup());
    };
  }, [onReady]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
