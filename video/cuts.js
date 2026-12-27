/**
 * How one shot becomes the next. Two families:
 *
 * - whip, spin and dive throw the picture, blur it, and catch the next one still
 *   moving the same way. The change hides in the blur, right on the beat.
 * - blade, iris and gear draw a bright edge across the frame with the old shot on
 *   one side and the new on the other, so both are drawn while it passes.
 */
import * as THREE from 'three';
import { BAR, SCENE as S } from './timing.js';

const ICONS = { whip: 1, spin: 2, dive: 3, blade: 4, iris: 5, gear: 6 };
const cuts = [
  [S.gear, 'iris', { over: 1 }],
  [S.plan, 'whip', { way: [1, -0.16] }],
  [S.build, 'dive', {}],
  [S.build + BAR, 'spin', { way: 1 }],
  [S.build + BAR * 2, 'whip', { way: [-0.3, 0.9] }],
  [S.start, 'dive', {}],
  [S.services, 'dive', {}],
  [S.services + BAR, 'spin', { way: 1 }],
  [S.services + BAR * 2, 'blade', { way: 0.35 }],
  [S.services + BAR * 3, 'spin', { way: -1 }],
  [S.services + BAR * 4, 'blade', { way: -0.35 }],
  [S.services + BAR * 5, 'spin', { way: 1 }],
  [S.globe, 'gear', { over: 1.15 }],
  [S.globe + BAR * 1.25, 'blade', { way: -0.3 }],
  [S.globe + BAR * 2.25, 'spin', { way: -1 }],
  [S.globe + BAR * 3.25, 'blade', { way: 0.3 }],
  [S.fall, 'dive', {}],
].map(([at, kind, o]) => ({ at, kind, wipes: ICONS[kind] > 3, over: 0.75, ...o }));

const THROW = 0.3;
const CATCH = 0.5;
/** How long before a wipe the old shot starts to slow down. */
const SLOW = 0.5;
const FAR = { whip: 0.8, spin: 1.35, dive: 0.75 };
/** A dive ends with the camera itself still flying in: how much further back it is. */
export function approach(t) {
  const c = cuts.find((q) => q.kind === 'dive' && t >= q.at && t < q.at + CATCH);
  return c ? Math.exp(FAR.dive * (1 - (t - c.at) / CATCH) ** 4) : 1;
}
const clamp = (x) => Math.min(1, Math.max(0, x));

/** The moment the old shot shows while a wipe passes: it glides to a stop instead of freezing. */
export function oldTime(t) {
  const c = cuts.find((q) => q.wipes && t >= q.at - SLOW && t < q.at + q.over);
  if (!c) return null;
  const all = SLOW + c.over;
  const y = (t - c.at + SLOW) / all;
  return { time: Math.min(c.at - 1e-4, c.at - SLOW + SLOW * (1 - (1 - y) ** (all / SLOW))), both: t >= c.at };
}

export const cutShader = {
  uniforms: {
    tDiffuse: { value: null },
    old: { value: null },
    kind: { value: 0 },
    moved: { value: 0 },
    speed: { value: 0 },
    way: { value: new THREE.Vector2(1, 0) },
    middle: { value: new THREE.Vector2(0.5, 0.5) },
    aspect: { value: 1 },
    seed: { value: 0 },
  },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 v;
    uniform sampler2D tDiffuse; uniform sampler2D old;
    uniform int kind; uniform float moved; uniform float speed; uniform vec2 way; uniform vec2 middle; uniform float aspect; uniform float seed;
    // Past its edge the picture carries on as its own reflection.
    vec2 fold(vec2 u) { return 1.0 - abs(mod(u, 2.0) - 1.0); }
    vec3 now(vec2 u) { return texture2D(tDiffuse, fold(u)).rgb; }
    vec3 was(vec2 u) { return texture2D(old, fold(u)).rgb; }
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    mat2 turn(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); }
    vec2 wide = vec2(1.0);
    vec2 zoom(vec2 u, float k) { return middle + (u - middle) * k; }

    vec3 thrown() {
      const float N = 44.0;
      vec3 sum = vec3(0.0);
      float jitter = noise(gl_FragCoord.xy) - 0.5;
      for (float i = 0.0; i < N; i++) {
        float at = moved + speed * ((i + 0.5 + jitter) / N - 0.5);
        vec2 u;
        if (kind == 1) u = v + way * at;
        else if (kind == 2) u = middle + turn(at * way.x) * ((v - middle) * wide) / wide * (1.0 - 0.2 * min(1.0, abs(at)));
        else u = zoom(v, exp(-at));
        sum += now(u);
      }
      return sum / N;
    }

    vec3 wiped() {
      vec2 p = (v - 0.5) * wide;
      vec2 n;
      float d; // how far this point is behind the edge
      float along;
      float k = moved;
      if (kind == 4) {
        n = way;
        float reach = abs(n.x) * wide.x * 0.5 + abs(n.y) * 0.5 + 0.12;
        d = mix(-reach, reach, k) - dot(p, n);
        along = dot(p, vec2(-n.y, n.x));
      } else {
        vec2 q = (v - middle) * wide;
        float r = length(q);
        float a = atan(q.y, q.x);
        n = q / max(r, 1e-4);
        float size = k * (length(wide) * 1.05 + 0.1);
        if (kind == 6) {
          float tooth = abs(fract((a - k * 2.2) * 14.0 / 6.28318) - 0.5) * 2.0;
          size *= 1.0 - 0.17 * smoothstep(0.38, 0.62, tooth);
        }
        d = size - r;
        along = a * 0.35;
      }
      float close = exp(-abs(d) * 16.0);
      vec2 bend = n / wide * close * 0.07;
      float into = 1.0 - k;
      vec3 a = kind == 4 ? was(v + way / wide * k * 0.12 - bend) : was(zoom(v, 1.0 - 0.22 * k) - bend);
      vec3 b = kind == 4 ? now(v - way / wide * into * into * 0.16 + bend) : now(zoom(v, 1.0 - 0.3 * into * into) + bend);
      vec3 seen = mix(a, b, smoothstep(-0.0015, 0.0015, d));
      vec3 tint = mix(vec3(0.42, 0.16, 1.0), vec3(0.12, 0.34, 1.0), smoothstep(0.2, 0.8, v.x));
      float live = smoothstep(0.0, 0.06, k) * (1.0 - smoothstep(0.9, 1.0, k));
      float line = exp(-abs(d) * 420.0) * 3.4 + exp(-abs(d) * 34.0) * 0.55;
      // Thin threads of light follow the edge, like the ones round the machine.
      for (float i = 1.0; i < 6.0; i++) {
        float lag = d - i * i * 0.012 * (0.4 + k);
        float run = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(along * (5.0 + i) + i * 2.4 - k * 9.0), 3.0);
        line += exp(-abs(lag) * 620.0) * run * (1.5 - i * 0.2);
      }
      float head = pow(0.5 + 0.5 * sin(along * 6.0 - k * 10.0), 8.0);
      vec3 glow = tint * line + vec3(0.9, 0.92, 1.0) * exp(-abs(d) * 620.0) * (1.2 + head * 3.0);
      return seen + glow * live;
    }

    void main() {
      wide = vec2(aspect, 1.0);
      gl_FragColor = vec4(kind == 0 ? texture2D(tDiffuse, v).rgb : kind < 4 ? thrown() : wiped(), 1.0);
    }`,
};

/** Sets the pass for this moment. `subject` gives the point a shot is built around, for any time. */
export function setCut(pass, t, subject) {
  const u = pass.uniforms;
  const c = cuts.find((q) => (q.wipes ? t >= q.at && t < q.at + q.over : t >= q.at - THROW && t < q.at + CATCH));
  pass.enabled = Boolean(c);
  if (!c) return;
  u.kind.value = ICONS[c.kind];
  u.seed.value = (t * 5.1) % 3;
  u.aspect.value = innerWidth / innerHeight;
  u.middle.value.set(...subject(c.wipes || t < c.at ? c.at - 0.01 : t));
  if (c.wipes) {
    const x = clamp((t - c.at) / c.over);
    // off the mark at once, on the beat, then easing through
    u.moved.value = c.kind === 'blade' ? 1 - (1 - x) ** 2.1 : x ** 1.25 * (1.9 - 0.9 * x);
    if (c.kind === 'blade') u.way.value.set(Math.cos(c.way), Math.sin(c.way));
    return;
  }
  if (c.kind === 'whip') u.way.value.set(...c.way);
  else u.way.value.set(c.way ?? 1, 0);
  const far = FAR[c.kind];
  const q = t < c.at ? (t - c.at + THROW) / THROW : (t - c.at) / CATCH;
  u.moved.value = t < c.at ? far * q ** 3 : c.kind === 'dive' ? 0 : -far * (1 - q) ** 4;
  u.speed.value = (t < c.at ? (far * 3 * q ** 2) / THROW : (far * 4 * (1 - q) ** 3) / CATCH) * 0.034;
}
