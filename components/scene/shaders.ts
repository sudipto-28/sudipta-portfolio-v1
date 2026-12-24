export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uPixelRatio;
uniform float uSize;
uniform float uAlpha;
uniform float uIntro;
uniform vec3 uMouse;
uniform float uMouseForce;

attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute vec4 aRand;
attribute vec4 aMeta;

varying vec3 vColor;
varying float vAlpha;

const float PI = 3.14159265;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// 0: orb. Slow spin, gentle breathing.
vec3 f0(vec3 p) {
  p.xz = rot(uTime * 0.07) * p.xz;
  float w = sin(uTime * 0.55) * 0.014 + sin(p.y * 1.5 + uTime * 0.8) * 0.016;
  return p * (1.0 + w);
}

// 1: pipeline graph. Drifts slightly so it never looks pasted on.
vec3 f1(vec3 p) {
  p.y += sin(uTime * 0.5 + p.x * 0.8) * 0.045;
  p.z += cos(uTime * 0.4 + p.y * 1.2) * 0.05;
  return p;
}

// 2: wave terrain.
vec3 f2(vec3 p) {
  float t = uTime;
  p.y += sin(p.x * 0.9 + t * 0.6) * 0.22
       + sin(p.z * 1.3 - t * 0.45) * 0.18
       + sin((p.x + p.z) * 0.5 + t * 0.3) * 0.25;
  return p;
}

// 3: double helix, turning.
vec3 f3(vec3 p) {
  p.xz = rot(uTime * 0.22) * p.xz;
  return p;
}

// 4: spiral galaxy. Inner parts turn faster, then the disc is tilted.
vec3 f4(vec3 p) {
  float r = length(p.xz);
  p.xz = rot(uTime * 0.05 * (2.4 / (0.7 + r))) * p.xz;
  p.yz = rot(1.02) * p.yz;
  p.xy = rot(-0.32) * p.xy;
  return p;
}

vec3 formation(float idx) {
  if (idx < 0.5) return f0(position);
  if (idx < 1.5) return f1(aP1);
  if (idx < 2.5) return f2(aP2);
  if (idx < 3.5) return f3(aP3);
  return f4(aP4);
}

void main() {
  float m = clamp(uMorph, 0.0, 4.0);
  float i0 = floor(min(m, 3.0));
  float t = m - i0;

  // Each particle leaves and arrives at its own time.
  float tt = clamp((t - aRand.w * 0.35) / 0.65, 0.0, 1.0);
  tt = tt * tt * (3.0 - 2.0 * tt);

  vec3 a = formation(i0);
  vec3 b = formation(i0 + 1.0);
  vec3 pos = mix(a, b, tt);

  vec3 dir = normalize(aRand.xyz * 2.0 - 1.0 + vec3(0.0001));

  // Mid-transition the cloud loosens and swirls before it settles.
  float burst = sin(tt * PI);
  pos += dir * burst * (0.5 + aRand.w * 1.1);
  pos.xz = rot(burst * 0.7 * (aRand.x - 0.5)) * pos.xz;

  // Intro: assemble from a scattered field.
  pos += dir * uIntro * (3.0 + aRand.y * 6.0);

  // Pointer pushes nearby points aside.
  vec3 d = pos - uMouse;
  float dist = length(d.xy);
  float push = smoothstep(1.15, 0.0, dist) * uMouseForce;
  pos += normalize(vec3(d.xy, 0.35) + vec3(0.0001)) * push * 0.5;

  // Pulse that travels along the pipeline graph.
  float inPipeline = clamp(1.0 - abs(m - 1.0) * 1.6, 0.0, 1.0);
  float pulse = 0.0;
  if (aMeta.x >= 0.0) {
    float head = fract(uTime * 0.17);
    float gap = abs(aMeta.x - head);
    gap = min(gap, 1.0 - gap);
    pulse = smoothstep(0.07, 0.0, gap) * inPipeline;
  }

  vec3 cool = mix(vec3(0.42, 0.6, 1.0), vec3(0.82, 0.88, 1.0), aRand.z);
  vec3 warm = mix(vec3(1.0, 0.48, 0.24), vec3(1.0, 0.74, 0.36), aRand.z);
  vec3 col = mix(cool, warm, aMeta.z);
  col = mix(col, vec3(1.0, 0.9, 0.72), pulse * 0.6);
  vColor = col;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float depth = max(0.5, -mv.z);
  gl_PointSize = max(1.0, aMeta.y * uSize * uPixelRatio * (1.0 + pulse * 0.7) / depth);

  float twinkle = 0.78 + 0.22 * sin(uTime * 1.4 + aMeta.w * 40.0);
  float depthFade = smoothstep(19.0, 5.0, depth);
  float settle = 1.0 - burst * 0.35;
  vAlpha = uAlpha * (0.4 + 0.6 * aRand.w) * twinkle * depthFade * settle * (1.0 + pulse * 0.8);
}
`;

export const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor, a * a * vAlpha);
}
`;
