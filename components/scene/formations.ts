/**
 * Point positions for the five formations the background cloud morphs between.
 * Every particle has one position per formation. The first ~16% of particles
 * are "accent" particles: they are drawn warm and always form the feature of a
 * formation (the orb's ring, the pipeline's nodes, the helix rungs, the
 * galaxy core), so the amber reads as structure instead of noise.
 */

export const FORMATION_COUNT = 5;

export type CloudData = {
  count: number;
  formations: Float32Array[];
  /** 4 per particle: three direction seeds and one general random. */
  rand: Float32Array;
  /** 4 per particle: flow (-1 = none), size, warm (0/1), twinkle phase. */
  meta: Float32Array;
};

/** Widest extent of each formation in world units, used to fit narrow screens. */
export const FORMATION_WIDTH = [6.0, 7.4, 5.0, 4.6, 8.2];

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rng: Rng): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function randomDir(rng: Rng): [number, number, number] {
  const z = rng() * 2 - 1;
  const a = rng() * Math.PI * 2;
  const r = Math.sqrt(Math.max(0, 1 - z * z));
  return [Math.cos(a) * r, z, Math.sin(a) * r];
}

function rot2(a: number, b: number, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [a * c - b * s, a * s + b * c];
}

function orb(count: number, accent: number, rng: Rng): Float32Array {
  const out = new Float32Array(count * 3);
  const main = count - accent;
  const surface = Math.floor(main * 0.68);
  const inner = Math.floor(main * 0.18);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;

    if (i < accent) {
      // Tilted ring around the sphere.
      const a = rng() * Math.PI * 2;
      const r = 2.62 + gauss(rng) * 0.1;
      x = Math.cos(a) * r;
      y = gauss(rng) * 0.022;
      z = Math.sin(a) * r;
      [y, z] = rot2(y, z, 0.42);
      [x, y] = rot2(x, y, 0.2);
    } else {
      const k = i - accent;
      if (k < surface) {
        // Fibonacci lattice: an even, deliberate-looking shell.
        const t = (k + 0.5) / surface;
        const yy = 1 - 2 * t;
        const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
        const th = golden * k;
        const R = 1.9 + (rng() - 0.5) * 0.04;
        x = Math.cos(th) * rr * R;
        y = yy * R;
        z = Math.sin(th) * rr * R;
      } else if (k < surface + inner) {
        const d = randomDir(rng);
        const R = 1.02 + (rng() - 0.5) * 0.14;
        x = d[0] * R;
        y = d[1] * R;
        z = d[2] * R;
      } else {
        const d = randomDir(rng);
        const R = 2.1 + Math.pow(rng(), 2.2) * 1.9;
        x = d[0] * R;
        y = d[1] * R;
        z = d[2] * R;
      }
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

type Node = { x: number; y: number; z: number; col: number };
type Edge = { a: Node; b: Node; col: number };

function pipeline(
  count: number,
  accent: number,
  rng: Rng,
  meta: Float32Array
): Float32Array {
  const out = new Float32Array(count * 3);
  const colX = [-3.4, -2.05, -0.7, 0.65, 2.0, 3.35];
  const colN = [3, 4, 2, 4, 3, 1];
  const last = colX.length - 1;

  const columns: Node[][] = colX.map((x, c) => {
    const n = colN[c];
    return Array.from({ length: n }, (_, j) => ({
      x,
      y: (j - (n - 1) / 2) * 0.92,
      z: n === 1 ? 0 : (rng() - 0.5) * 0.8,
      col: c,
    }));
  });
  const nodes = columns.flat();

  const edges: Edge[] = [];
  for (let c = 0; c < last; c++) {
    const A = columns[c];
    const B = columns[c + 1];
    const used = new Set<number>();
    A.forEach((a, j) => {
      const bi = Math.round((j * (B.length - 1)) / Math.max(1, A.length - 1));
      edges.push({ a, b: B[bi], col: c });
      used.add(bi);
      const extra = Math.floor(rng() * B.length);
      if (extra !== bi) {
        edges.push({ a, b: B[extra], col: c });
        used.add(extra);
      }
    });
    B.forEach((b, bi) => {
      if (!used.has(bi)) {
        edges.push({ a: A[Math.floor(rng() * A.length)], b, col: c });
      }
    });
  }

  const main = count - accent;
  const onEdges = Math.floor(main * 0.84);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let flow = -1;

    if (i < accent) {
      const node = nodes[i % nodes.length];
      const radius = (node.col === last ? 0.3 : 0.17) * (0.86 + rng() * 0.2);
      const d = randomDir(rng);
      x = node.x + d[0] * radius;
      y = node.y + d[1] * radius;
      z = node.z + d[2] * radius;
      flow = node.col / last;
    } else {
      const k = i - accent;
      if (k < onEdges) {
        const e = edges[k % edges.length];
        const t = rng();
        const dx = e.b.x - e.a.x;
        const u = 1 - t;
        const b0 = u * u * u;
        const b1 = 3 * u * u * t;
        const b2 = 3 * u * t * t;
        const b3 = t * t * t;
        x = b0 * e.a.x + b1 * (e.a.x + dx * 0.5) + b2 * (e.b.x - dx * 0.5) + b3 * e.b.x;
        y = b0 * e.a.y + b1 * e.a.y + b2 * e.b.y + b3 * e.b.y;
        z = b0 * e.a.z + b1 * e.a.z + b2 * e.b.z + b3 * e.b.z;
        x += gauss(rng) * 0.012;
        y += gauss(rng) * 0.012;
        z += gauss(rng) * 0.012;
        flow = (e.col + t) / last;
      } else {
        x = (rng() - 0.5) * 11;
        y = (rng() - 0.5) * 5.6;
        z = (rng() - 0.5) * 4.5;
      }
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
    meta[i * 4] = flow;
  }
  return out;
}

function terrain(count: number, rng: Rng): Float32Array {
  const out = new Float32Array(count * 3);
  const cols = Math.max(2, Math.round(Math.sqrt(count * 1.5)));
  const rows = Math.max(2, Math.ceil(count / cols));

  // Shuffle which particle takes which grid slot, so structures from the
  // neighbouring formations scatter across the plane instead of filling rows.
  const perm = new Uint32Array(count);
  for (let i = 0; i < count; i++) perm[i] = i;
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }

  for (let i = 0; i < count; i++) {
    const slot = perm[i];
    const cx = slot % cols;
    const cz = Math.floor(slot / cols);
    out[i * 3] = (cx / (cols - 1) - 0.5) * 19 + (rng() - 0.5) * 0.03;
    out[i * 3 + 1] = -1.3;
    out[i * 3 + 2] = -10 + (cz / (rows - 1)) * 13 + (rng() - 0.5) * 0.03;
  }
  return out;
}

function helix(count: number, accent: number, rng: Rng): Float32Array {
  const out = new Float32Array(count * 3);
  const main = count - accent;
  const onStrands = Math.floor(main * 0.8);
  const rungs = 30;
  const twist = 1.5;
  const radius = 1.12;

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;

    if (i < accent) {
      const k = i % rungs;
      y = (k / (rungs - 1) - 0.5) * 6.6;
      const ang = y * twist;
      const t = rng() * 2 - 1;
      x = Math.cos(ang) * radius * t + gauss(rng) * 0.012;
      z = Math.sin(ang) * radius * t + gauss(rng) * 0.012;
      y += gauss(rng) * 0.012;
    } else {
      const k = i - accent;
      if (k < onStrands) {
        y = (rng() - 0.5) * 6.9;
        const ang = y * twist + (k % 2 === 0 ? 0 : Math.PI);
        const r = radius + gauss(rng) * 0.035;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y += gauss(rng) * 0.02;
      } else {
        const ang = rng() * Math.PI * 2;
        const r = 1.7 + rng() * 2.3;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = (rng() - 0.5) * 7.6;
      }
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function galaxy(count: number, accent: number, rng: Rng): Float32Array {
  const out = new Float32Array(count * 3);
  const main = count - accent;
  const onArms = Math.floor(main * 0.88);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;

    if (i < accent) {
      const d = randomDir(rng);
      const r = Math.abs(gauss(rng)) * 0.42;
      x = d[0] * r;
      y = d[1] * r * 0.55;
      z = d[2] * r;
    } else {
      const k = i - accent;
      if (k < onArms) {
        const r = 0.45 + Math.pow(rng(), 0.8) * 3.6;
        const arm = k % 3;
        const th =
          (arm * Math.PI * 2) / 3 + r * 1.15 + gauss(rng) * (0.15 + 0.04 * r);
        x = Math.cos(th) * r;
        z = Math.sin(th) * r;
        y = gauss(rng) * 0.08 * (1.3 - r / 4.5);
      } else {
        const d = randomDir(rng);
        const r = 2.4 + rng() * 2.4;
        x = d[0] * r;
        y = d[1] * r * 0.5;
        z = d[2] * r;
      }
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

export function buildCloud(count: number): CloudData {
  const rng = mulberry32(20261223);
  const accent = Math.floor(count * 0.16);
  const rand = new Float32Array(count * 4);
  const meta = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const isAccent = i < accent;
    rand[i * 4] = rng();
    rand[i * 4 + 1] = rng();
    rand[i * 4 + 2] = rng();
    rand[i * 4 + 3] = rng();
    meta[i * 4] = -1;
    meta[i * 4 + 1] = isAccent ? 0.95 + rng() * 0.8 : 0.55 + rng() * 0.85;
    meta[i * 4 + 2] = isAccent ? 1 : 0;
    meta[i * 4 + 3] = rng();
  }

  const formations = [
    orb(count, accent, rng),
    pipeline(count, accent, rng, meta),
    terrain(count, rng),
    helix(count, accent, rng),
    galaxy(count, accent, rng),
  ];

  return { count, formations, rand, meta };
}
