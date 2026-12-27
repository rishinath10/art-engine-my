/**
 * The logo's entrance: thousands of specks burst out of the dark, swirl like a
 * storm, and are drawn in from left to right until they are the letters. When the
 * neon strikes, some are thrown off again. Every speck's place is worked out from
 * the time alone, so any moment of the film can be drawn on its own.
 */
import * as THREE from 'three';

/** How long after the burst the last speck lands, and the neon strikes. */
export const LANDED = 2.4;

const flight = `
  uniform float h; uniform vec4 thrown;
  attribute vec3 home; attribute vec3 way; attribute vec4 dice;
  const float IN = 0.85;
  float landing() { return 0.67 + 0.68 * (home.x / 4.4 + 0.5) + 0.2 * dice.y + IN; }
  vec2 turned(vec2 p, float a) { float c = cos(a); float s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
  float release() { return dice.w < 0.4 ? thrown.x : dice.w < 0.55 ? thrown.y : dice.w < 0.7 ? thrown.z : 99.0; }
  vec3 at(float t) {
    float reach = 1.0 + 6.5 * pow(dice.x, 1.4);
    float spread = 1.0 - exp(-max(t, 0.0) * 3.4);
    vec3 p = way * reach * spread;
    p.z *= 0.7;
    // The storm: everything turns round the middle, faster further in, and never quite evenly.
    p.xy = turned(p.xy, spread * 0.9 + t * 3.0 / (0.7 + reach * 0.42));
    vec3 q = p * 0.75 + dice.xyz * 1.4;
    p += spread * 0.75 * vec3(
      sin(q.y * 1.9 + t * 2.1) + 0.5 * sin(q.z * 3.7 - t * 3.0),
      sin(q.z * 1.7 - t * 1.8) + 0.5 * sin(q.x * 4.1 + t * 2.6),
      sin(q.x * 2.1 + t * 1.6) + 0.5 * sin(q.y * 3.3 + t * 2.2));
    // Then its letter pulls it in, along a tightening curve.
    float k = clamp((t - landing() + IN) / IN, 0.0, 1.0);
    k = pow(k, 2.3) * (1.0 + 1.3 * (1.0 - k));
    vec3 off = (p - home) * (1.0 - k);
    off.xy = turned(off.xy, 2.4 * k);
    vec3 here = home + off;
    float left = release();
    float loose = max(0.0, t - left);
    // Only the first throw goes every way; the later ones rise, clear of the words.
    vec3 course = left > thrown.x + 0.1 ? vec3(way.x, abs(way.y) + 0.35, way.z) : way;
    here += (course * vec3(1.0, 1.0, 1.3) + vec3(home.xy * vec2(0.5, 0.8), 0.5)) * (1.0 - exp(-loose * 2.4)) * (0.6 + 2.6 * dice.x * dice.x);
    here.xy += vec2(sin(home.y * 3.0 + loose * 1.7), 0.5 + sin(home.x * 2.0 + loose)) * loose * 0.14;
    return here;
  }
  float shine(float t) {
    float land = landing();
    float flying = smoothstep(0.0, 0.12, t) * (0.5 + 0.5 * dice.z) * mix(0.16, 0.5, smoothstep(0.1, 1.7, t));
    float landed = t > land ? 0.42 + 1.5 * exp(-(t - land) * 7.0) : 1.0;
    float left = release();
    float held = 1.0 - smoothstep(thrown.x - 0.03, thrown.x + 0.3, t) * step(t, left);
    float loose = max(0.0, t - left);
    return flying * landed * held * (t > left ? 3.0 * exp(-loose * 1.7) * (left > thrown.x + 0.1 ? smoothstep(-0.6, 0.5, home.y) : 1.0) : 1.0);
  }`;
const paint = `
  vec3 colour() {
    vec3 c = mix(vec3(0.39, 0.014, 1.0), vec3(0.008, 0.08, 1.0), smoothstep(-0.45, 0.45, home.x / 4.4));
    return mix(c, vec3(0.75, 0.7, 1.0), step(0.86, dice.z) * 0.8);
  }`;

/** `homes` are the places the specks end up, `releases` the three moments some are thrown off again. */
export function particles(homes, rnd, releases) {
  const n = homes.length;
  const home = new Float32Array(n * 6);
  const way = new Float32Array(n * 6);
  const dice = new Float32Array(n * 8);
  const end = new Float32Array(n * 2);
  homes.forEach((p, i) => {
    const d = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().toArray();
    const r = [rnd(), rnd(), rnd(), rnd()];
    for (const j of [0, 1]) {
      home.set(p.toArray(), (i * 2 + j) * 3);
      way.set(d, (i * 2 + j) * 3);
      dice.set(r, (i * 2 + j) * 4);
      end[i * 2 + j] = j;
    }
  });
  const uniforms = { h: { value: -1 }, thrown: { value: new THREE.Vector4(...releases, 0) }, unit: { value: Math.min(innerWidth, innerHeight) / 1080 }, power: { value: 1 } };
  const look = { uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending };
  const geometry = (step) => {
    const g = new THREE.BufferGeometry();
    const each = (from, size) => {
      const data = new THREE.InterleavedBuffer(from, size * step);
      return new THREE.InterleavedBufferAttribute(data, size, 0);
    };
    g.setAttribute('position', each(home, 3));
    g.setAttribute('home', each(home, 3));
    g.setAttribute('way', each(way, 3));
    g.setAttribute('dice', each(dice, 4));
    g.setAttribute('end', each(end, 1));
    return g;
  };
  const dots = new THREE.Points(
    geometry(2),
    new THREE.ShaderMaterial({
      ...look,
      vertexShader: `${flight} ${paint} uniform float unit; uniform float power; varying vec3 vTint;
        void main() {
          vec4 seen = modelViewMatrix * vec4(at(h), 1.0);
          gl_Position = projectionMatrix * seen;
          float size = (0.035 + 0.075 * pow(dice.y, 5.0)) * projectionMatrix[1][1] * 540.0 / max(0.5, -seen.z) * unit;
          gl_PointSize = clamp(size, 1.6 * unit, 26.0 * unit);
          vTint = colour() * shine(h) * power * (0.55 + 0.45 * sin(h * (6.0 + 9.0 * dice.x) + dice.y * 40.0)) * smoothstep(0.6, 2.5, -seen.z);
        }`,
      fragmentShader: `varying vec3 vTint;
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          gl_FragColor = vec4(vTint * pow(max(0.0, 1.0 - r), 1.6) * 1.5, 1.0);
        }`,
    }),
  );
  // Fast specks leave a streak, as they would on film.
  const streaks = new THREE.LineSegments(
    geometry(1),
    new THREE.ShaderMaterial({
      ...look,
      vertexShader: `${flight} ${paint} attribute float end; uniform float power; varying vec3 vTint;
        void main() {
          vec4 seen = modelViewMatrix * vec4(at(h - end * 0.055), 1.0);
          gl_Position = projectionMatrix * seen;
          vTint = colour() * shine(h) * power * (1.0 - end) * 0.75 * smoothstep(0.6, 2.5, -seen.z);
        }`,
      fragmentShader: 'varying vec3 vTint; void main() { gl_FragColor = vec4(vTint, 1.0); }',
    }),
  );
  const group = new THREE.Group();
  group.add(dots, streaks);
  for (const m of [dots, streaks]) m.frustumCulled = false;
  group.set = (h, power) => {
    uniforms.h.value = h;
    uniforms.power.value = power;
    group.visible = h > 0 && power > 0.002;
  };
  return group;
}
