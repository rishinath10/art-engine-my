/**
 * The Art Engine explainer. Every frame is worked out from the time alone, so
 * the film looks the same however slowly the computer draws it.
 *
 *   ?play      watch it in the browser
 *   ?t=12.5    look at one moment
 *
 * render.mjs steps through it to make the video file.
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { __iconNode as refresh } from '../node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs';
import { __iconNode as sparkles } from '../node_modules/lucide-react/dist/esm/icons/sparkles.mjs';
import { __iconNode as palette } from '../node_modules/lucide-react/dist/esm/icons/palette.mjs';
import { __iconNode as compass } from '../node_modules/lucide-react/dist/esm/icons/compass.mjs';
import { __iconNode as cpu } from '../node_modules/lucide-react/dist/esm/icons/cpu.mjs';
import { __iconNode as workflow } from '../node_modules/lucide-react/dist/esm/icons/workflow.mjs';
import { monogram } from '../src/data/monogram.ts';
import { GLOBE_LON_START, GLOBE_STEP, globeRows } from '../src/data/globe.ts';
import { BAR, DURATION, SCENE } from './timing.js';

const services = [
  { name: ['Digital', 'Transformation'], line: 'Ready for what comes next.', icon: refresh },
  { name: ['Agentic AI', 'Solutions'], line: 'AI that takes on real work.', icon: sparkles },
  { name: ['Creative Digital', 'Experiences'], line: 'Websites, apps and branding.', icon: palette },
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
/** Eases in, then settles a touch past the mark, as a part does when it seats. */
const seat = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.72 ? smooth(x / 0.72) * 1.02 : 1 + 0.02 * Math.cos(((x - 0.72) / 0.28) * Math.PI * 0.5) ** 2;
};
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
const stage = document.getElementById('stage');
stage.classList.toggle('tall', tall);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('view'),
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Number(query.get('scale') ?? 1));
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(tall ? 34 : 28, W / H, 0.1, 100);

const PURPLE = new THREE.Color('#6e35c5');
const ROYAL = new THREE.Color('#263f9f');
const WHITE = new THREE.Color('#ffffff');

{
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 * H) / W);
  const g = c.getContext('2d');
  g.fillStyle = '#f8f8fb';
  g.fillRect(0, 0, c.width, c.height);
  const glow = (x, y, r, colour) => {
    const s = Math.max(c.width, c.height);
    const grad = g.createRadialGradient(x * c.width, y * c.height, 0, x * c.width, y * c.height, r * s);
    grad.addColorStop(0, colour);
    grad.addColorStop(1, 'rgba(248,248,251,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
  };
  glow(0.95, 1.05, 0.75, 'rgba(172,152,240,0.62)');
  glow(0.1, 1.15, 0.6, 'rgba(150,178,240,0.5)');
  glow(0.8, -0.1, 0.5, 'rgba(214,204,250,0.55)');
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  scene.background = texture;
}

// A photographer's room: white walls to fill the glass, dark cards to give it
// edges, and two coloured lamps so it carries the brand purple and blue.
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
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: '#c9cbe4', side: THREE.BackSide }),
    ),
  );
  card('#ffffff', 5, 9, 4, -5, 9, 5);
  card('#ffffff', 3.2, 2, 11, 10, 2, 4);
  card('#ffffff', 2.4, 1.2, 10, -10, 0, 3);
  card('#7b3fe0', 2.6, 6, 6, 8, -7, -2);
  card('#2b56d8', 2.6, 6, 7, -9, -5, -3);
  card('#141a3c', 1, 5, 12, 6, 0, -10);
  card('#141a3c', 1, 5, 12, -7, 3, -9);
  card('#1a1f49', 1, 16, 2.5, 0, -11, 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.02).texture;
}

const sun = new THREE.DirectionalLight('#ffffff', 1.6);
sun.position.set(-4, 7, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.radius = 9;
sun.shadow.blurSamples = 16;
sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
scene.add(sun, new THREE.AmbientLight('#ffffff', 0.5));

const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  new THREE.ShadowMaterial({ color: '#3a2f86', opacity: 0.17 }),
);
wall.position.z = -2.2;
wall.receiveShadow = true;
scene.add(wall);

// ---------------------------------------------------------------- materials

/**
 * Clear in the middle and rich at the edges, the way a thick cut piece of glass
 * gathers its colour where you look through the most of it.
 */
function glass(tint, extra = {}) {
  const { edge = 0.95, ...rest } = extra;
  const material = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 0.9,
    ior: 1.48,
    roughness: 0.02,
    attenuationColor: tint,
    attenuationDistance: 8,
    iridescence: 0.7,
    iridescenceIOR: 1.3,
    dispersion: 3,
    envMapIntensity: 1.1,
    ...rest,
  });
  const rim = { value: new THREE.Color(tint).multiplyScalar(0.8) };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rim = rim;
    shader.uniforms.rimPower = { value: edge };
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 rim;\nuniform float rimPower;\nvoid main() {')
      // On the logo the colour runs across the letters, faint in the middle.
      .replace(
        '#include <color_fragment>',
        `#ifdef USE_COLOR
           diffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, 0.5);
         #endif`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float grazing = 1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
         float lift = clamp(dot(totalSpecular, vec3(0.333)), 0.0, 1.0);
         #ifdef USE_COLOR
           vec3 edgeTint = vColor.rgb * 0.62;
           grazing = pow(grazing, 0.5);
         #else
           vec3 edgeTint = rim;
         #endif
         outgoingLight = mix(outgoingLight, edgeTint, pow(grazing, 1.7) * rimPower * (1.0 - lift * 0.45));
         #include <opaque_fragment>`,
      );
  };
  return material;
}
const silver = new THREE.MeshStandardMaterial({ color: '#dfe1f1', metalness: 1, roughness: 0.2 });
const ink = new THREE.MeshStandardMaterial({ color: '#4a37b0', metalness: 0.55, roughness: 0.25 });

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

/** The drifting pieces stay on the picture's side of the frame. */
function clearOfWords(p) {
  if (tall) return p.set(p.x * 0.6, p.y * 0.62 - 1, p.z);
  return p.set(p.x * 0.6 + 0.9, p.y * 0.86, p.z);
}

/** Everything that flies in: where it belongs, where it drifts, and when it seats. */
const parts = [];
function part(object, parent, home, seatAt, options = {}) {
  const holder = new THREE.Group();
  holder.add(object);
  parent.add(holder);
  const side = options.side ?? rnd(0, TAU);
  const far = rnd(2.6, 5.4);
  parts.push({
    holder,
    home: new THREE.Vector3(...home),
    away: clearOfWords(new THREE.Vector3(Math.cos(side) * far, Math.sin(side) * far * (tall ? 1 : 0.8), rnd(-1.4, 2.2))),
    turn: new THREE.Euler(rnd(-1.3, 1.3), rnd(-1.3, 1.3), rnd(-2, 2)),
    drift: [rnd(0.25, 0.5), rnd(0, TAU), rnd(0.25, 0.5), rnd(0, TAU)],
    seatAt,
    small: options.small ?? 1,
  });
  object.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return holder;
}

const beat = BAR / 4;
const seatBeat = (n) => SCENE.build + BAR * 0.5 + n * beat;

// The centre wheel.
const sunWheel = new THREE.Mesh(
  dome(solid(wheel(TEETH.sun, 0.62, { count: 6, r: 0.19, at: 1.02 }), 0.5, 0.05), 0.5),
  glass('#7a48e8'),
);
part(sunWheel, engine, [0, 0, 0], seatBeat(1), { side: 2.4 });

// The outer ring, in six pieces.
const ring = new THREE.Group();
engine.add(ring);
const ringGlass = glass('#3560f0');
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
  const middle = [Math.cos((a0 + a1) / 2) * 3.4, Math.sin((a0 + a1) / 2) * 3.4, 0];
  g.translate(-middle[0], -middle[1], 0);
  part(new THREE.Mesh(g, ringGlass), ring, middle, seatBeat(8 + i), { side: (a0 + a1) / 2 });
}

// Silver rims either side of the ring, and the frame that holds the axles.
const rimGeometry = new THREE.TorusGeometry(3.98, 0.035, 12, 160).toNonIndexed();
const rim = new THREE.Mesh(rimGeometry, ink);
rim.position.z = 0.12;
rim.castShadow = true;
engine.add(rim);
const frame = new THREE.Group();
frame.add(new THREE.Mesh(new THREE.TorusGeometry(ORBIT, 0.03, 10, 120), silver));
for (let i = 0; i < 6; i++) {
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, ORBIT, 12), silver);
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

const lensGradient = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(30, 20, 226, 236);
  grad.addColorStop(0, '#8b4fe6');
  grad.addColorStop(0.5, '#5b3bc4');
  grad.addColorStop(1, '#2547b4');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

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
  const gear = new THREE.Mesh(planetShape, glass(i % 2 ? '#3a66f0' : '#8a4cf4'));
  const face = new THREE.Group();
  face.position.z = 0.27;
  const plain = new THREE.Mesh(
    discGeometry(0.56, 0.14),
    new THREE.MeshPhysicalMaterial({ color: '#cdc9ea', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  );
  const lit = new THREE.Mesh(
    discGeometry(0.565, 0.145),
    new THREE.MeshPhysicalMaterial({
      map: lensGradient,
      emissiveMap: lensGradient,
      emissive: '#ffffff',
      emissiveIntensity: 0.28,
      roughness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0,
    }),
  );
  const icon = new THREE.Mesh(
    iconGeometry(service.icon, 0.56),
    new THREE.MeshBasicMaterial({ color: PURPLE.clone(), side: THREE.DoubleSide }),
  );
  icon.position.z = 0.085;
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 0.63, 80),
    new THREE.MeshBasicMaterial({ color: '#7a45d8', transparent: true, opacity: 0 }),
  );
  face.add(plain, lit, icon, halo);
  group.add(gear, face);
  const holder = part(group, engine, [Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0], seatBeat(2 + i), {
    side: angle + 0.35,
  });
  return { angle, group, gear, face, lit, icon, halo, holder, seatAt: seatBeat(2 + i) };
});

// Loose glass that belongs to no machine: it clears away as the engine forms.
const loose = Array.from({ length: 16 }, (_, i) => {
  const shape = [
    () => new THREE.IcosahedronGeometry(rnd(0.12, 0.3), 0),
    () => new THREE.CylinderGeometry(0.09, 0.09, rnd(0.5, 1.1), 28),
    () => new THREE.SphereGeometry(rnd(0.1, 0.24), 36, 24),
    () => new THREE.CylinderGeometry(0.26, 0.26, 0.5, 3),
  ][i % 4]();
  const mesh = new THREE.Mesh(shape, i % 5 === 2 ? silver : glass(i % 2 ? '#4674f4' : '#9356f6'));
  mesh.castShadow = true;
  scene.add(mesh);
  const a = (i / 16) * TAU + rnd(-0.2, 0.2);
  const d = rnd(2.2, 5.6);
  return {
    mesh,
    at: clearOfWords(new THREE.Vector3(Math.cos(a) * d, Math.sin(a) * d * (tall ? 1 : 0.8), rnd(-1, 2.4))),
    spin: [rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(0, TAU)],
    drift: [rnd(0.25, 0.5), rnd(0, TAU)],
  };
});

// ---------------------------------------------------------------- the idea

/** The spark: one small light that starts everything and becomes everything. */
const idea = new THREE.Group();
const core = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 64, 48),
  new THREE.MeshPhysicalMaterial({
    color: '#6a3bd0',
    emissive: '#5a35d8',
    emissiveIntensity: 0.55,
    roughness: 0.08,
    clearcoat: 1,
    iridescence: 0.7,
  }),
);
const softDot = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(124,80,240,0.75)');
  grad.addColorStop(0.35, 'rgba(110,90,240,0.26)');
  grad.addColorStop(1, 'rgba(110,110,240,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, transparent: true, depthWrite: false }));
glow.scale.setScalar(2);
idea.add(core, glow);
scene.add(idea);

const ideaPath = new THREE.CatmullRomCurve3(
  (tall
    ? [[5, 1.2, 1.6], [2.2, 1.9, 2], [-1.6, 1.4, 1.9], [-1.4, -1.5, 1.6], [0.9, -1.7, 1.2], [0, 0, 0.1]]
    : [[-9, 3.6, 1.8], [-3.4, 2.9, 2.2], [1.4, 2.1, 2.3], [2.4, -0.6, 2], [-0.4, -1.5, 1.6], [0, 0, 0.1]]
  ).map((p) => new THREE.Vector3(...p)),
);
/** The line it draws behind itself, like the first stroke of a pen. */
const strokeGeometry = new THREE.TubeGeometry(ideaPath, 400, 0.016, 8);
{
  const n = strokeGeometry.attributes.position.count;
  const colours = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) c.lerpColors(ROYAL, PURPLE, Math.floor(i / 9) / 400).toArray(colours, i * 3);
  strokeGeometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
}
const stroke = new THREE.Mesh(strokeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
scene.add(stroke);

/** The bead that carries light from the centre out to each service. */
const bead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshBasicMaterial({ color: '#6a35e0' }));
engine.add(bead);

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
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(GLOBE * 0.985, 96, 64),
  new THREE.MeshPhysicalMaterial({
    color: '#e9e6fb',
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 0.5,
    sheen: 1,
    sheenColor: '#8f7cf0',
  }),
);
ball.castShadow = true;
globe.add(ball);
{
  // Every other dot of the site's own map is plenty at this size.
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
  const dots = (points, r, colour) => {
    const mesh = new THREE.InstancedMesh(
      new THREE.CircleGeometry(r, 8),
      new THREE.MeshBasicMaterial({ color: colour }),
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
  dots(land, 0.0165, '#8f86d6');
  dots(served, 0.0135, '#4a22b8');
}
const HOME = [101.69, 3.14];
const abroad = [[103.82, 1.35], [106.85, -6.21], [79.86, 6.93], [77.21, 28.61], [51.53, 25.29]];
const pin = (at, r) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), ink);
  m.position.copy(place(at[0], at[1], GLOBE * 1.005));
  globe.add(m);
  return m;
};
const homePin = pin(HOME, 0.06);
const routes = abroad.map((to) => {
  const a = place(...HOME, 1);
  const b = place(...to, 1);
  const angle = a.angleTo(b);
  const points = Array.from({ length: 41 }, (_, i) => {
    const k = i / 40;
    const v = a
      .clone()
      .multiplyScalar(Math.sin((1 - k) * angle))
      .addScaledVector(b, Math.sin(k * angle))
      .normalize();
    return v.multiplyScalar(GLOBE * (1.005 + Math.sin(k * Math.PI) * (0.03 + angle * 0.2)));
  });
  const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.013, 8);
  const line = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#6a2fd6' }));
  globe.add(line);
  return { line, geometry, pin: pin(to, 0.045) };
});

// ---------------------------------------------------------------- the logo

/**
 * Rounds the flat letters like poured glass: each point rises by how far it is
 * from the nearest edge, and the slope of that rise becomes a normal map.
 */
function pillow() {
  const w = 1532;
  const h = Math.round((w * monogram.height) / monogram.width);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(w / monogram.width, w / monogram.width);
  g.fill(new Path2D(monogram.path));
  const mask = g.getImageData(0, 0, w, h).data;
  // Exact distance to the edge, a row pass then a column pass.
  const far = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = mask[i * 4 + 3] > 127 ? far : 0;
  const pass = (n, at) => {
    const f = new Float32Array(n);
    const v = new Int32Array(n);
    const z = new Float32Array(n + 1);
    for (let i = 0; i < n; i++) f[i] = d[at(i)];
    let k = 0;
    z[0] = -Infinity;
    z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      } while (s <= z[k] && --k >= 0);
      v[++k] = q;
      z[k] = s;
      z[k + 1] = Infinity;
    }
    for (let q = 0, j = 0; q < n; q++) {
      while (z[j + 1] < q) j++;
      d[at(q)] = (q - v[j]) ** 2 + f[v[j]];
    }
  };
  for (let y = 0; y < h; y++) pass(w, (i) => y * w + i);
  for (let x = 0; x < w; x++) pass(h, (i) => i * w + x);
  const round = 58;
  let rise = d.map((v) => {
    const e = 1 - Math.min(Math.sqrt(v), round) / round;
    return round * Math.sqrt(1 - e * e);
  });
  for (let n = 0; n < 3; n++) {
    const soft = new Float32Array(rise);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        soft[i] = (rise[i] * 2 + rise[i - 1] + rise[i + 1] + rise[i - w] + rise[i + w]) / 6;
      }
    }
    rise = soft;
  }
  const map = new Uint8Array(w * h * 4);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const nx = clamp((rise[i - 1] - rise[i + 1]) / 2, -1.6, 1.6);
      const ny = clamp((rise[i - w] - rise[i + w]) / 2, -1.6, 1.6);
      const l = Math.hypot(nx, ny, 1);
      map.set([(nx / l) * 127 + 128, (ny / l) * 127 + 128, (1 / l) * 127 + 128, 255], i * 4);
    }
  }
  const t = new THREE.DataTexture(map, w, h);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const logo = new THREE.Group();
scene.add(logo);
const LOGO_WIDTH = 4.4;
{
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${monogram.path}"/></svg>`,
  );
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
    depth: 200,
    bevelSize: 14,
    bevelOffset: -10,
    bevelThickness: 40,
    bevelSegments: 5,
    curveSegments: 14,
  });
  g.translate(-monogram.width / 2, -monogram.height / 2, -100);
  // Lay the pillow map flat across the front of the letters.
  for (let i = 0, at = g.attributes.position, uv = g.attributes.uv; i < uv.count; i++) {
    uv.setXY(i, at.getX(i) / monogram.width + 0.5, at.getY(i) / monogram.height + 0.5);
  }
  g.scale(k, k, k);
  const p = g.attributes.position;
  const colours = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const left = new THREE.Color('#a24dff');
  const right = new THREE.Color('#2f62f0');
  for (let i = 0; i < p.count; i++) {
    c.lerpColors(left, right, smooth(clamp(p.getX(i) / LOGO_WIDTH + 0.45))).toArray(colours, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const mesh = new THREE.Mesh(
    g,
    glass('#8a6cf4', {
      vertexColors: true,
      normalMap: pillow(),
      thickness: 0.8,
      dispersion: 5,
      envMapIntensity: 1.3,
      edge: 1,
    }),
  );
  mesh.castShadow = true;
  logo.add(mesh);
}

// ---------------------------------------------------------------- the words

const words = document.getElementById('words');
const cues = [];
const split = (text) => text.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
function cue(from, to, html, className = '') {
  const el = document.createElement('div');
  el.className = `cue ${className}`;
  el.innerHTML = html;
  words.append(el);
  cues.push({ el, from, to, bits: [...el.querySelectorAll('.w')] });
}
cue(SCENE.idea + 1.3, SCENE.build - 0.5, `<h1>${split('Every business')}<br>${split('starts with')}<br><i>${split('an idea.')}</i></h1>`);
cue(SCENE.build + 0.7, SCENE.build + BAR * 3 - 0.3, `<h1>${split('We bring art')}<br>${split('and engineering')}<br><i>${split('together.')}</i></h1>`);
cue(SCENE.build + BAR * 3 + 0.3, SCENE.services - 0.25, `<h1>${split('Six services.')}<br><i>${split('One engine.')}</i></h1>`);
services.forEach((s, i) => {
  const at = SCENE.services + i * BAR;
  cue(at + 0.1, at + BAR - 0.3, `<h2>${split(s.name[0])}<br>${split(s.name[1])}</h2><p>${split(s.line)}</p>`);
});
{
  const fact = (value, label) => `<div class="w"><b>${value}</b><span>${label}</span></div>`;
  cue(
    SCENE.globe + 1.1,
    SCENE.logo - 0.5,
    `<div class="facts">${fact('2018', 'working since')}${fact('1000+', 'projects delivered')}${fact('100+', 'clients served')}${fact('6', 'countries')}</div>
     <div class="places">${split('Malaysia, Singapore, Indonesia,')}<br>${split('Sri Lanka, India, Qatar')}</div>`,
  );
  cues.at(-1).stagger = BAR / 4;
}
cue(SCENE.logo + BAR * 1.6, 999, `<h2>${split('Different ideas,')}${tall ? '<br>' : ' '}<i>${split('brighter tomorrows.')}</i></h2><p>${split('artenginemy.com')}</p>`, 'end');

function setWords(t) {
  for (const { el, from, to, bits, stagger = 0.085 } of cues) {
    const on = t >= from && t < to + 0.4;
    el.style.visibility = on ? 'visible' : 'hidden';
    if (!on) continue;
    const leave = ramp(t, to, to + 0.4) ** 2;
    bits.forEach((bit, i) => {
      // The list of countries follows the figures quickly, one word at a time.
      const delay = stagger > 0.2 ? (i < 4 ? i * stagger : 4 * stagger + (i - 4) * 0.16) : i * stagger;
      const k = out(ramp(t, from + delay, from + delay + 0.85));
      bit.style.opacity = k * (1 - leave);
      bit.style.transform = `translateY(${(1 - k) * 0.42 - leave * 0.18}em)`;
    });
  }
}

// ---------------------------------------------------------------- the camera

/**
 * Framing at a moment: how far back, from which side, and where on the frame
 * the subject sits. The words always get the space this leaves.
 */
const side = tall ? { x: 0.5, y: 0.66 } : { x: 0.7, y: 0.5 };
const shots = [
  // t, distance, yaw, pitch, x, y
  [0, tall ? 19 : 16, -18, 8, side.x, side.y],
  [SCENE.build, tall ? 19 : 15.5, 4, 4, side.x, side.y],
  [SCENE.build + BAR * 2, tall ? 20.5 : 17, 24, 8, side.x, side.y],
  [SCENE.services - BAR * 0.6, tall ? 21 : 17.5, -14, 6, side.x, side.y],
  [SCENE.services + BAR * 0.3, tall ? 14.5 : 11, -20, 7, tall ? 0.5 : 0.89, tall ? 0.83 : 0.5],
  [SCENE.services + BAR * 3, tall ? 13.5 : 10.4, -30, -6, tall ? 0.5 : 0.89, tall ? 0.83 : 0.5],
  [SCENE.globe - BAR * 0.5, tall ? 14.5 : 11, -14, 9, tall ? 0.5 : 0.89, tall ? 0.83 : 0.5],
  [SCENE.globe + BAR * 0.6, tall ? 19 : 16.5, 10, 11, tall ? 0.5 : 0.72, tall ? 0.7 : 0.5],
  [SCENE.logo - BAR * 0.5, tall ? 18 : 15.4, -8, 8, tall ? 0.5 : 0.72, tall ? 0.7 : 0.5],
  [SCENE.logo + BAR * 0.7, tall ? 24 : 13, 26, 5, 0.5, tall ? 0.42 : 0.38],
  [SCENE.logo + BAR * 2, tall ? 23 : 12.4, 0, 0, 0.5, tall ? 0.42 : 0.38],
  [DURATION, tall ? 22 : 11.8, 0, 0, 0.5, tall ? 0.42 : 0.38],
];
/** Smooth through every shot without stopping at each one. */
function shotAt(t) {
  const last = shots.length - 1;
  let i = 0;
  while (i < last - 1 && t >= shots[i + 1][0]) i++;
  const [a, b] = [shots[i], shots[i + 1]];
  const h = b[0] - a[0];
  const k = clamp((t - a[0]) / h);
  const slope = (j, c) => {
    if (j <= 0 || j >= last) return 0;
    const [p, q, r] = [shots[j - 1], shots[j], shots[j + 1]];
    const s1 = (q[c] - p[c]) / (q[0] - p[0]);
    const s2 = (r[c] - q[c]) / (r[0] - q[0]);
    // Level off at a turning point, so the framing never overshoots.
    return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2);
  };
  return [1, 2, 3, 4, 5].map((c) => {
    const k2 = k * k;
    const k3 = k2 * k;
    return (
      (2 * k3 - 3 * k2 + 1) * a[c] +
      (k3 - 2 * k2 + k) * h * slope(i, c) +
      (3 * k2 - 2 * k3) * b[c] +
      (k3 - k2) * h * slope(i + 1, c)
    );
  });
}
function setCamera(t) {
  const [distance, yaw, pitch, x, y] = shotAt(t);
  camera.position.set(
    Math.sin(yaw * RAD) * Math.cos(pitch * RAD) * distance,
    Math.sin(pitch * RAD) * distance,
    Math.cos(yaw * RAD) * Math.cos(pitch * RAD) * distance,
  );
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(W, H, (0.5 - x) * W, (0.5 - y) * H, W, H);
  camera.updateMatrixWorld();
}

// ---------------------------------------------------------------- one moment

const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const reveal = (geometry, segments, sides, from, to) => {
  const per = sides * 6;
  const a = Math.floor(clamp(from) * segments) * per;
  geometry.setDrawRange(a, Math.max(0, Math.floor(clamp(to) * segments) * per - a));
};

/** Which side of the frame the lit service faces: the words. */
const facing = tall ? 90 * RAD : 180 * RAD;

function draw(t) {
  const S = SCENE;
  const leave = ease(t, S.globe - 0.35, S.globe + BAR * 0.75);
  const fold = ease(t, S.logo - 0.5, S.logo + BAR * 0.55);

  // The parts drift, then seat one by one on the beat.
  for (const p of parts) {
    const k = seat(ramp(t, p.seatAt - 1.7, p.seatAt));
    const [f1, o1, f2, o2] = p.drift;
    const entry = (1 - out(ramp(t, 0, 4))) * 6;
    p.holder.position.set(
      lerp(p.away.x + Math.sin(t * f1 + o1) * 0.25 + (tall ? 0 : entry), p.home.x, k),
      lerp(p.away.y + Math.sin(t * f2 + o2) * 0.25 - (tall ? entry : 0), p.home.y, k),
      lerp(p.away.z, p.home.z, k) + Math.sin(k * Math.PI) * 0.9,
    );
    q1.setFromEuler(p.turn).multiply(q2.setFromEuler(new THREE.Euler(t * f1 * 0.5, t * f2 * 0.6, t * 0.12)));
    p.holder.quaternion.copy(q1).slerp(q2.identity(), k);
  }
  for (const l of loose) {
    const gone = ease(t, S.build + 0.4, S.build + BAR * 1.7);
    const entry = (1 - out(ramp(t, 0, 4))) * 7;
    l.mesh.position.copy(l.at).multiplyScalar(1 + gone * 0.8);
    l.mesh.position[tall ? 'y' : 'x'] += tall ? -entry : entry;
    l.mesh.position.y += Math.sin(t * l.drift[0] + l.drift[1]) * 0.22;
    l.mesh.rotation.set(l.spin[0] * t + l.spin[2], l.spin[1] * t, l.spin[2]);
    l.mesh.scale.setScalar(1 - gone);
    l.mesh.visible = gone < 0.999;
  }

  // The engine starts, then steps round to bring each service to the words.
  const running = S.build + BAR * 3;
  const spun = t < running ? 0 : t < running + 1.6 ? ((t - running) ** 2 / 3.2) * 0.9 : (t - running - 0.8) * 0.9;
  let step = 0;
  for (let i = 1; i < 6; i++) step += ease(t, S.services + i * BAR - 0.42, S.services + i * BAR + 0.34);
  const arrive = ease(t, S.services - BAR * 0.7, S.services + 0.25);
  const turned = arrive * (facing) - step * 60 * RAD;
  engine.rotation.z = turned + leave * -0.5;

  sunWheel.rotation.z = spun;
  ring.rotation.z = (-spun * TEETH.sun) / TEETH.ring;
  planets.forEach((p, i) => {
    p.gear.rotation.z = p.angle + Math.PI - TAU / TEETH.planet / 2 - (spun * TEETH.sun) / TEETH.planet;
    p.face.rotation.z = -engine.rotation.z * seat(ramp(t, S.build, S.services));
    const at = S.services + i * BAR;
    const on = ease(t, at - 0.1, at + 0.3);
    const now = on * (1 - ease(t, at + BAR - 0.1, at + BAR + 0.35));
    p.lit.material.opacity = on;
    p.lit.visible = on > 0.001;
    p.icon.material.color.lerpColors(PURPLE, WHITE, on);
    p.icon.scale.setScalar(Math.max(0.0001, seat(ramp(t, p.seatAt - 0.05, p.seatAt + 0.45))));
    p.halo.material.opacity = now * 0.9;
    p.halo.scale.setScalar(1 + 0.16 * out(ramp(t, at - 0.1, at + 0.7)));
    p.group.position.z = now * 0.5;
    p.group.scale.setScalar(1 + now * 0.1);
    const outwards = leave * 5;
    p.holder.position.x += Math.cos(p.angle) * outwards;
    p.holder.position.y += Math.sin(p.angle) * outwards;
    p.holder.scale.setScalar(Math.max(0.0001, 1 - leave));
    p.holder.visible = leave < 0.999;
  });
  {
    // Light runs out along an arm just before each service wakes.
    const i = clamp(Math.floor((t - S.services + 0.75) / BAR), 0, 5);
    const k = ramp(t, S.services + i * BAR - 0.75, S.services + i * BAR);
    bead.visible = k > 0 && k < 1;
    bead.position.set(Math.cos(i * 60 * RAD) * ORBIT * smooth(k), Math.sin(i * 60 * RAD) * ORBIT * smooth(k), 0.42);
  }
  const shrink = Math.max(0.0001, 1 - leave);
  sunWheel.scale.setScalar(shrink);
  frame.scale.setScalar(shrink * Math.max(0.0001, seat(ramp(t, seatBeat(-1), seatBeat(1)))));
  sunWheel.visible = frame.visible = leave < 0.999;
  // The silver rim is drawn round last, like closing a circle.
  rimGeometry.setDrawRange(0, Math.floor(160 * smooth(ramp(t, seatBeat(11), seatBeat(15)))) * 6);
  wall.material.opacity = lerp(0.1, 0.17, ease(t, S.build, S.build + BAR * 3)) - 0.14 * ease(t, S.logo, S.logo + BAR);

  // The ring stays, tips over, and becomes the globe's orbit; then folds away.
  engine.rotation.x = leave * -68 * RAD;
  engine.rotation.y = leave * 14 * RAD;
  engine.scale.setScalar(Math.max(0.0001, 1 - fold));
  engine.visible = fold < 0.999;

  // The idea: it draws its line, takes its place, and keeps time from there.
  const travel = smooth(ramp(t, 0.2, S.build + BAR * 0.35)) * 0.4 + ramp(t, 0.2, S.build + BAR * 0.35) * 0.6;
  ideaPath.getPointAt(clamp(travel), idea.position);
  reveal(strokeGeometry, 400, 8, lerp(travel - 0.55, 1, ease(t, S.build - 1.5, S.build + BAR * 0.5)), travel);
  stroke.visible = travel < 1 || t < S.build + BAR;
  const pulse = Math.exp(-(((t / beat) % 2) + 0) * 2.2);
  const grown = ease(t, S.globe - 0.3, S.globe + BAR * 0.6);
  const spark = ease(t, S.logo - 0.4, S.logo + BAR * 0.45);
  const burst = ease(t, S.logo + BAR * 0.45, S.logo + BAR * 0.95);
  core.scale.setScalar((1 + pulse * 0.06) * Math.max(0.0001, grown > 0.6 && spark < 0.4 ? 0.0001 : 1 - burst));
  glow.scale.setScalar(lerp(2 + pulse * 0.25, 6.5, grown * (1 - spark)) * (1 + burst * 3));
  glow.material.opacity = (1 - burst) * lerp(1, 0.35, grown * (1 - spark));
  glow.position.z = grown > 0.5 && spark < 0.5 ? -2.4 : 0;
  idea.visible = burst < 0.999;

  // The globe grows out of that same light.
  const size = grown * (1 - spark);
  globe.visible = size > 0.02;
  globe.scale.setScalar(Math.max(0.0001, size));
  globe.rotation.set(8 * RAD, (-108 + 34 * ramp(t, S.globe, S.logo)) * RAD - (1 - grown) * 1.8, 0);
  homePin.scale.setScalar(1 + pulse * 0.3);
  routes.forEach((r, i) => {
    const at = S.globe + BAR * (1 + i * 0.36);
    const k = smooth(ramp(t, at, at + 0.9));
    reveal(r.geometry, 80, 8, 0, k);
    r.line.visible = k > 0;
    const landed = ramp(t, at + 0.75, at + 1.05);
    r.pin.scale.setScalar(Math.max(0.0001, landed + Math.sin(landed * Math.PI) * 0.6));
  });

  // And all of it folds into the logo.
  const born = out(ramp(t, S.logo + BAR * 0.5, S.logo + BAR * 1.35));
  logo.visible = born > 0;
  logo.scale.setScalar(Math.max(0.0001, born));
  logo.rotation.set(
    (1 - born) * 0.7,
    (1 - ease(t, S.logo + BAR * 0.5, S.logo + BAR * 2)) * -2.1 + Math.sin((t - S.logo - BAR * 2) * 0.9) * 0.12 * ramp(t, S.logo + BAR * 2, S.logo + BAR * 2.8),
    0,
  );

  setCamera(t);

  // The wordmark sits under the letters at the size the real logo gives it.
  const mark = document.getElementById('wordmark');
  const shown = out(ramp(t, S.logo + BAR * 1.45, S.logo + BAR * 2));
  mark.style.opacity = shown;
  if (shown > 0) {
    const l = new THREE.Vector3(-LOGO_WIDTH / 2, 0, 0).project(camera);
    const r = new THREE.Vector3(LOGO_WIDTH / 2, 0, 0).project(camera);
    const letters = ((r.x - l.x) / 2) * W;
    const k = letters / 473;
    const centreX = ((l.x + r.x) / 4 + 0.5) * W;
    const centreY = (0.5 - l.y / 2) * H;
    Object.assign(mark.style, {
      width: `${736 * k}px`,
      height: `${60 * k}px`,
      left: `${centreX - 366.5 * k}px`,
      top: `${centreY + (140 + 16) * k + (1 - shown) * 12 * k}px`,
    });
  }

  setWords(t);
  renderer.render(scene, camera);
}

await document.fonts.load('300 40px "Cormorant Garamond"');
await document.fonts.load('italic 300 40px "Cormorant Garamond"');
await document.fonts.load('300 40px Jost');
await document.fonts.load('400 40px Jost');

window.draw = draw;
window.DURATION = DURATION;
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
