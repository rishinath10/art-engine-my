/** The scene on the About page. */
import { LILAC, MILK, SKY, TAU, VIOLET, clamp, ease, lerp } from './stage.js';

/** Kuala Lumpur in a single line: KL Tower, the twin towers and their bridge, Merdeka 118. */
const LINE = [
  [-1.42, -0.8], [-1.24, -0.8], [-1.24, -0.42], [-1.08, -0.42], [-1.08, -0.62], [-0.94, -0.62],
  [-0.9, 0.12], [-1.0, 0.24], [-0.96, 0.36], [-0.88, 0.4], [-0.86, 0.78], [-0.84, 0.4], [-0.76, 0.36], [-0.72, 0.24], [-0.82, 0.12],
  [-0.78, -0.5], [-0.62, -0.5], [-0.62, -0.18], [-0.46, -0.18], [-0.46, -0.55],
  [-0.36, -0.55], [-0.36, 0.34], [-0.31, 0.34], [-0.31, 0.6], [-0.26, 0.6], [-0.26, 0.76], [-0.215, 1.06], [-0.17, 0.76], [-0.17, 0.6], [-0.12, 0.6], [-0.12, 0.34], [-0.07, 0.34],
  [-0.07, 0], [0.13, 0],
  [0.13, 0.34], [0.18, 0.34], [0.18, 0.6], [0.23, 0.6], [0.23, 0.76], [0.275, 1.06], [0.32, 0.76], [0.32, 0.6], [0.37, 0.6], [0.37, 0.34], [0.42, 0.34], [0.42, -0.45],
  [0.56, -0.45], [0.56, -0.12], [0.7, -0.02], [0.7, -0.6], [0.82, -0.6],
  [0.84, 0.1], [0.92, 0.5], [0.98, 0.95], [1.04, 0.5], [1.12, 0.1], [1.12, -0.5],
  [1.24, -0.5], [1.24, -0.28], [1.34, -0.28], [1.34, -0.8], [1.42, -0.8],
];
const WINDOWS = [[-1.16, -0.55], [-0.86, -0.1], [-0.88, 0.25], [-0.54, -0.32], [-0.26, 0.2], [-0.17, 0.42], [-0.26, -0.2], [-0.16, -0.4], [0.23, 0.2], [0.32, 0.42], [0.23, -0.2], [0.33, -0.36], [0.63, -0.25], [0.98, 0.2], [0.94, -0.1], [1.03, -0.3], [1.29, -0.42]];

/** The art engine: gears turn, and a robot arm paints the city in light. */
function engine(s) {
  const { THREE } = s;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  s.island(4.8, 4.8, Math.PI / 4);

  // ---------------------------------------------------------------- gears
  const PITCH = 0.13;
  /** Teeth that pass in one film. Every wheel then looks just as it did at the start. */
  const TEETH = 6;
  function wheel(n, holes, colour) {
    const r = (n * PITCH) / 2;
    const shape = new THREE.Shape();
    for (let i = 0; i < n; i++) {
      const at = (a, d) => [Math.cos(((i + a) / n) * TAU) * (r + d), Math.sin(((i + a) / n) * TAU) * (r + d)];
      for (const [a, d] of [[-0.3, -0.08], [-0.15, 0.07], [0.15, 0.07], [0.3, -0.08]]) shape[i || a > -0.3 ? 'lineTo' : 'moveTo'](...at(a, d));
    }
    const [inner, outer] = [r * 0.34, r - 0.2];
    for (let i = 0; i < holes; i++) {
      const [a, b] = [(i / holes) * TAU + 0.12, ((i + 1) / holes) * TAU - 0.12];
      shape.holes.push(new THREE.Path().absarc(0, 0, outer, a, b, false).absarc(0, 0, inner, b - 0.12, a + 0.12, true));
    }
    const g = s.group();
    s.add(new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -0.09), s.solid(colour, { glow: 0.16 }), 0, 0, 0, g);
    s.add(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.32, 32).rotateX(Math.PI / 2), s.solid(MILK, { glow: 0.1 }), 0, 0, 0, g);
    s.add(new THREE.TorusGeometry(r * 0.27, 0.018, 8, 48), s.neon(2), 0, 0, 0.12, g);
    return g;
  }
  const HUB = [-0.3, 1.52, -0.85];
  const hub = wheel(20, 10, '#7f6cf0');
  hub.position.set(...HUB);
  const mates = [[15, 5, -0.2, '#4f6ff5'], [10, 5, Math.PI + 0.4, VIOLET], [15, 5, 1.02, '#a996ff']].map(([n, holes, a, colour]) => {
    const g = wheel(n, holes, colour);
    const d = ((20 + n) * PITCH) / 2;
    g.position.set(HUB[0] + Math.cos(a) * d, HUB[1] + Math.sin(a) * d, HUB[2]);
    // turned so that its gap meets the big wheel's tooth
    return { g, n, from: a + Math.PI + Math.PI / n + (a * 20) / n };
  });
  s.halo('#5a3cff', 5, 0.4, 0, 1.4, -1.6);

  // ---------------------------------------------------------------- easel
  const wood = s.solid('#b9abff', { glow: 0.08 });
  const bar = (a, b, w, material = wood) => {
    const m = s.add(s.box(w, a.distanceTo(b), w, 0.03), material);
    m.position.copy(a).lerp(b, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  for (const x of [-1, 1]) bar(V(x * 1.25, 0.02, 0.42), V(x * 0.22, 5.05, -0.32), 0.13);
  bar(V(0, 0.02, -1.7), V(0, 4.9, -0.4), 0.11);
  bar(V(0, 4.3, -0.3), V(0, 5.45, -0.36), 0.15);
  s.add(s.box(3.1, 0.12, 0.34, 0.05), wood, 0, 1.68, 0.26);
  s.add(s.box(0.42, 0.16, 0.26, 0.05), wood, 0, 4.44, -0.02);

  const canvas = s.group(0, 3.06, 0.14);
  canvas.rotation.x = -0.09;
  const [W, H] = [3.3, 2.62];
  s.add(s.box(W, H, 0.07, 0.035), s.glass('#6a56d8', { clear: 0.72, glow: 0.05, roughness: 0.34, thickness: 0.3 }), 0, 0, 0, canvas);
  s.add(s.tube(s.plate(W, H, 0.08).getSpacedPoints(160).slice(0, -1).map((p) => [p.x, p.y, 0.03]), 0.016, true), s.neon(1.6), 0, 0, 0, canvas);

  // ---------------------------------------------------------------- the painting
  const SCALE = 1.04;
  const corners = LINE.map(([x, y]) => V(x * SCALE, (y - 0.1) * SCALE, 0.07));
  const soft = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const [a, p, b] = [corners[i - 1], corners[i], corners[i + 1]];
    const cut = (to) => p.clone().lerp(to, Math.min(0.45, 0.028 / p.distanceTo(to)));
    soft.push(...new THREE.QuadraticBezierCurve3(cut(a), p, cut(b)).getPoints(4));
  }
  soft.push(corners.at(-1));
  const path = new THREE.CurvePath();
  for (let i = 1; i < soft.length; i++) path.add(new THREE.LineCurve3(soft[i - 1], soft[i]));
  const STEPS = 1400;
  const ROUND = 8;
  const points = path.getSpacedPoints(STEPS);
  const stroke = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  stroke.arcLengthDivisions = STEPS * 2;
  const paint = s.add(new THREE.TubeGeometry(stroke, STEPS, 0.021, ROUND), s.neon(2.5), 0, 0, 0, canvas);
  const at = (f, to) => {
    const i = clamp(f) * STEPS;
    const n = Math.min(STEPS - 1, Math.floor(i));
    return to.lerpVectors(points[n], points[n + 1], i - n);
  };
  /** Where the hand goes: the same way, but cutting the corners. */
  const calm = points.map((_, i) => {
    const sum = V(0, 0, 0);
    for (let j = -90; j <= 90; j += 3) sum.add(points[clamp(i + j, 0, STEPS)]);
    return sum.divideScalar(61);
  });
  const lamps = WINDOWS.map(([x, y], i) => s.add(new THREE.PlaneGeometry(0.05, 0.07), s.light(i % 3 ? '#cfe0ff' : '#dcc8ff', 1.7), x * SCALE, (y - 0.1) * SCALE, 0.06, canvas));
  const dawn = s.halo('#6a48ff', 3.4, 0, 0, 0, 0.1, canvas);

  // ---------------------------------------------------------------- the arm
  const BASE = V(1.62, 0, 1.15);
  const skin = s.solid('#cfc4ff', { glow: 0.1 });
  const dark = s.solid('#33279a', { glow: 0.1 });
  s.add(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 56), dark, BASE.x, 0.08, BASE.z);
  s.add(new THREE.TorusGeometry(0.44, 0.024, 8, 64).rotateX(Math.PI / 2), s.neon(2.2), BASE.x, 0.17, BASE.z);
  s.add(new THREE.CylinderGeometry(0.2, 0.3, 0.85, 40), skin, BASE.x, 0.55, BASE.z);
  const SHOULDER = V(BASE.x, 1.1, BASE.z);
  const joint = (r) => {
    const g = s.group();
    s.add(new THREE.SphereGeometry(r, 36, 24), dark, 0, 0, 0, g);
    s.add(new THREE.TorusGeometry(r * 1.02, 0.022, 8, 48), s.neon(2.2), 0, 0, 0, g);
    return g;
  };
  const [shoulder, elbow, wrist] = [joint(0.27), joint(0.22), joint(0.16)];
  shoulder.position.copy(SHOULDER);
  const LONG = 2.05;
  const limb = (r0, r1, material) => s.add(new THREE.CylinderGeometry(r1, r0, 1, 32).translate(0, 0.5, 0), material);
  const upper = limb(0.17, 0.13, skin);
  const fore = limb(0.13, 0.085, skin);
  const brush = s.group();
  s.add(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 20).translate(0, 0.42, 0), s.solid('#8a74f0', { glow: 0.2 }), 0, 0, 0, brush);
  s.add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 20).translate(0, 0.19, 0), s.solid(MILK), 0, 0, 0, brush);
  s.add(new THREE.ConeGeometry(0.05, 0.16, 20).rotateX(Math.PI).translate(0, 0.08, 0), s.light('#b79bff', 2.2), 0, 0, 0, brush);
  const glow = s.halo('#8a6bff', 1.1, 0.8);
  const spark = s.halo('#ffffff', 0.32, 0.9);
  const HOLD = 0.72;
  const UP = V(0, 1, 0);
  const between = (m, a, b) => {
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
    m.scale.y = a.distanceTo(b);
  };
  const REST = V(2.05, 4.1, 1.5);
  const LEAN = V(0.42, 0.3, 0.62);
  const [tip, hand, mid] = [V(), V(), V()];
  const [BEGIN, END, LIFT, BACK] = [0.05, 0.66, 0.74, 0.97];
  const rise = s.sparkles(22, (r) => [(r() - 0.5) * 3.6, 3.2 + r() * 1.2, 0.2 + r() * 0.5], { rise: 1.5, rounds: 2 });
  return {
    view: { high: 2.25, far: 26.8, pitch: 0.2, yaw: -0.1 },
    move(k) {
      const turn = (k * TAU * TEETH) / 20;
      hub.rotation.z = turn;
      mates.forEach(({ g, n, from }) => (g.rotation.z = from - (turn * 20) / n));

      // drawn from its first point, and later taken away from there too
      const f = clamp((k - BEGIN) / (END - BEGIN));
      const drawn = lerp(f, f * f * (3 - 2 * f), 0.35);
      const gone = ease(k, 0.87, 0.985);
      const [a, b] = [gone, drawn].map((v) => Math.round(v * STEPS) * ROUND * 6);
      paint.geometry.setDrawRange(a, Math.max(0, b - a));
      const done = ease(k, END - 0.01, END + 0.07) * (1 - ease(k, 0.86, 0.96));
      paint.material.uniforms.power.value = 2.2 + done * 1.1 + done * 0.25 * Math.sin(k * TAU * 6);
      dawn.material.opacity = done * 0.34;
      lamps.forEach((m, i) => {
        const on = END + 0.01 + ((i * 7) % 17) * 0.005;
        m.scale.setScalar(Math.max(0.001, ease(k, on, on + 0.02) * (1 - ease(k, 0.86 + (i % 5) * 0.012, 0.9 + (i % 5) * 0.012))));
      });

      canvas.updateMatrix();
      const away = ease(k, END, LIFT) * (1 - ease(k, 0.88, BACK));
      const place = k > 0.8 ? 0 : drawn;
      at(place, tip).applyMatrix4(canvas.matrix);
      hand.copy(calm[Math.round(place * STEPS)]).applyMatrix4(canvas.matrix).sub(tip).multiplyScalar(1 - away).add(LEAN);
      hand.normalize().multiplyScalar(HOLD).add(tip);
      const sway = Math.sin(k * TAU * 2) * 0.05;
      const shift = V(REST.x, REST.y + sway, REST.z).sub(tip).multiplyScalar(away);
      // it lifts off the glass before it goes sideways
      shift.z += Math.sin(away * Math.PI) * 0.35;
      tip.add(shift);
      hand.add(shift);
      brush.position.copy(tip);
      brush.quaternion.setFromUnitVectors(UP, hand.clone().sub(tip).normalize());
      const wet = ease(k, BEGIN - 0.03, BEGIN) * (1 - ease(k, END, END + 0.03));
      glow.position.copy(tip);
      spark.position.copy(tip);
      glow.material.opacity = 0.25 + wet * 0.65;
      spark.material.opacity = wet * 0.9;

      // two bones: the elbow bends toward us and a little out, so it stays in the picture
      const reach = hand.clone().sub(SHOULDER);
      const d = Math.min(reach.length(), LONG * 1.995);
      const dir = reach.normalize();
      const bend = V(0.26, 0.2, 0.85);
      bend.addScaledVector(dir, -bend.dot(dir)).normalize();
      mid.copy(SHOULDER).addScaledVector(dir, d / 2).addScaledVector(bend, Math.sqrt(LONG * LONG - (d * d) / 4));
      elbow.position.copy(mid);
      wrist.position.copy(hand);
      between(upper, SHOULDER, mid);
      between(fore, mid, hand);
      rise(k, done);
    },
  };
}

export const about = { engine };
