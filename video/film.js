/**
 * The Art Engine film. Every frame is worked out from the time alone, so it
 * looks the same however slowly the computer draws it.
 *
 *   ?play      watch it in the browser
 *   ?t=12.5    look at one moment
 *
 * render.mjs steps through it to make the video file.
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { __iconNode as refresh } from '../node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs';
import { __iconNode as sparkles } from '../node_modules/lucide-react/dist/esm/icons/sparkles.mjs';
import { __iconNode as palette } from '../node_modules/lucide-react/dist/esm/icons/palette.mjs';
import { __iconNode as compass } from '../node_modules/lucide-react/dist/esm/icons/compass.mjs';
import { __iconNode as cpu } from '../node_modules/lucide-react/dist/esm/icons/cpu.mjs';
import { __iconNode as workflow } from '../node_modules/lucide-react/dist/esm/icons/workflow.mjs';
import { monogram } from '../src/data/monogram.ts';
import { GLOBE_LON_START, GLOBE_STEP, globeRows } from './globe.ts';
import { BAR, DURATION, SCENE as S, seats } from './timing.js';
import { LANDED, particles } from './particles.js';
import { approach, cutShader, oldTime, setCut } from './cuts.js';

const services = [
  { name: ['Digital', 'Transformation'], line: 'Ready for what comes next.', icon: refresh },
  { name: ['Agentic AI', 'Solutions'], line: 'AI that takes on real work.', icon: sparkles },
  { name: ['Creative', 'Experiences'], line: 'Websites, apps and branding.', icon: palette },
  { name: ['Strategy &', 'Consulting'], line: 'From an idea to a clear plan.', icon: compass },
  { name: ['Technology', 'Solutions'], line: 'Tools built around your business.', icon: cpu },
  { name: ['Business', 'Digitalization'], line: 'From paperwork to smooth workflows.', icon: workflow },
];

// ---------------------------------------------------------------- small maths

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, from, to) => clamp((t - from) / (to - from));
const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
const ease = (t, from, to) => smooth(ramp(t, from, to));
const out = (x) => 1 - (1 - x) ** 4;
/** Picks up speed and slams home. */
const slam = (x) => clamp(x) ** 2.6;
/** One at `at`, falling away after it: how hard something just hit. */
const since = (t, at, rate) => (t < at ? 0 : Math.exp(-(t - at) * rate));
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};

// ---------------------------------------------------------------- the frame

const query = new URLSearchParams(location.search);
const W = innerWidth;
const H = innerHeight;
const tall = H > W;
document.getElementById('stage').classList.toggle('tall', tall);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('view'),
  preserveDrawingBuffer: true,
});
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping;

/** Solid things live in `scene`; free light lives in `lights`, drawn over them. */
const scene = new THREE.Scene();
const lights = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 80);

const VIOLET = new THREE.Color('#8a4dff');
const BLUE = new THREE.Color('#2f6bff');
const ICE = new THREE.Color('#cfd6ff');

const canvasTexture = (w, h, paint) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const softDot = canvasTexture(256, 256, (g) => {
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.09)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
});

scene.background = new THREE.Color('#020208');

/** Coloured air behind the machine, so its outline always reads. */
const haze = [
  [VIOLET, 3.4, 1.6, 15],
  [BLUE, -4.4, -2.4, 17],
].map(([color, x, y, size]) => {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: softDot, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  m.position.set(x, y, -6);
  m.scale.setScalar(size);
  scene.add(m);
  return m;
});

// A black studio with a few thin lamps: dark glass is made of its reflections.
{
  const room = new THREE.Scene();
  const card = (colour, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.add(
    new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#04050e', side: THREE.BackSide })),
  );
  card('#a78bff', 10, 1.2, 14, 9, 2, -7);
  card('#6f9bff', 10, 1.2, 14, -9, 1, -7);
  card('#ffffff', 8, 8, 0.6, 0, 10, -3);
  card('#ffffff', 3.4, 7, 1.2, -5, 8, 6);
  card('#ffffff', 2, 0.7, 9, 10, 1, 4);
  card('#7b3fe0', 2, 5, 5, 8, -7, 1);
  card('#2b56d8', 2, 5, 5, -9, -6, 1);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.015).texture;
}
{
  const key = new THREE.DirectionalLight('#dfe4ff', 0.7);
  key.position.set(-4, 7, 9);
  const back = new THREE.PointLight('#8b5cff', 90, 30);
  back.position.set(4, 3, -5);
  const under = new THREE.PointLight('#3f6dff', 90, 30);
  under.position.set(-5, -3, -4);
  scene.add(key, back, under);
}

// ---------------------------------------------------------------- materials

/** Black glass that carries its colour in its edges. */
function glass(tint, extra = {}) {
  const material = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 0.9,
    ior: 1.48,
    roughness: 0.03,
    attenuationColor: tint,
    attenuationDistance: 3,
    dispersion: 3,
    envMapIntensity: 1,
    ...extra,
  });
  const uniforms = { rim: { value: new THREE.Color(tint) }, charge: { value: 0 } };
  material.userData = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 rim;\nuniform float charge;\nvoid main() {')
      .replace(
        '#include <opaque_fragment>',
        `float grazing = 1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
         outgoingLight = outgoingLight * 0.9 + rim * (pow(grazing, 2.0) * (0.75 + charge) + 0.02 + charge * 0.06);
         #include <opaque_fragment>`,
      );
  };
  return material;
}
const silver = new THREE.MeshStandardMaterial({ color: '#cfd3f2', metalness: 1, roughness: 0.18 });

// ---------------------------------------------------------------- trails of light

/** The depth of the solid scene, so free light can pass behind things. */
const solidDepth = { value: null };
/** How far light is dimmed on the side of the frame that holds the words. */
const quiet = { value: 0 };
const hush = `(1.0 - quiet * 0.92 * (1.0 - ${tall ? 'smoothstep(0.42, 0.55, 1.0 - gl_FragCoord.y / size.y)' : 'smoothstep(0.3, 0.52, gl_FragCoord.x / size.x)'}))`;
const frameSize = { value: new THREE.Vector2(W, H) };

/** A thin four-sided tube through points, remembering how far along it each point is. */
function thread(points, r, closed = false) {
  const n = points.length;
  const position = [];
  const along = [];
  const index = [];
  const lengths = [0];
  for (let i = 1; i < n + (closed ? 1 : 0); i++) lengths.push(lengths[i - 1] + points[i % n].distanceTo(points[i - 1]));
  const count = lengths.length;
  const total = lengths[count - 1];
  const tangent = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const p = points[i % n];
    const before = closed ? points[(i - 1 + n) % n] : points[Math.max(0, i - 1)];
    const after = closed ? points[(i + 1) % n] : points[Math.min(n - 1, i + 1)];
    tangent.subVectors(after, before).normalize();
    a.set(0, 0, 1).cross(tangent);
    if (a.lengthSq() < 0.01) a.set(0, 1, 0).cross(tangent);
    a.normalize();
    b.crossVectors(tangent, a);
    for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      position.push(p.x + (a.x * u + b.x * v) * r, p.y + (a.y * u + b.y * v) * r, p.z + (a.z * u + b.z * v) * r);
      along.push(lengths[i] / total);
    }
    if (i) {
      for (let k = 0; k < 4; k++) {
        const c = (i - 1) * 4 + k;
        const d = (i - 1) * 4 + ((k + 1) % 4);
        index.push(c, d, c + 4, d, d + 4, c + 4);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(index);
  return g;
}

/**
 * Light running along threads. Each has a bright head and a fading tail; `stay`
 * leaves a line behind it, `loop` sends it round again, `melt` lets it fade out
 * before its thread ends.
 */
function trails(list, { free = true, melt = false } = {}) {
  const geometries = list.map(({ points, r = 0.014, closed, start = 0, over = 1, tail = 0.3, stay = 0, loop = 0, color = VIOLET, gain = 1 }) => {
    const g = thread(points, r, closed);
    const n = g.attributes.position.count;
    const fill = (name, size, values) => {
      const data = new Float32Array(n * size);
      for (let i = 0; i < n; i++) data.set(values, i * size);
      g.setAttribute(name, new THREE.BufferAttribute(data, size));
    };
    fill('run', 4, [start, over, tail, loop]);
    fill('paint', 4, [color.r, color.g, color.b, gain]);
    fill('stay', 1, [stay]);
    return g;
  });
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: !free,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, power: { value: 1 }, solid: solidDepth, size: frameSize, quiet },
    vertexShader: `
      attribute float along; attribute vec4 run; attribute vec4 paint; attribute float stay;
      varying float vAlong; varying vec4 vRun; varying vec4 vPaint; varying float vStay;
      void main() {
        vAlong = along; vRun = run; vPaint = paint; vStay = stay;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      #include <packing>
      uniform float time; uniform float power; uniform float quiet; uniform sampler2D solid; uniform vec2 size;
      varying float vAlong; varying vec4 vRun; varying vec4 vPaint; varying float vStay;
      void main() {
        ${free ? 'if (gl_FragCoord.z > unpackRGBAToDepth(texture2D(solid, gl_FragCoord.xy / size)) + 0.00002) discard;' : ''}
        float h = (time - vRun.x) / vRun.y;
        float d = vRun.w > 0.5 ? fract(h - vAlong) : h * (1.0 + vRun.z) - vAlong;
        if (d < 0.0) discard;
        float k = clamp(1.0 - d / vRun.z, 0.0, 1.0);
        float body = pow(k, 2.2);
        float head = pow(k, 26.0);
        float glow = (max(body, vStay) + head * 2.2)${free ? ` * ${hush}` : ''}${melt ? ' * (1.0 - smoothstep(0.8, 0.98, vAlong))' : ''};
        if (glow * power < 0.002) discard;
        gl_FragColor = vec4(mix(vPaint.rgb, vec3(0.92, 0.94, 1.0), head * 0.85) * glow * vPaint.a * power, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  (free ? lights : scene).add(mesh);
  if (!free) onGlass.push(mesh);
  mesh.set = (time, power = 1) => {
    material.uniforms.time.value = time;
    material.uniforms.power.value = power;
    mesh.visible = power > 0.002;
  };
  return mesh;
}
/** Light drawn on the solid scene: hidden while the lens measures its distances. */
const onGlass = [...haze];
const v3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const curve = (points, n = 60) => new THREE.CatmullRomCurve3(points).getSpacedPoints(n);
const mixed = (k) => new THREE.Color().lerpColors(VIOLET, BLUE, k);

// ---------------------------------------------------------------- gears

const MODULE = 0.1;
const TEETH = { sun: 30, planet: 18, ring: 66 };
const radius = (teeth) => (teeth * MODULE) / 2;
const ORBIT = radius(TEETH.sun) + radius(TEETH.planet);

/** Points round a gear's edge. Negative depth turns the teeth inwards. */
function edge(teeth, from = 0, count = teeth, inward = false) {
  const r = radius(teeth);
  const tip = inward ? r - MODULE * 0.86 : r + MODULE * 0.86;
  const root = inward ? r + MODULE * 1.1 : r - MODULE * 1.1;
  const step = TAU / teeth;
  const points = [];
  for (let i = from; i < from + count; i++) {
    const a = i * step;
    for (const [k, d] of [[-0.5, root], [-0.31, root], [-0.15, tip], [0.15, tip], [0.31, root]]) {
      points.push(new THREE.Vector2(Math.cos(a + k * step) * d, Math.sin(a + k * step) * d));
    }
  }
  if (count < teeth) {
    const a = (from + count - 0.5) * step;
    points.push(new THREE.Vector2(Math.cos(a) * root, Math.sin(a) * root));
  }
  return points;
}

const solid = (shape, depth, bevel = 0.035, curve = 40) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: curve,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
};
/** Leans a flat face's light outwards, so it catches the room like a shallow lens. */
function dome(g, lean) {
  const { position: p, normal: n } = g.attributes;
  const v = new THREE.Vector3();
  let reach = 0;
  for (let i = 0; i < p.count; i++) reach = Math.max(reach, Math.hypot(p.getX(i), p.getY(i)));
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getZ(i)) < 0.95) continue;
    v.set((p.getX(i) / reach) * lean, (p.getY(i) / reach) * lean, Math.sign(n.getZ(i))).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const hole = (r, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, TAU, true);

function wheel(teeth, bore, windows) {
  const shape = new THREE.Shape(edge(teeth));
  shape.holes.push(hole(bore));
  if (windows) {
    for (let i = 0; i < windows.count; i++) {
      const a = ((i + 0.5) / windows.count) * TAU;
      shape.holes.push(hole(windows.r, Math.cos(a) * windows.at, Math.sin(a) * windows.at));
    }
  }
  return shape;
}

const engine = new THREE.Group();
scene.add(engine);

/** Everything that flies in: where it belongs, where it sleeps, and when it seats. */
const FLIGHT = 1.15;
const parts = [];
function part(object, parent, home, seatAt, away, tint) {
  const holder = new THREE.Group();
  holder.add(object);
  parent.add(holder);
  const p = {
    holder,
    home: v3(...home),
    away: v3(...away),
    turn: new THREE.Euler(rnd(-1.2, 1.2), rnd(-1.2, 1.2), rnd(-2, 2)),
    drift: [rnd(0.25, 0.5), rnd(0, TAU), rnd(0.25, 0.5), rnd(0, TAU)],
    seatAt,
  };
  // The streak it leaves as it flies.
  const path = curve([p.away, p.away.clone().lerp(p.home, 0.5).add(v3(0, 0, 1.1)), p.home], 50);
  streaks.push({ points: path, r: 0.022, start: seatAt - FLIGHT * 0.55, over: FLIGHT * 0.95, tail: 0.75, color: tint, gain: 1.5 });
  parts.push(p);
  return holder;
}
const streaks = [];

/** A gear's outline as a line of light: the plan it is built from. */
const outline = (points, z, over = {}) => ({
  points: points.map((p) => v3(p.x, p.y, z)),
  closed: true,
  r: 0.0075,
  tail: 0.35,
  stay: 0.3,
  ...over,
});
const circle = (r, n = 90) => Array.from({ length: n }, (_, i) => v3(Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r));

const plans = [];
function plan(parent, list) {
  const mesh = trails(list, { free: false });
  parent.add(mesh);
  plans.push(mesh);
  return mesh;
}
const drawing = (i) => ({ start: S.plan + 0.15 + i * 0.12, over: 1.7 });

// The centre wheel.
const sunSpin = new THREE.Group();
engine.add(sunSpin);
const sunGlass = glass('#7a3cff');
const sunWheel = new THREE.Mesh(dome(solid(wheel(TEETH.sun, 0.62, { count: 6, r: 0.19, at: 1.02 }), 0.5, 0.05), 0.5), sunGlass);
part(sunWheel, sunSpin, [0, 0, 0], seats.sun, [0.1, 0.8, 1.5], VIOLET);
parts[0].turn.set(-0.75, 0.55, 0.3);
const sunPlan = plan(sunSpin, [
  outline(edge(TEETH.sun), 0.27, { color: VIOLET, ...drawing(0) }),
  outline(circle(0.62), 0.27, { color: ICE, ...drawing(1) }),
  outline(circle(0.6), 0.27, { color: VIOLET, ...drawing(1) }),
]);

// The outer ring, in six pieces.
const ring = new THREE.Group();
engine.add(ring);
const ringGlass = glass('#2459ff');
for (let i = 0; i < 6; i++) {
  const n = TEETH.ring / 6;
  const inner = edge(TEETH.ring, i * n, n, true);
  const step = TAU / TEETH.ring;
  const a0 = (i * n - 0.5) * step;
  const a1 = ((i + 1) * n - 0.5) * step;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 3.86, a0 + 0.006, a1 - 0.006, false);
  for (const p of inner.reverse()) shape.lineTo(p.x, p.y);
  shape.closePath();
  const g = dome(solid(shape, 0.5, 0.045, 30), 0.6);
  const a = (a0 + a1) / 2;
  const middle = [Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0];
  g.translate(-middle[0], -middle[1], 0);
  part(new THREE.Mesh(g, ringGlass), ring, middle, seats.ring[i], [Math.cos(a) * rnd(7, 9), Math.sin(a) * rnd(6, 8), rnd(-3, 3)], BLUE);
}
const ringPlan = plan(ring, [
  outline(edge(TEETH.ring, 0, TEETH.ring, true), 0.27, { color: BLUE, ...drawing(4) }),
  outline(circle(3.9, 160), 0.27, { color: BLUE, r: 0.012, ...drawing(5) }),
]);

// The silver frame that holds the axles.
const frame = new THREE.Group();
frame.add(new THREE.Mesh(new THREE.TorusGeometry(ORBIT, 0.026, 10, 120), silver));
for (let i = 0; i < 6; i++) {
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, ORBIT, 12), silver);
  arm.position.set(Math.cos(i * 60 * RAD) * ORBIT * 0.5, Math.sin(i * 60 * RAD) * ORBIT * 0.5, 0);
  arm.rotation.z = i * 60 * RAD - Math.PI / 2;
  frame.add(arm);
}
frame.position.z = -0.42;
engine.add(frame);

/** A line icon as one flat mesh, centred, about `size` across. */
function iconGeometry(node, size) {
  const body = node
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`)
    .join('');
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
  );
  const strokes = [];
  for (const path of paths) {
    for (const sub of path.subPaths) {
      const g = SVGLoader.pointsToStroke(sub.getPoints(14), {
        ...path.userData.style,
        strokeWidth: 1.5,
        strokeLineCap: 'round',
        strokeLineJoin: 'round',
        strokeMiterLimit: 4,
      });
      if (g) strokes.push(g);
    }
  }
  const g = mergeGeometries(strokes);
  g.translate(-12, -12, 0);
  g.scale(size / 24, -size / 24, 1);
  return g;
}

const lensGradient = canvasTexture(256, 256, (g) => {
  const grad = g.createLinearGradient(30, 20, 226, 236);
  grad.addColorStop(0, '#8a35ff');
  grad.addColorStop(0.5, '#5a2ce6');
  grad.addColorStop(1, '#1c50ee');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
});

const discGeometry = (r, depth) => {
  const g = solid(new THREE.Shape().absarc(0, 0, r, 0, TAU), depth, 0.04, 64);
  const uv = g.attributes.uv;
  const p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (2 * r) + 0.5, p.getY(i) / (2 * r) + 0.5);
  return g;
};

// The six service wheels. Each has a lens on the front that stays upright.
const planetShape = dome(solid(wheel(TEETH.planet, 0.3), 0.44, 0.045), 0.5);
const planets = services.map((service, i) => {
  const angle = i * 60 * RAD;
  const group = new THREE.Group();
  const tint = i % 2 ? '#2459ff' : '#8a3cff';
  const clear = glass(tint);
  const gear = new THREE.Mesh(planetShape, clear);
  const lines = plan(gear, [
    outline(edge(TEETH.planet), 0.24, { color: i % 2 ? BLUE : VIOLET, ...drawing(2 + i * 0.6) }),
    outline(circle(0.6), 0.24, { color: ICE, stay: 0.2, ...drawing(4 + i * 0.6) }),
  ]);
  const face = new THREE.Group();
  face.position.z = 0.27;
  const plain = new THREE.Mesh(
    discGeometry(0.56, 0.14),
    new THREE.MeshPhysicalMaterial({ color: '#0d0c22', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }),
  );
  const lit = new THREE.Mesh(
    discGeometry(0.565, 0.145),
    new THREE.MeshPhysicalMaterial({
      map: lensGradient,
      emissiveMap: lensGradient,
      emissive: '#ffffff',
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0,
    }),
  );
  const icon = new THREE.Mesh(iconGeometry(service.icon, 0.56), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  icon.position.z = 0.085;
  face.add(plain, lit, icon);
  group.add(gear, face);
  const holder = part(
    group,
    engine,
    [Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0],
    seats.planets[i],
    [Math.cos(angle + 0.4) * rnd(5.4, 6.8), Math.sin(angle + 0.4) * rnd(4.4, 5.6), rnd(-3.5, 1)],
    i % 2 ? BLUE : VIOLET,
  );
  // Light that spins up round the wheel when its turn comes.
  const swirl = trails(
    Array.from({ length: 9 }, (_, k) => ({
      points: circle(0.98 + k * 0.075 + rnd(0, 0.04), 70).map((p) => p.setZ(rnd(-0.02, 0.02) + 0.1 + k * 0.05)),
      closed: true,
      r: 0.006 + rnd(0, 0.006),
      start: rnd(-3, 0),
      over: rnd(0.9, 2.2),
      tail: rnd(0.25, 0.6),
      loop: 1,
      color: mixed(k / 8),
      gain: rnd(0.7, 1.5),
    })),
  );
  return { angle, group, gear, clear, lines, face, lit, icon, holder, swirl, seatAt: seats.planets[i] };
});
const flights = trails(streaks);

// ---------------------------------------------------------------- the idea

const idea = new THREE.Group();
const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
const lamp = new THREE.PointLight('#a987ff', 40, 9, 1.8);
idea.add(core, lamp);
scene.add(idea);
const sprite = (color, sx, sy = sx) => {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: softDot, color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }),
  );
  m.scale.set(sx, sy, 1);
  lights.add(m);
  return m;
};
const bloomDot = sprite(VIOLET, 2.4);
/** The wide blue streak a cinema lens throws across a bright light. */
const flare = sprite(new THREE.Color('#5f86ff'), 16, 0.12);
const flareWide = sprite(new THREE.Color('#7a58ff'), 9, 0.5);

const ideaPath = new THREE.CatmullRomCurve3(
  [[18, 4, -20], [11, 2.4, -8], [5.4, 0.9, -1.2], [2.4, 1.2, 1.6], [0.5, 1.9, 2.7], [-1.7, 1.5, 2.6], [-2.1, -0.6, 2.1], [0.2, -1.2, 1.4], [0, 0, 0.1]].map((p) => v3(...p)),
);
const travelled = (t) => {
  const k = ramp(t, 0.35, S.plan + 0.5);
  return 1 - (1 - k) ** 1.55;
};
const ideaPoints = ideaPath.getSpacedPoints(420);
const ideaTrail = trails([
  { points: ideaPoints, r: 0.022, over: 1.5, tail: 0.5, color: VIOLET, gain: 1.6 },
  ...[0.09, 0.15, 0.22].map((d, i) => ({
    // Finer threads that weave round the first.
    points: ideaPoints.map((p, j) => v3(p.x + Math.sin(j * 0.09 + i * 2) * d, p.y + Math.cos(j * 0.09 + i * 2) * d, p.z)),
    r: 0.008,
    over: 1.36 - i * 0.06,
    tail: 0.36 - i * 0.06,
    color: i % 2 ? VIOLET : BLUE,
    gain: 1.2,
  })),
]);

// ---------------------------------------------------------------- free light

/** Threads that pour in from the dark: to draw the plan, and again at the fall. */
const rush = (count, start, spread, over) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TAU + rnd(-0.15, 0.15);
    const far = rnd(9, 15);
    const from = v3(Math.cos(a) * far, Math.sin(a) * far * 0.8, rnd(-8, 5));
    const bend = v3(Math.cos(a + 0.8) * far * 0.42, Math.sin(a + 0.8) * far * 0.36, rnd(-2, 2));
    return { points: curve([from, bend, v3(0, 0, 0)], 60), r: rnd(0.008, 0.022), start: start + rnd(0, spread), over, tail: rnd(0.3, 0.6), color: mixed(rnd()), gain: rnd(0.7, 1.5) };
  });
const gather = trails(rush(46, S.plan - 0.6, 2.4, 1.3));
const collapse = trails(rush(90, S.fall - 0.1, 1.05, 0.85));

/** Rings of traffic round the running engine. */
const orbits = trails(
  Array.from({ length: 34 }, (_, i) => {
    const r = 4.15 + i * 0.05 + rnd(0, 0.5);
    const z = rnd(-0.5, 0.5);
    return {
      points: circle(r, 120).map((p) => v3(p.x, p.y, z + Math.sin(Math.atan2(p.y, p.x) * 2 + i) * 0.12)),
      closed: true,
      r: rnd(0.006, 0.016),
      start: rnd(-9, 0),
      over: rnd(2.2, 6),
      tail: rnd(0.12, 0.42),
      loop: 1,
      color: mixed(rnd()),
      gain: rnd(0.5, 1.4),
    };
  }),
);

/** The hit: light thrown outwards past the camera. */
const burst = trails(
  Array.from({ length: 150 }, () => {
    const d = v3(rnd(-1, 1), rnd(-1, 1), rnd(-0.6, 1)).normalize();
    const far = rnd(8, 18);
    const swirl = v3(-d.y, d.x, 0).multiplyScalar(rnd(-1.6, 1.6));
    return {
      points: curve([d.clone().multiplyScalar(0.2), d.clone().multiplyScalar(far * 0.5).add(swirl), d.clone().multiplyScalar(far)], 40),
      r: rnd(0.006, 0.024),
      start: S.boom + rnd(0, 0.08),
      over: rnd(0.7, 2.6),
      tail: rnd(0.2, 0.5),
      color: mixed(rnd()),
      gain: rnd(0.8, 2),
    };
  }),
);

/** A wave that spreads from the centre when something great happens. */
const wave = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float k;
      void main() {
        float r = length(v);
        float edge = exp(-pow((r - k * 0.95) * 26.0, 2.0)) + 0.25 * smoothstep(k, k * 0.6, r) * step(r, k) * r;
        gl_FragColor = vec4(mix(vec3(0.62, 0.45, 1.0), vec3(0.25, 0.45, 1.0), r) * edge * pow(1.0 - k, 1.6) * 1.6, 1.0);
      }`,
  }),
);
wave.scale.setScalar(12);
lights.add(wave);

/** Dust in the air: it gives every move a sense of speed. */
const dust = (() => {
  const n = 2600;
  const position = new Float32Array(n * 3);
  const kind = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 2 + 15 * rnd() ** 0.8;
    const a = rnd(0, TAU);
    position.set([Math.cos(a) * r, rnd(-7, 7), Math.sin(a) * r * 0.9], i * 3);
    kind.set([rnd(0.5, 1) ** 3 * 2.4, rnd(0, TAU), rnd()], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('kind', new THREE.BufferAttribute(kind, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, push: { value: 0 }, power: { value: 1 }, unit: { value: Math.min(W, H) / 1080 }, solid: solidDepth, size: frameSize, quiet },
    vertexShader: `
      attribute vec3 kind; uniform float time; uniform float push; uniform float unit;
      varying vec3 tint; varying float glow;
      void main() {
        float a = time * 0.035 * (0.5 + kind.z);
        vec3 p = vec3(position.x * cos(a) - position.z * sin(a), position.y + sin(time * 0.3 + kind.y) * 0.3, position.x * sin(a) + position.z * cos(a));
        p *= 1.0 + push;
        vec4 at = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * at;
        gl_PointSize = clamp(kind.x * 34.0 / max(0.6, -at.z), 1.2, 26.0) * unit;
        tint = mix(vec3(0.5, 0.34, 1.0), vec3(0.3, 0.5, 1.0), kind.z);
        glow = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(time * (0.7 + kind.z) + kind.y), 2.0)) * smoothstep(0.4, 2.0, -at.z);
      }`,
    fragmentShader: `
      #include <packing>
      varying vec3 tint; varying float glow; uniform float power; uniform float quiet; uniform sampler2D solid; uniform vec2 size;
      void main() {
        if (gl_FragCoord.z > unpackRGBAToDepth(texture2D(solid, gl_FragCoord.xy / size)) + 0.00002) discard;
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(tint * pow(max(0.0, 1.0 - r), 1.8) * glow * power * ${hush}, 1.0);
      }`,
  });
  const points = new THREE.Points(g, material);
  points.frustumCulled = false;
  lights.add(points);
  return material.uniforms;
})();

/**
 * Two rivers of light that power the logo. They start beside the viewer, rush away
 * past the camera, twist together and pour into the letters: purple from the left,
 * blue from the right. In tall frames they fall from above instead, clear of the words.
 */
const riverLine = (side, turn, spread) => {
  const from = tall ? v3(side * 3.4, 15, 13) : v3(side * 9, 3.4, 13);
  const bend = tall ? v3(side * 3.6, 6.4, 2) : v3(side * 8.4, 2.6, 2);
  const to = tall ? v3(side * 0.8, 0.6, -0.9) : v3(side * 0.9, 0.2, -0.9);
  const spine = new THREE.QuadraticBezierCurve3(from, bend, to);
  return Array.from({ length: 90 }, (_, i) => {
    const u = i / 89;
    const p = spine.getPoint(u);
    const a = turn + side * u * 5.2;
    const wide = spread * (0.13 + 2.7 * (1 - u) ** 1.5);
    return p.add(v3(Math.cos(a) * wide * (tall ? 0.8 : 0.55), Math.sin(a) * wide, Math.sin(a * 0.7) * wide * 0.4));
  });
};
const PURPLE = new THREE.Color('#a81fff');
const DEEP = new THREE.Color('#1450ff');
/** Always there: fine threads with light running along them. */
const rivers = trails(
  Array.from({ length: 64 }, (_, i) => ({
    points: riverLine(i % 2 ? 1 : -1, rnd(0, TAU), rnd(0.25, 1)),
    r: rnd(0.005, 0.016),
    start: S.boom + 0.3 + rnd(-6, 0),
    over: rnd(1.1, 2.6),
    tail: rnd(0.3, 0.75),
    loop: 1,
    color: (i % 2 ? DEEP : PURPLE).clone().lerp(i % 2 ? PURPLE : DEEP, rnd(0, 0.3)),
    gain: rnd(0.7, 1.9),
  })),
  { melt: true },
);
/** On the big moments a whole volley arrives at once, and the letters flare. */
const SURGES = [LANDED, 4.8, 7.2].map((s) => S.boom + s);
const volleys = trails(
  SURGES.flatMap((at) =>
    Array.from({ length: 26 }, (_, i) => ({
      points: riverLine(i % 2 ? 1 : -1, rnd(0, TAU), rnd(0.1, 0.9)),
      r: rnd(0.012, 0.03),
      start: at - 0.62 + rnd(-0.06, 0.1),
      over: 0.85,
      tail: rnd(0.35, 0.6),
      color: i % 2 ? DEEP : PURPLE,
      gain: rnd(1.5, 2.8),
    })),
  ),
  { melt: true },
);

// ---------------------------------------------------------------- the globe

const GLOBE = 2.15;
const globe = new THREE.Group();
scene.add(globe);
const place = (lon, lat, r = GLOBE) =>
  new THREE.Vector3(
    Math.cos(lat * RAD) * Math.sin(lon * RAD) * r,
    Math.sin(lat * RAD) * r,
    Math.cos(lat * RAD) * Math.cos(lon * RAD) * r,
  );
globe.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE * 0.985, 96, 64),
    new THREE.MeshPhysicalMaterial({ color: '#05061a', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  ),
);
{
  // A thin blue sky, brightest where you look along it.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE * 1.09, 96, 64),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 n; varying vec3 e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 n; varying vec3 e; void main() { float k = pow(clamp(-dot(n, e) * 2.35, 0.0, 1.0), 3.6); gl_FragColor = vec4(mix(vec3(0.2, 0.32, 1.0), vec3(0.55, 0.36, 1.0), n.x * 0.5 + 0.5) * k * 0.95, 1.0); }',
    }),
  );
  globe.add(sky);
  onGlass.push(sky);
}
{
  const land = [];
  const served = [];
  globeRows.forEach(([lat, ...runs], row) => {
    for (let i = 0; i < runs.length; i += 3) {
      const [start, length, kind] = runs.slice(i, i + 3);
      for (let k = 0; k < length; k++) {
        const column = start + k;
        if (kind !== 2 && (row % 2 || column % 2)) continue;
        (kind === 2 ? served : land).push(place(GLOBE_LON_START + column * GLOBE_STEP, lat));
      }
    }
  });
  const dots = (points, r, colour, power) => {
    const mesh = new THREE.InstancedMesh(
      new THREE.CircleGeometry(r, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power) }),
      points.length,
    );
    const dummy = new THREE.Object3D();
    points.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.lookAt(p.clone().multiplyScalar(2));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    globe.add(mesh);
  };
  dots(land, 0.0135, '#4a5ce0', 0.75);
  dots(served, 0.0125, '#b48cff', 1.5);
}
const HOME = [101.69, 3.14];
const abroad = [[103.82, 1.35], [106.85, -6.21], [79.86, 6.93], [77.21, 28.61], [51.53, 25.29]];
const landing = (i) => S.globe + BAR * (1.25 + i * 0.25);
const pins = [HOME, ...abroad].map((at, i) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.03 : 0.042, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  m.position.copy(place(at[0], at[1], GLOBE * 1.006));
  globe.add(m);
  return m;
});
const arc = (from, to, lift = 0.24) => {
  const a = place(...from, 1);
  const b = place(...to, 1);
  const angle = a.angleTo(b);
  return Array.from({ length: 61 }, (_, i) => {
    const k = i / 60;
    const v = a.clone().multiplyScalar(Math.sin((1 - k) * angle)).addScaledVector(b, Math.sin(k * angle)).normalize();
    return v.multiplyScalar(GLOBE * (1.006 + Math.sin(k * Math.PI) * (0.03 + angle * lift)));
  });
};
const routes = trails(
  abroad.map((to, i) => ({ points: arc(HOME, to), r: 0.011, start: landing(i), over: 0.8, tail: 0.9, stay: 0.42, color: mixed(i / 5), gain: 1.7 })),
  { free: false },
);
// Small lights that keep travelling the routes once they are open.
const traffic = trails(
  abroad.flatMap((to, i) =>
    [0, 0.5].map((o) => ({ points: arc(HOME, to), r: 0.014, start: -o - i * 0.3, over: 1.3 + i * 0.12, tail: 0.22, loop: 1, color: ICE, gain: 1.1 })),
  ),
  { free: false },
);
globe.add(routes, traffic);

// ---------------------------------------------------------------- the logo

const logo = new THREE.Group();
/** Lifts the letters so that they and the name below them are centred as one. */
const LOGO_LIFT = 0.38;
logo.position.y = LOGO_LIFT;
scene.add(logo);
const LOGO_WIDTH = 4.4;
/** How deep the letters are, in the drawing's own units. */
const LOGO_DEPTH = 340;
/** The light inside the letters: strong along their edges, fading towards the middle. */
const edgeGlow = canvasTexture(1024, Math.round((1024 * monogram.height) / monogram.width), (g, w) => {
  const path = new Path2D(monogram.path);
  g.scale(w / monogram.width, w / monogram.width);
  g.clip(path);
  g.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 40; i++) {
    g.lineWidth = i ** 1.5 * 1.6;
    g.strokeStyle = 'rgba(255,255,255,0.028)';
    g.stroke(path);
  }
});
edgeGlow.flipY = false;
/** How far the tubes are lit, and where a surge of light is on its way across them. */
const neon = { power: { value: 0 }, surge: { value: 9 }, glow: { value: edgeGlow } };
const neonMaterial = (fragment, extra) =>
  new THREE.ShaderMaterial({
    uniforms: neon,
    vertexColors: true,
    vertexShader: `varying vec3 vColour; varying vec3 vNormal2; varying vec3 vEye; varying vec3 vSpot; varying vec2 vAt; varying float vFront;
      void main() {
        vColour = color; vSpot = position; vAt = uv; vFront = abs(normal.z);
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        vNormal2 = normalMatrix * normal; vEye = -seen.xyz;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `uniform float power; uniform float surge; uniform sampler2D glow;
      varying vec3 vColour; varying vec3 vNormal2; varying vec3 vEye; varying vec3 vSpot; varying vec2 vAt; varying float vFront;
      void main() {
        float passing = exp(-pow((abs(vSpot.x) - surge) / 0.4, 2.0));
        ${fragment}
      }`,
    ...extra,
  });
/** The tubes: pure colour, brightest down the middle, never white. */
const tubeMaterial = neonMaterial(`
        float facing = max(dot(normalize(vNormal2), normalize(vEye)), 0.0);
        vec3 lit = vColour * mix(0.45, 1.0, smoothstep(0.35, 1.0, facing));
        float depth = vSpot.z > 0.0 ? 1.0 : 0.38;
        gl_FragColor = vec4(lit * depth * power * (1.0 + passing * 0.7) + vColour * 0.05, 1.0);`);
/** The body behind them, dark, catching their light on its face and down its sides. */
const bodyMaterial = neonMaterial(`
        float near = vFront > 0.9 ? texture2D(glow, vAt).r * 0.55 : 0.18 + 0.75 * exp((abs(vSpot.z) - ${(((LOGO_DEPTH / 2) * LOGO_WIDTH) / monogram.width).toFixed(4)}) * 9.0);
        gl_FragColor = vec4(vColour * (0.02 + near * 0.3 * power * (1.0 + passing * 0.7)), 1.0);`);
const letters = new THREE.Group();
let storm;
{
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${monogram.path}"/></svg>`);
  const k = LOGO_WIDTH / monogram.width;
  // The tracing leaves points almost on top of each other, which trips the cutter.
  const thin = (path) => {
    const kept = [];
    for (const point of path.getPoints(14)) {
      if (!kept.length || point.distanceTo(kept.at(-1)) > 9) kept.push(point);
    }
    if (kept[0].distanceTo(kept.at(-1)) < 9) kept.pop();
    return kept;
  };
  const shapes = paths.flatMap((p) => p.toShapes()).map((shape) => {
    const clean = new THREE.Shape(thin(shape));
    clean.holes = shape.holes.map((h) => new THREE.Path(thin(h)));
    return clean;
  });
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: LOGO_DEPTH,
    bevelEnabled: false,
    curveSegments: 14,
  });
  g.translate(-monogram.width / 2, -monogram.height / 2, -LOGO_DEPTH / 2);
  // Lay the glow flat across the front of the letters.
  for (let i = 0, at = g.attributes.position, uv = g.attributes.uv; i < uv.count; i++) {
    uv.setXY(i, at.getX(i) / monogram.width + 0.5, at.getY(i) / monogram.height + 0.5);
  }
  g.scale(k, k, k);
  const p = g.attributes.position;
  const colours = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const left = new THREE.Color('#a81fff');
  const right = new THREE.Color('#1450ff');
  const across = (x) => c.lerpColors(left, right, smooth(clamp(x / LOGO_WIDTH + 0.45)));
  for (let i = 0; i < p.count; i++) across(p.getX(i)).toArray(colours, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  letters.add(new THREE.Mesh(g, bodyMaterial));
  // Tubes run along every edge, front and back.
  const contours = shapes.flatMap((s) => [s.getPoints(1), ...s.holes.map((h) => h.getPoints(1))]);
  const tubes = contours.flatMap((contour) => {
    let line = contour;
    // Glass tube bends; it cannot turn a sharp corner.
    for (let n = 0; n < 3; n++) line = line.map((q, i) => q.clone().multiplyScalar(2).add(line.at(i - 1)).add(line[(i + 1) % line.length]).divideScalar(4));
    return [1, -1].map((side) => {
      const points = line.map((q) => v3((q.x - monogram.width / 2) * k, (q.y - monogram.height / 2) * k, (side * LOGO_DEPTH * k) / 2));
      const curve = new THREE.CatmullRomCurve3(points, true);
      const tube = new THREE.TubeGeometry(curve, points.length * 2, 0.031, 10, true);
      const paint = new Float32Array(tube.attributes.position.count * 3);
      for (let i = 0; i < paint.length / 3; i++) across(tube.attributes.position.getX(i)).toArray(paint, i * 3);
      return tube.setAttribute('color', new THREE.BufferAttribute(paint, 3));
    });
  });
  letters.add(new THREE.Mesh(mergeGeometries(tubes), tubeMaterial));
  logo.add(letters);
  // Specks settle along every tube, and a dusting of them across the faces.
  const homes = [];
  const front = (LOGO_DEPTH * k) / 2 + 0.03;
  const lengths = contours.map((c) => new THREE.Path(c).getLength());
  const all = lengths.reduce((a, b) => a + b, 0);
  contours.forEach((contour, c) => {
    const path = new THREE.Path([...contour, contour[0]]);
    const many = Math.round((16000 * lengths[c]) / all);
    for (const q of path.getSpacedPoints(many)) {
      homes.push(v3((q.x - monogram.width / 2) * k + rnd(-0.025, 0.025), (q.y - monogram.height / 2) * k + rnd(-0.025, 0.025), rnd() < 0.75 ? front : -front));
    }
  });
  const flat = document.createElement('canvas').getContext('2d');
  const shape = new Path2D(monogram.path);
  while (homes.length < 26000) {
    const x = rnd(0, monogram.width);
    const y = rnd(0, monogram.height);
    if (flat.isPointInPath(shape, x, y)) homes.push(v3((x - monogram.width / 2) * k, (y - monogram.height / 2) * k, front));
  }
  storm = particles(homes, rnd, SURGES.map((at) => at - S.boom));
  lights.add(storm);
}


// ---------------------------------------------------------------- the words

const words = document.getElementById('words');
const cues = [];
const split = (text) => text.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
function cue(from, to, html, className = '', stagger = 0.11) {
  const el = document.createElement('div');
  el.className = `cue ${className}`;
  el.innerHTML = html;
  words.append(el);
  cues.push({ el, from, to, stagger, bits: [...el.querySelectorAll('.w')] });
}
cue(BAR * 0.6, S.gear - 0.35, `<h1>${split('Every business')}<br>${split('starts with')}<br><i>${split('an idea.')}</i></h1>`);
cue(S.plan + 0.4, S.build - 0.35, `<h1>${split('We bring art')}<br>${split('and engineering')}<br><i>${split('together.')}</i></h1>`);
cue(S.start + 0.12, S.services - 0.3, `<h1>${split('Six services.')}<br><i>${split('One engine.')}</i></h1>`);
services.forEach((s, i) => {
  const at = S.services + i * BAR;
  cue(at + 0.04, at + BAR - 0.26, `<h2>${split(s.name[0])}<br><i>${split(s.name[1])}</i></h2><p>${split(s.line)}</p>`, '', 0.075);
});
const figures = [
  [0, 1.25, '2018', 'The year we started'],
  [1.25, 2.25, '1000+', 'Projects delivered'],
  [2.25, 3.25, '100+', 'Clients served'],
  [3.25, 4.5, '6', 'Countries'],
];
figures.forEach(([from, to, value, label], i) => {
  const places = i === 3 ? `<p class="places">${split('Malaysia, Singapore, Indonesia,')}<br>${split('Sri Lanka, India, Qatar')}</p>` : '';
  cue(S.globe + BAR * from + (i ? 0.04 : 0.45), S.globe + BAR * to - 0.26, `<b class="w">${value}</b><p>${split(label)}</p>${places}`, 'figure', 0.07);
});
cue(S.boom + LANDED + 0.75, 999, `<h2>${split('Different ideas,')} <i>${split('brighter tomorrows.')}</i></h2><div class="pills"><span class="w pill">artenginemy.com</span><span class="w pill blue">hello@artenginemy.com</span></div>`, 'end', 0.2);

function setWords(t) {
  quiet.value = 0;
  for (const { el, from, to, bits, stagger } of cues) {
    const on = t >= from && t < to + 0.26;
    el.style.visibility = on ? 'visible' : 'hidden';
    if (!on) continue;
    const leave = ramp(t, to, to + 0.26) ** 2;
    if (!el.classList.contains('end')) quiet.value = ease(t, from - 0.3, from + 0.5) * (1 - leave);
    bits.forEach((bit, i) => {
      const k = out(ramp(t, from + i * stagger, from + i * stagger + 0.75));
      // Neon stutters before it holds.
      const neon = bit.classList.contains('pill');
      const lit = neon && k < 0.97 && Math.sin(t * 90 + i * 2) < 0.1 ? 0.3 : 1;
      if (neon) bit.style.setProperty('--glow', (0.8 + 0.35 * Math.exp(-((t / (BAR / 2)) % 1) * 3)).toFixed(3));
      bit.style.opacity = k * lit * (1 - leave);
      bit.style.filter = `blur(${((1 - k) * 0.22 + leave * 0.12).toFixed(3)}em)`;
      bit.style.transform = `translateY(${(1 - k) * 0.18}em) scale(${1.08 - k * 0.08 + leave * 0.03})`;
    });
  }
}

// ---------------------------------------------------------------- the camera

/** Where the light is now, for shots that follow it. */
const follow = (dx, dy, dz) => () => [idea.position.x + dx, idea.position.y + dy, idea.position.z + dz];
const WHEEL = [-ORBIT, 0, 0.3];
const near = (dx, dy, dz) => [WHEEL[0] + dx, WHEEL[1] + dy, WHEEL[2] + dz];

/**
 * The cut. Each shot starts on a bar line and drifts from one place to another:
 * [start, camera from, camera to, looking at, options]. x and y say where on the
 * frame the subject sits, which leaves the words their own side of it.
 */
const shots = [
  [0, follow(-1.6, -0.5, 7), follow(-1.1, -0.2, 3.6), follow(0, 0, 0), { fov: 34, blur: 0.5 }],
  [S.gear, [3.1, -0.4, 5.6], [1.5, 0.7, 5], [0, 0.9, 1.5], { fov: 27, blur: 1.5, x: 0.52, wide: 1.25 }],
  [S.plan, [-3.2, -2.4, 14.6], [-1.4, -0.8, 13], [0, 0, 0], { fov: 36, x: 0.735, wide: 1.75 }],
  [S.build, [3.6, -3.4, 6.6], [2.6, -2.8, 6], [0, 0.1, 0], { fov: 40, x: 0.5, roll: -7, blur: 0.5, wide: 1.5 }],
  [S.build + BAR, [-2.7, 3.1, 4.9], [-2.1, 2.5, 4.4], [-0.9, 0.5, 0], { fov: 36, x: 0.5, roll: 6, blur: 0.9, wide: 1.5 }],
  [S.build + BAR * 2, [5.2, 2, 7.4], [6.2, 2.4, 9.6], [0, 0, 0], { fov: 36, x: 0.5, roll: -4, blur: 0.4, wide: 1.6 }],
  [S.start, [-4.4, -3.6, 9], [-5.4, -4.2, 10.4], [0.1, 0.1, 0], { fov: 37, x: 0.73, blur: 0.4, wide: 1.6 }],
  [S.services, near(-0.9, 1, 4.6), near(-0.6, 0.8, 4), WHEEL, { fov: 34, x: 0.69, blur: 1.1 }],
  [S.services + BAR, near(-1.4, -2.6, 3.9), near(-1.1, -2.1, 3.7), WHEEL, { fov: 34, x: 0.65, roll: 5, blur: 1.1 }],
  [S.services + BAR * 2, near(2.4, 0.9, 4.2), near(1.9, 0.6, 3.8), WHEEL, { fov: 34, x: 0.65, roll: -4, blur: 1.2 }],
  [S.services + BAR * 3, near(0.2, 3.1, 3.6), near(0.1, 2.5, 3.5), WHEEL, { fov: 34, x: 0.65, roll: 4, blur: 1.1 }],
  [S.services + BAR * 4, near(-2.9, 0.5, 3.6), near(-2.4, 0.3, 3.4), WHEEL, { fov: 34, x: 0.66, blur: 1.2 }],
  [S.services + BAR * 5, near(-0.3, -0.7, 3.6), near(-1.6, -1.6, 6.4), WHEEL, { fov: 34, x: 0.65, blur: 0.8 }],
  [S.globe, [0.4, 0.5, 7.5], [-1.6, 1.4, 14], [0, 0, 0], { fov: 34, x: 0.75, blur: 0.4, wide: 1.55 }],
  [S.globe + BAR * 1.25, [1.2, -0.9, 10.6], [0.3, -0.3, 10.2], [0.3, 0.35, 1.7], { fov: 34, x: 0.76, roll: -6, blur: 1, wide: 1.45 }],
  [S.globe + BAR * 2.25, [-4.4, 2.9, 6.6], [-3.6, 3.4, 6.9], [0, 0.4, 0.8], { fov: 36, x: 0.76, roll: 7, blur: 0.7, wide: 1.5 }],
  [S.globe + BAR * 3.25, [1.6, 2.6, 12.4], [-0.6, 2.2, 13.4], [0, 0, 0], { fov: 35, x: 0.73, blur: 0.3, wide: 1.55 }],
  [S.fall, [-0.6, 1.8, 12], [0, 0.2, 8.4], [0, 0, 0], { fov: 35, x: 0.5, y: 0.45, wide: 1.4 }],
  [S.boom, [0.9, -0.5, 9], [0, 0, 17], [0, 0, 0], { fov: 30, x: 0.5, wide: 1.74, settle: true }],
];
let aim = 10;
const shotAt = (t) => {
  let i = 0;
  while (i < shots.length - 1 && t >= shots[i + 1][0]) i++;
  return i;
};
/** Where on the frame a shot puts its subject, from the top left. */
const placed = (o) => [tall ? 0.5 : (o.x ?? 0.66), tall ? (o.tallY ?? (o.x === 0.5 ? 0.5 : 0.67)) : (o.y ?? 0.5)];
/** The same, from the bottom left, as shaders count. */
const subject = (t) => {
  const [x, y] = placed(shots[shotAt(t)][4]);
  return [x, 1 - y];
};
function setCamera(t) {
  const i = shotAt(t);
  const [start, from, to, at, o] = shots[i];
  const end = shots[i + 1]?.[0] ?? DURATION;
  let k = ramp(t, start, end);
  // Most shots glide evenly; the last one rushes back and comes to rest.
  k = o.settle ? 1 - (1 - clamp((t - start) / 3.2)) ** 4 : 1 - (1 - k) ** 1.5;
  const get = (p) => v3(...(typeof p === 'function' ? p() : p));
  const target = get(at);
  camera.position.lerpVectors(get(from), get(to), k);
  if (o.settle) camera.position.z -= Math.max(0, t - start - 2.6) * 0.09;
  if (tall) camera.position.sub(target).multiplyScalar(o.wide ?? 1.6).add(target);
  camera.position.sub(target).multiplyScalar(approach(t)).add(target);
  // Every hit knocks the camera a little.
  let knock = 0;
  for (const [when, force] of hits) knock += since(t, when, 9) * force;
  camera.position.x += Math.sin(t * 71) * knock * 0.05;
  camera.position.y += Math.cos(t * 83) * knock * 0.05;
  camera.up.set(Math.sin((o.roll ?? 0) * RAD), Math.cos((o.roll ?? 0) * RAD), 0);
  camera.fov = o.fov;
  camera.lookAt(target);
  const [x, y] = placed(o);
  camera.setViewOffset(W, H, (0.5 - x) * W, (0.5 - y) * H, W, H);
  camera.updateMatrixWorld();
  aim = camera.position.distanceTo(target);
  lens.uniforms.focus.value = aim;
  // The finished logo is sharp all over.
  lens.uniforms.aperture.value = 0.0011 * (o.blur ?? 0.5) * (1 - ease(t, S.boom + 0.9, S.boom + 2));
  lens.uniforms.maxblur.value = 0.011;
  return t - start;
}
const hits = [
  [seats.sun, 1.3],
  ...seats.planets.map((at) => [at, 0.7]),
  ...seats.ring.map((at) => [at, 0.5]),
  [S.start, 2.4],
  ...services.map((_, i) => [S.services + i * BAR, 0.8]),
  [S.globe, 1.6],
  [S.boom, 4],
  [S.boom + LANDED, 2.6],
];

// ---------------------------------------------------------------- the lens

const target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, target);

/** Blurs what is out of focus. Light painted on glass would confuse its ruler. */
class Lens extends BokehPass {
  render(...args) {
    const shown = onGlass.filter((o) => o.visible);
    const { background } = scene;
    for (const o of shown) o.visible = false;
    scene.background = null; // empty space must measure as far away
    super.render(...args);
    scene.background = background;
    for (const o of shown) o.visible = true;
  }
}
const lens = new Lens(scene, camera, { focus: 10, aperture: 0.0005, maxblur: 0.01 });
solidDepth.value = lens._renderTargetDepth.texture;

/** Lays the free light over the finished picture, sharp and additive. */
class Lights extends Pass {
  constructor() {
    super();
    this.needsSwap = false;
  }
  render(r, write, read) {
    const auto = r.autoClear;
    r.autoClear = false;
    r.setRenderTarget(read);
    r.render(lights, camera);
    r.autoClear = auto;
  }
}
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.7, 0.72, 0.42);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, split: { value: 0 }, flash: { value: 0 }, black: { value: 0 }, time: { value: 0 }, quiet: { value: 0 } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float split; uniform float flash; uniform float black; uniform float time; uniform float quiet;
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main() {
      vec2 c = v - 0.5;
      float r = dot(c, c);
      vec2 s = c * (r * 0.014 + split * 0.03);
      vec3 k = vec3(texture2D(tDiffuse, v + s).r, texture2D(tDiffuse, v).g, texture2D(tDiffuse, v - s).b);
      k *= 1.0 - smoothstep(0.1, 0.7, r) * 0.6;
      ${tall ? 'k *= 1.0 - quiet * 0.86 * (1.0 - smoothstep(0.33, 0.52, 1.0 - v.y));' : ''}
      k = mix(k, vec3(0.86, 0.82, 1.0), flash * (1.0 - r));
      k *= 1.0 - black;
      k += (noise(gl_FragCoord.xy) - 0.5) * 0.014;
      gl_FragColor = vec4(k, 1.0);
    }`,
});
/** A reflection too bright to store turns into a hole with a green halo. This keeps every light within reach. */
const tame = () =>
  new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse;
      float keep(float x) { return isnan(x) || isinf(x) ? 12.0 : clamp(x, 0.0, 12.0); }
      void main() { vec3 k = texture2D(tDiffuse, v).rgb; gl_FragColor = vec4(keep(k.r), keep(k.g), keep(k.b), 1.0); }`,
  });
/** Draws the shot being left, while a wipe passes over it. */
const before = new EffectComposer(renderer, target.clone());
before.renderToScreen = false;
const cut = new ShaderPass(cutShader);
for (const c of [composer, before]) {
  c.addPass(new RenderPass(scene, camera));
  c.addPass(tame());
  c.addPass(lens);
  c.addPass(new Lights());
}
composer.addPass(cut);
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(grade);

// ---------------------------------------------------------------- one moment

const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const TINY = 0.0001;

/** Puts everything where it is at time t. The words keep the film's own time, `clock`. */
function pose(t, clock = t) {
  const opened = ease(t, S.globe - 0.2, S.globe + BAR * 0.5);
  const fallen = ramp(t, S.fall, S.boom - BAR * 0.45) ** 3;
  const beatGlow = Math.exp(-((t / (BAR / 4)) % 1) * 3.2);

  // The parts sleep, then fly home and slam.
  for (const p of parts) {
    const k = slam(ramp(t, p.seatAt - FLIGHT, p.seatAt));
    const [f1, o1, f2, o2] = p.drift;
    p.holder.position.set(
      lerp(p.away.x + Math.sin(t * f1 + o1) * 0.2, p.home.x, k),
      lerp(p.away.y + Math.sin(t * f2 + o2) * 0.2, p.home.y, k),
      lerp(p.away.z, p.home.z, k) + Math.sin(k * Math.PI) * 0.8,
    );
    q1.setFromEuler(p.turn).multiply(q2.setFromEuler(new THREE.Euler(t * f1 * 0.45, t * f2 * 0.5, t * 0.1)));
    p.holder.quaternion.copy(q1).slerp(q2.identity(), k);
  }

  // The machine wakes and picks up speed.
  const w = Math.max(0, t - S.start);
  const spun = w < 1.2 ? (w * w) / 2.4 : w - 0.6;
  const running = ease(t, S.start - 0.1, S.start + 0.5);
  const active = Math.floor((t - S.services) / BAR);
  const stepAt = clamp(active, 0, 5);
  const inside = clamp((t - S.services - stepAt * BAR) / BAR);
  // Each cut lands on the next wheel, already turned to face its words.
  engine.rotation.z = t < S.services ? spun * -0.06 : Math.PI - stepAt * 60 * RAD - (inside - 0.4) * 0.12 - opened * 0.5;
  sunSpin.rotation.z = spun;
  ring.rotation.z = (-spun * TEETH.sun) / TEETH.ring;

  const woken = since(t, S.start, 1.6);
  sunGlass.userData.charge.value = running * 0.25 + woken * 1.6 + since(t, seats.sun, 5) * 1.5;
  ringGlass.userData.charge.value = running * 0.2 + woken * 1.6 + seats.ring.reduce((a, at) => a + since(t, at, 7) * 0.7, 0);

  planets.forEach((p, i) => {
    p.gear.rotation.z = p.angle + Math.PI - TAU / TEETH.planet / 2 - (spun * TEETH.sun) / TEETH.planet;
    p.face.rotation.z = -engine.rotation.z * (t < p.seatAt - 0.2 ? 0 : 1);
    const at = S.services + i * BAR;
    const on = ramp(t, at - 0.1, at);
    const now = on && active === i ? 1 : 0;
    const strike = since(t, at, 3.4);
    p.lit.material.opacity = on;
    p.lit.visible = on > 0;
    p.lit.material.emissiveIntensity = 0.6 + now * 0.35 + strike * 2.4;
    p.icon.material.color.copy(on ? ICE : new THREE.Color('#7f78d8')).multiplyScalar(on ? 1 + strike * 1.5 + now * 0.2 : 0.35 + running * 0.5 + since(t, p.seatAt, 3) * 2);
    p.icon.visible = t > p.seatAt;
    p.clear.userData.charge.value = running * 0.2 + woken * 1.4 + since(t, p.seatAt, 5) * 1.6 + now * 0.35 + strike * 1.6;
    p.group.position.z = now * 0.3 * out(ramp(t, at, at + 0.5));
    p.lines.set(t, (t < S.build ? 1 : 0.55) + now * 0.9 + strike * 2);
    p.swirl.set(t, now * out(ramp(t, at, at + 0.4)));
    const outwards = opened * 6;
    p.holder.position.x += Math.cos(p.angle) * outwards;
    p.holder.position.y += Math.sin(p.angle) * outwards;
    p.holder.scale.setScalar(Math.max(TINY, 1 - opened));
    p.holder.visible = opened < 0.999;
    // The plan of this wheel waits in place while the wheel itself is still away.
    const planned = t < p.seatAt ? engine : p.gear;
    if (p.lines.parent !== planned) planned.add(p.lines);
    p.lines.position.set(planned === engine ? Math.cos(p.angle) * ORBIT : 0, planned === engine ? Math.sin(p.angle) * ORBIT : 0, 0);
    p.lines.rotation.z = planned === engine ? p.angle + Math.PI - TAU / TEETH.planet / 2 : 0;
  });
  sunPlan.set(t, 0.8 + woken * 1.5);
  ringPlan.set(t, 0.8 + woken * 1.5 + opened * 0.3);
  flights.set(t, t > S.build - 1.5 && t < S.start + 1 ? 1 : 0);

  const shrink = Math.max(TINY, 1 - opened);
  sunSpin.scale.setScalar(shrink);
  frame.scale.setScalar(Math.max(TINY, shrink * out(ramp(t, S.build - 0.3, S.build + 0.3))));
  sunSpin.visible = frame.visible = opened < 0.999;

  // The ring tips over and becomes the globe's orbit.
  engine.rotation.x = opened * -68 * RAD;
  engine.rotation.y = opened * 14 * RAD;
  engine.scale.setScalar(Math.max(TINY, 1 - fallen));
  engine.visible = t >= S.gear && fallen < 0.98;
  orbits.rotation.copy(engine.rotation);
  orbits.scale.setScalar(Math.max(TINY, 1 - fallen));
  orbits.set(t, t < S.boom ? running * (1 - fallen) * lerp(0.62, 0.9, opened) + woken : 0);
  rivers.set(t, t < S.boom ? 0 : ease(t, S.boom + LANDED - 0.5, S.boom + LANDED + 0.4) * (0.8 + 0.5 * Math.max(...SURGES.map((at) => since(t, at, 2.2)))));
  volleys.set(t, t < S.boom ? 0 : 1);

  // The idea travels, then sits at the heart of everything.
  const u = travelled(t);
  ideaPath.getPointAt(u, idea.position);
  ideaTrail.set(u, 1 - ease(t, S.plan + 0.2, S.build));
  const asleep = 1 - opened * (1 - fallen);
  const lit = ramp(t, 0.3, 0.55);
  const boom = since(t, S.boom, 1.1);
  const held = t > S.boom ? Math.max(0, 1 - (t - S.boom) / 0.5) : 1;
  core.scale.setScalar(Math.max(TINY, lit * asleep * held * (1 + beatGlow * 0.12) * (t < S.plan ? 0.55 : 1)));
  lamp.intensity = (t < S.build ? 46 : 20) * lit * asleep * held + woken * 60;
  const heart = lit * asleep * held;
  bloomDot.position.copy(idea.position);
  bloomDot.scale.setScalar((t < S.plan ? Math.min(1.5, camera.position.distanceTo(idea.position) * 0.32) : 2.3) + beatGlow * 0.3 + woken * 5 + boom * 11);
  bloomDot.material.opacity = heart * 0.85 + boom * 0.9;
  flare.position.copy(idea.position);
  flareWide.position.copy(idea.position);
  const streak = since(t, 0.3, 2.2) * 0.9 + since(t, S.start, 1.4) * 1.5 + since(t, S.boom, 0.9) * 2;
  flare.scale.set(3 + streak * 16, 0.05 + streak * 0.07, 1);
  flare.material.opacity = clamp(heart * 0.3 + streak);
  flareWide.scale.set(2 + streak * 12, 0.3 + streak * 0.5, 1);
  flareWide.material.opacity = clamp(streak * 0.45);

  gather.set(t, t < S.build + 1 ? 1 : 0);
  collapse.set(t, t > S.fall - 0.2 && t < S.boom ? 1 : 0);
  burst.set(t, t >= S.boom ? 1 : 0);
  const spread = out(ramp(t, S.start, S.start + 1.5));
  wave.visible = spread > 0 && spread < 1;
  wave.material.uniforms.k.value = spread;

  dust.time.value = t;
  dust.power.value = 0.9 * ramp(t, 0.2, 1.6) * (1 - 0.8 * ramp(t, S.boom - BAR * 0.6, S.boom - BAR * 0.4) * (t < S.boom ? 1 : 0));
  dust.push.value = t < S.boom ? -0.75 * fallen : 0.25 * out(ramp(t, S.boom, S.boom + 2)) - 0.1;

  // The world opens out of the heart of the engine.
  const size = opened * (1 - fallen);
  globe.visible = size > 0.02;
  globe.scale.setScalar(Math.max(TINY, size));
  globe.rotation.set(10 * RAD, (-112 + 34 * ramp(t, S.globe, S.fall)) * RAD - (1 - opened) * 2, 0);
  pins.forEach((p, i) => {
    const at = i ? landing(i - 1) + 0.62 : S.globe + BAR * 0.8;
    p.scale.setScalar(Math.max(TINY, out(ramp(t, at, at + 0.3)) * (1 + since(t, at, 4) * 1.6 + beatGlow * 0.25)));
  });
  routes.set(t, 1);
  traffic.set(t, ease(t, landing(5), landing(5) + 0.6));

  haze[0].material.opacity = 0.05 + 0.2 * running + woken * 0.35 + boom * 0.5 + 0.1 * ramp(t, S.plan, S.build);
  haze[1].material.opacity = 0.04 + 0.17 * running + woken * 0.3 + boom * 0.4 + 0.08 * ramp(t, S.plan, S.build);
  if (t > S.boom - BAR * 0.5 && t < S.boom) for (const h of haze) h.material.opacity = 0;
  // Darker air behind the logo lets the letters shine.
  if (t > S.boom) for (const h of haze) h.material.opacity *= lerp(1, 0.6, ease(t, S.boom + 0.4, S.boom + 1.4));

  // For the logo the glows move in behind their own letters: purple left, blue right.
  haze[0].position.set(...(t < S.boom ? [3.4, 1.6] : [-2.4, 0]), -6);
  haze[1].position.set(...(t < S.boom ? [-4.4, -2.4] : [2.4, 0]), -6);

  // Light draws the letters, then the glass fills them.
  logo.visible = t >= S.boom;
  const born = out(ramp(t, S.boom + LANDED - 0.25, S.boom + LANDED + 0.2));
  letters.visible = born > 0;
  letters.scale.set(1, 1, Math.max(TINY, born));
  // The tubes stutter, catch, and then hum along with the music.
  const strike = ramp(t, S.boom + LANDED - 0.32, S.boom + LANDED);
  const stutter = strike > 0 && strike < 1 && Math.sin(t * 61) + Math.sin(t * 97) < 0.35 ? 0.25 : 1;
  neon.power.value = Math.min(1, strike * 6) * lerp(0.6, 1, strike) * stutter * (0.94 + beatGlow * 0.12);
  // Each volley lands at both ends of the letters and races through them to the middle.
  neon.surge.value = Math.min(9, ...SURGES.map((at) => (t > at && t < at + 0.8 ? 3 * (1 - ramp(t, at, at + 0.8)) : 9)));
  neon.power.value *= 1 + 0.35 * Math.max(...SURGES.map((at) => since(t, at, 3)));
  logo.rotation.y = (1 - out(ramp(t, S.boom, S.boom + 3))) * -0.75 + Math.cos((t - S.boom) * 0.62) * -0.36;
  logo.rotation.x = (1 - out(ramp(t, S.boom, S.boom + 3))) * 0.3 + 0.12 * ease(t, S.boom + 0.8, S.boom + 3);
  storm.position.copy(logo.position);
  storm.rotation.copy(logo.rotation);
  storm.set(t - S.boom, 1);
  // Less haze once the letters are whole, so that every tube stays crisp.
  const clear = ease(t, S.boom + LANDED - 0.2, S.boom + LANDED + 0.5);
  bloom.strength = lerp(0.7, 0.34, clear);
  bloom.threshold = lerp(0.42, 0.07, clear);

  setWords(clock);
  const into = setCamera(t);
  frameSize.value.set(W, H);
  grade.uniforms.split.value = Math.exp(-into * 11) * (t > S.build ? 0.4 : 0) + since(t, S.boom, 3) * 1.4 + since(t, S.boom + LANDED, 5) * 0.8 + since(t, S.start, 5);
  grade.uniforms.flash.value = since(t, S.start, 7) * 0.5 + since(t, S.globe, 6) * 0.25 + since(t, S.boom, 4.5) * 0.95 + since(t, S.boom + LANDED, 9) * 0.14;
  grade.uniforms.black.value = 1 - ramp(t, 0, 0.3) + ramp(t, DURATION - 0.7, DURATION - 0.05);
  // Tall frames have no empty side, so the picture itself dims behind the words.
  grade.uniforms.quiet.value = quiet.value;
  grade.uniforms.time.value = (t * 7.3) % 5;

  // The wordmark sits under the letters at the size the real logo gives it.
  const mark = document.getElementById('wordmark');
  const shown = out(ramp(t, S.boom + LANDED + 0.25, S.boom + LANDED + 1.2));
  mark.style.opacity = shown;
  if (shown > 0) {
    const l = v3(-LOGO_WIDTH / 2, LOGO_LIFT, 0).project(camera);
    const r = v3(LOGO_WIDTH / 2, LOGO_LIFT, 0).project(camera);
    const k = (((r.x - l.x) / 2) * W) / 473;
    Object.assign(mark.style, {
      width: `${736 * k}px`,
      height: `${60 * k}px`,
      left: `${((l.x + r.x) / 4 + 0.5) * W - 366.5 * k}px`,
      top: `${(0.5 - l.y / 2) * H + 156 * k}px`,
      filter: `brightness(0) invert(1) blur(${(1 - shown) * 14 * k}px)`,
    });
  }
  document.getElementById('words').style.opacity = 1 - grade.uniforms.black.value;
  if (grade.uniforms.black.value > 0 && t > S.boom) mark.style.opacity = 1 - grade.uniforms.black.value;
}

function draw(t) {
  const old = oldTime(t);
  if (old) pose(old.time, t);
  if (old?.both) {
    before.render();
    cut.uniforms.old.value = before.readBuffer.texture;
  }
  if (!old || old.both) pose(t);
  setCut(cut, t, subject);
  composer.render();
}

await Promise.all(
  ['300 40px "Cormorant Garamond"', 'italic 300 40px "Cormorant Garamond"', '300 40px Jost', '400 40px Jost'].map((f) => document.fonts.load(f)),
);

window.draw = draw;
if (query.has('play')) {
  const start = performance.now();
  const loop = () => {
    draw(((performance.now() - start) / 1000) % DURATION);
    requestAnimationFrame(loop);
  };
  loop();
} else {
  draw(Number(query.get('t') ?? 0));
}
window.ready = true;
