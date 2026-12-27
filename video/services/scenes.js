/** Six small scenes, one per service. Each gives back what moves, as a function of k: 0 to 1 is one loop. */
import { BLUE, INK, LILAC, MILK, SKY, TAU, VIOLET, clamp, ease, lerp, wrap } from './stage.js';

/** Old boxes ride through a gate of light and come out as glowing glass. */
function transformation(s) {
  const { THREE } = s;
  const spin = 0.42;
  const line = s.island(8.6, 3.3, spin);
  s.add(s.box(8, 0.12, 1.25, 0.06), s.solid('#3a2f80', { roughness: 0.4 }), 0, 0.08, 0, line);
  for (const z of [-0.66, 0.66]) s.add(s.box(8, 0.05, 0.04, 0.02), s.neon(1), 0, 0.14, z, line);

  const gate = s.group(0, 1.28, 0, line);
  gate.rotation.y = Math.PI / 2;
  s.add(new THREE.TorusGeometry(1.4, 0.17, 24, 96), s.glass(LILAC, { glow: 0.3 }), 0, 0, 0, gate);
  const ring = s.add(new THREE.TorusGeometry(1.21, 0.06, 12, 96), s.light('#9a78ff', 2.6), 0, 0, 0, gate);
  const veil = s.add(new THREE.CircleGeometry(1.2, 64), s.light('#6a48ff', 0.9, { transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0, gate);
  s.halo('#6a3cff', 4.4, 0.45, 0, 1.28, 0, line);

  // Each box is there twice, cut off at the gate: dull before it, glass after.
  const way = new THREE.Vector3(Math.cos(spin), 0, -Math.sin(spin));
  const before = [new THREE.Plane(way.clone().negate(), 0)];
  const after = [new THREE.Plane(way, 0)];
  const card = s.solid('#8d88ab', { roughness: 0.85, clearcoat: 0, glow: 0.07, edge: 0.15, clippingPlanes: before });
  const strap = s.solid('#5b5679', { roughness: 0.9, clearcoat: 0, glow: 0.05, edge: 0.15, clippingPlanes: before });
  const bright = s.glass(SKY, { glow: 0.34, clippingPlanes: after });
  const heart = s.light('#7f9bff', 2.4, { clippingPlanes: after });
  const boxes = Array.from({ length: 6 }, () => {
    const g = s.group(0, 0, 0, line);
    s.add(s.box(0.8, 0.8, 0.8, 0.03), card, 0, 0, 0, g);
    s.add(s.box(0.815, 0.815, 0.14, 0.01), strap, 0, 0, 0, g);
    s.add(s.box(0.8, 0.8, 0.8, 0.16), bright, 0, 0, 0, g);
    s.add(new THREE.OctahedronGeometry(0.2), heart, 0, 0, 0, g);
    return g;
  });
  const STEP = 1.45;
  return {
    view: { high: 0.95, far: 22.5, pitch: 0.38 },
    move(k) {
      // Places, not boxes, decide how they float: each box ends the loop where the next but one began.
      boxes.forEach((g, i) => {
        const x = (wrap(i / 6 + (k * 2) / 6) - 0.5) * 6 * STEP;
        const free = ease(x, 0.55, 1.9);
        g.position.set(x, 0.56 + free * (0.42 + Math.sin(k * TAU * 2 + x) * 0.07), 0);
        // a full quarter turn looks the same, so it may land on any of them
        g.rotation.set(free * 0.35, ease(x, 0.55, 4) * Math.PI, 0);
        g.scale.setScalar(Math.max(0.001, ease(Math.abs(x), 4.1, 3.5)));
      });
      const beat = 0.5 + 0.5 * Math.cos(k * TAU * 2);
      ring.scale.setScalar(1 + beat * 0.015);
      veil.material.opacity = 0.26 + beat * 0.16;
    },
  };
}

/** A friendly glass robot, with helpers circling it. */
function agents(s) {
  const { THREE } = s;
  s.island(5.4, 5.4, Math.PI / 4);
  const bot = s.group();
  const milk = s.solid('#cfc4ff', { glow: 0.1 });
  const dark = s.solid('#0c0824', { roughness: 0.12, glow: 0 });
  s.add(new THREE.CapsuleGeometry(0.62, 0.42, 12, 40), s.glass(LILAC, { glow: 0.2 }), 0, 1.12, 0, bot);
  s.add(new THREE.TorusGeometry(0.17, 0.035, 12, 40), s.light('#7aa0ff', 2.2), 0, 1.2, 0.62, bot);
  s.add(new THREE.CylinderGeometry(0.6, 0.72, 0.1, 48), dark, 0, 0.06, 0, bot);
  s.add(new THREE.TorusGeometry(0.73, 0.03, 10, 64).rotateX(Math.PI / 2), s.neon(2), 0, 0.05, 0, bot);
  const head = s.group(0, 2.55, 0, bot);
  s.add(s.box(2.1, 1.42, 1.5, 0.52), milk, 0, 0, 0, head);
  s.add(s.box(1.66, 0.94, 0.3, 0.36), dark, 0, 0, 0.66, head);
  const eyes = [-0.36, 0.36].map((x) => s.add(new THREE.CapsuleGeometry(0.11, 0.16, 8, 24), s.light('#8fc2ff', 2.3), x, 0.04, 0.8, head));
  const smile = s.add(new THREE.TorusGeometry(0.17, 0.026, 8, 32, Math.PI).rotateZ(Math.PI), s.light('#8fc2ff', 1.8), 0, -0.17, 0.82, head);
  smile.scale.y = 0.6;
  for (const x of [-1.1, 1.1]) {
    s.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 40).rotateZ(Math.PI / 2), s.solid('#8a74f0'), x, 0, 0, head);
    s.add(new THREE.TorusGeometry(0.24, 0.03, 10, 40).rotateY(Math.PI / 2), s.neon(2.2), x * 1.09, 0, 0, head);
  }
  s.add(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 12), milk, 0, 0.88, 0, head);
  const tip = s.add(new THREE.SphereGeometry(0.13, 24, 16), s.light('#b89bff', 2.2), 0, 1.13, 0, head);
  const tipGlow = s.halo('#8a5cff', 1.4, 0.6, 0, 1.13, 0, head);
  const hands = [-1, 1].map((x) => s.add(new THREE.SphereGeometry(0.24, 32, 24), milk, x, 1.2, 0.35, bot));

  const orbit = s.group(0, 1.5, 0);
  orbit.rotation.set(0.12, 0, -0.1);
  s.add(new THREE.TorusGeometry(2.75, 0.014, 8, 160).rotateX(Math.PI / 2), s.neon(1.1), 0, 0, 0, orbit);
  const helpers = [0, 1, 2].map(() => {
    const g = s.group(0, 0, 0, orbit);
    s.add(new THREE.SphereGeometry(0.36, 40, 28), s.solid('#b9b0ff', { glow: 0.12 }), 0, 0, 0, g);
    s.add(s.box(0.46, 0.27, 0.2, 0.1), dark, 0, 0.02, 0.27, g);
    for (const x of [-0.1, 0.1]) s.add(new THREE.SphereGeometry(0.045, 16, 12), s.light('#8fc2ff', 2.4), x, 0.03, 0.375, g);
    s.halo('#5a4bff', 1.5, 0.35, 0, 0, 0, g);
    return g;
  });
  return {
    view: { high: 1.5, far: 20.5, pitch: 0.28 },
    move(k) {
      const nod = Math.sin(k * TAU * 2);
      head.position.y = 2.55 + nod * 0.05;
      head.rotation.set(0.05 + nod * 0.03, Math.sin(k * TAU) * 0.38, Math.sin(k * TAU * 2 + 1) * 0.04);
      const blink = [0.2, 0.26, 0.72].reduce((b, at) => Math.min(b, clamp(Math.abs(k - at) / 0.012)), 1);
      eyes.forEach((e) => (e.scale.y = lerp(0.12, 1, blink)));
      hands.forEach((h, i) => h.position.set((i ? 1 : -1) * 1.02, 1.15 + Math.sin(k * TAU * 2 + i * 2) * 0.12, 0.42));
      const beat = 0.5 + 0.5 * Math.cos(k * TAU * 4);
      tip.scale.setScalar(0.9 + beat * 0.2);
      tipGlow.material.opacity = 0.35 + beat * 0.4;
      helpers.forEach((g, i) => {
        const a = (k / 3 + i / 3) * TAU;
        g.position.set(Math.sin(a) * 2.75, Math.sin(k * TAU * 2 + a) * 0.1, Math.cos(a) * 2.75);
      });
    },
  };
}

/** A pen draws a neon curve on a floating design window. */
function creative(s) {
  const { THREE } = s;
  s.island(5.6, 5.6, Math.PI / 4);
  const board = s.group(0, 2.05, 0);
  board.rotation.x = -0.1;
  s.add(s.box(4.5, 2.95, 0.16, 0.16), s.glass('#8f7dff', { clear: 0.55, glow: 0.05 }), 0, 0, 0, board);
  s.add(new THREE.ShapeGeometry(s.plate(4.24, 2.3, 0.12)), s.solid('#120c34', { roughness: 0.3, glow: 0, clearcoat: 0.4 }), 0, -0.2, 0.085, board);
  ['#a27bff', '#7a8cff', '#5aa2ff'].forEach((c, i) => s.add(new THREE.SphereGeometry(0.055, 16, 12), s.light(c, 1.7), -2 + i * 0.2, 1.2, 0.1, board));
  s.add(s.box(1.5, 0.1, 0.03, 0.05), s.light('#6a58d8', 0.5), 0.2, 1.2, 0.09, board);
  for (let x = -1.8; x < 1.9; x += 0.4) for (let y = -1.1; y < 0.8; y += 0.4) s.add(new THREE.CircleGeometry(0.012, 8), s.light('#6a58d8', 0.8), x, y, 0.09, board);

  const Z = 0.16;
  const line = new THREE.CurvePath();
  const at = (x, y) => new THREE.Vector3(x, y, Z);
  line.add(new THREE.CubicBezierCurve3(at(-1.7, -0.85), at(-1.35, 1.1), at(-0.55, 1.05), at(-0.25, -0.1)));
  line.add(new THREE.CubicBezierCurve3(at(-0.25, -0.1), at(0.05, -1.25), at(0.95, -1.2), at(1.6, 0.5)));
  const PARTS = 220;
  const stroke = s.add(new THREE.TubeGeometry(line, PARTS, 0.042, 10), s.neon(2.4), 0, 0, 0, board);
  const handles = [[-1.7, -0.85, -1.45, 0.45], [-0.25, -0.1, -0.52, 0.72], [-0.25, -0.1, 0.02, -0.92], [1.6, 0.5, 1.2, -0.55]];
  for (const [x, y, u, v] of handles) {
    s.add(s.tube([[x, y, 0.1], [u, v, 0.1]], 0.007), s.light('#9d8cff', 0.9), 0, 0, 0, board);
    s.add(new THREE.CircleGeometry(0.05, 20), s.light('#c9b8ff', 1.2), u, v, 0.11, board);
    s.add(new THREE.PlaneGeometry(0.12, 0.12), s.light('#d9ccff', 1), x, y, 0.12, board);
  }

  const pen = s.group(0, 0, 0, board);
  const tilt = s.group(0, 0, 0, pen);
  tilt.rotation.set(0.75, 0, -0.5);
  tilt.scale.setScalar(1.3);
  s.add(new THREE.ConeGeometry(0.15, 0.42, 32).rotateX(Math.PI), s.solid(MILK, { glow: 0.1 }), 0, 0.21, 0, tilt);
  s.add(new THREE.CylinderGeometry(0.15, 0.15, 1.35, 32), s.glass(LILAC, { clear: 0.4, glow: 0.2 }), 0, 1.09, 0, tilt);
  s.add(new THREE.TorusGeometry(0.152, 0.025, 10, 32).rotateX(Math.PI / 2), s.neon(2.2), 0, 0.44, 0, tilt);
  s.add(new THREE.SphereGeometry(0.15, 24, 16), s.solid(VIOLET, { glow: 0.3 }), 0, 1.77, 0, tilt);
  const spark = s.halo('#a58bff', 0.9, 0.9, 0, 0, 0.05, pen);

  const shapes = [
    [new THREE.SphereGeometry(0.44, 48, 32), s.glass(VIOLET, { clear: 0.5, glow: 0.35 }), -2.75, 0.75, 0.7],
    [new THREE.TorusGeometry(0.36, 0.15, 24, 64), s.glass(SKY, { glow: 0.2 }), 2.75, 2.7, 0.2],
    [s.box(0.66, 0.66, 0.66, 0.12), s.glass(BLUE, { clear: 0.5, glow: 0.35 }), 2.55, 0.65, 0.9],
    [new THREE.ConeGeometry(0.4, 0.72, 48), s.glass(LILAC, { glow: 0.2 }), -2.7, 3, 0.1],
  ].map(([g, m, x, y, z]) => ({ m: s.add(g, m, x, y, z), y }));
  const place = new THREE.Vector3();
  const back = new THREE.Vector3();
  return {
    view: { high: 1.4, far: 21, pitch: 0.28 },
    move(k) {
      const head = ease(k, 0.04, 0.56);
      const tail = ease(k, 0.74, 0.96);
      const [a, b] = [Math.floor(tail * PARTS), Math.ceil(head * PARTS)];
      stroke.geometry.setDrawRange(a * 60, Math.max(0, b - a) * 60);
      line.getPointAt(head, place);
      const home = ease(k, 0.66, 0.96);
      place.lerp(line.getPointAt(0, back), home);
      const up = Math.sin(home * Math.PI);
      pen.position.set(place.x, place.y, place.z + up * 0.7 + ease(k, 0.56, 0.61) * (1 - home) * 0.15);
      spark.material.opacity = 0.9 * ease(k, 0.02, 0.06) * (1 - ease(k, 0.54, 0.6));
      shapes.forEach(({ m, y }, i) => {
        m.position.y = y + Math.sin(k * TAU + i * 1.7) * 0.14;
        m.rotation.set(0.35 + Math.sin(k * TAU + i) * 0.25, k * TAU * (i % 2 ? 1 : -1), 0.2);
      });
    },
  };
}

/** A light hops up the steps, plan by plan, to the flag at the top. */
function strategy(s) {
  const { THREE } = s;
  s.island(7.4, 3.9, 0.36);
  const way = s.group();
  way.rotation.y = 0.36;
  const N = 5;
  const W = 1.12;
  const x = (i) => (i - (N - 1) / 2) * (W + 0.12);
  const high = (i) => 0.45 + i * 0.5;
  const steps = Array.from({ length: N }, (_, i) => {
    const h = high(i);
    const glass = s.glass(i % 2 ? '#9db4ff' : '#b39bff', { clear: 0.6, glow: 0.1 });
    s.add(s.box(W, h, 1.7, 0.1), glass, x(i), h / 2, 0, way);
    const edge = s.neon(1);
    const points = s.plate(W - 0.1, 1.6, 0.12).getSpacedPoints(60).slice(0, -1).map((p) => [p.x, 0, p.y]);
    s.add(s.tube(points, 0.02, true), edge, x(i), h + 0.005, 0, way);
    const pool = s.halo('#8a6bff', 1.9, 0, x(i), h + 0.12, 0, way);
    return { glass, edge, pool };
  });
  const top = high(N - 1);
  s.add(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 16), s.solid(MILK), x(N - 1) + 0.2, top + 0.75, -0.35, way);
  s.add(new THREE.SphereGeometry(0.075, 20, 14), s.light('#cdbcff', 1.6), x(N - 1) + 0.2, top + 1.52, -0.35, way);
  const cloth = new THREE.PlaneGeometry(0.95, 0.6, 24, 8).translate(0.475, 0, 0);
  const rest = cloth.attributes.position.array.slice();
  const flag = s.add(cloth, s.solid('#7b4dff', { glow: 0.4, side: THREE.DoubleSide }), x(N - 1) + 0.22, top + 1.16, -0.35, way);
  flag.castShadow = false;

  const ball = s.group(0, 0, 0, way);
  s.add(new THREE.SphereGeometry(0.2, 32, 24), s.light('#a9c4ff', 2), 0, 0, 0, ball);
  const shine = s.halo('#6f7dff', 1.7, 0.8, 0, 0, 0, ball);
  const ring = s.add(new THREE.TorusGeometry(0.5, 0.02, 8, 64).rotateX(Math.PI / 2), s.light('#b89bff', 2, { transparent: true, depthWrite: false }), x(N - 1), top + 0.05, 0, way);
  const START = 0.08;
  const HOP = 0.125;
  const landed = (i) => START + i * HOP;
  return {
    view: { high: 1.75, far: 21.5, pitch: 0.34 },
    move(k) {
      const at = clamp((k - START) / HOP, -1, N - 1);
      const i = Math.floor(Math.max(0, at));
      const f = at < 0 ? 0 : at - i;
      const go = f * f * (3 - 2 * f);
      const next = Math.min(i + 1, N - 1);
      // it comes down onto the first step, and rises into the flag at the end
      const drop = (1 - ease(k, 0, START)) * 1;
      const end = ease(k, 0.68, 0.8);
      ball.position.set(lerp(x(i), x(next), go), lerp(high(i), high(next), go) + 0.21 + Math.sin(f * Math.PI) * 0.62 + drop + end * 0.7, 0);
      const size = ease(k, 0, 0.05) * (1 - ease(k, 0.72, 0.82));
      ball.scale.setScalar(Math.max(0.001, size));
      shine.material.opacity = 0.8 * size;
      steps.forEach(({ glass, edge, pool }, n) => {
        const lit = ease(k, landed(n) - 0.012, landed(n) + 0.02) * (1 - ease(k, 0.86, 0.98));
        const hit = lit * Math.exp(-Math.max(0, k - landed(n)) * 14);
        glass.emissiveIntensity = 0.08 + lit * 0.3 + hit * 0.4;
        edge.uniforms.power.value = 0.7 + lit * 1.3 + hit;
        pool.material.opacity = lit * 0.22 + hit * 0.5;
      });
      const w = clamp((k - 0.6) / 0.22);
      ring.scale.setScalar(0.4 + w * 1.5);
      ring.material.opacity = w > 0 ? (1 - w) ** 1.5 : 0;
      const p = cloth.attributes.position;
      for (let v = 0; v < p.count; v++) p.setZ(v, Math.sin(rest[v * 3] * 6 - k * TAU * 6) * 0.1 * rest[v * 3]);
      p.needsUpdate = true;
      cloth.computeVertexNormals();
    },
  };
}

/** A processor sends light to everything connected to it. */
function technology(s) {
  const { THREE } = s;
  s.island(6, 6, Math.PI / 4);
  const board = s.group();
  board.rotation.y = Math.PI / 4;
  const chip = s.group(0, 0.42, 0, board);
  s.add(s.box(1.9, 0.4, 1.9, 0.14), s.glass(LILAC, { clear: 0.5, glow: 0.14 }), 0, 0, 0, chip);
  s.add(s.box(1.3, 0.12, 1.3, 0.1), s.solid(INK, { roughness: 0.15 }), 0, 0.22, 0, chip);
  const square = (w, r) => s.plate(w, w, 0.12).getSpacedPoints(80).slice(0, -1).map((p) => [p.x, r, p.y]);
  const rim = s.add(s.tube(square(1.02, 0.29), 0.028, true), s.neon(2), 0, 0, 0, chip);
  const heart = s.add(s.box(0.42, 0.1, 0.42, 0.08), s.light('#9db4ff', 1.8), 0, 0.3, 0, chip);
  const aura = s.halo('#7a5cff', 2.6, 0.5, 0, 0.45, 0, chip);
  const pin = s.solid('#8f86d8', { roughness: 0.3 });
  for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) {
    s.add(s.box(0.09, 0.06, 0.26, 0.02), pin, i * 0.24, 0.2, side * 1.05, board);
    s.add(s.box(0.26, 0.06, 0.09, 0.02), pin, side * 1.05, 0.2, i * 0.24, board);
  }

  // Straight runs with rounded corners, like the tracks on a circuit board.
  const Y = 0.035;
  const track = (points) => {
    const path = new THREE.CurvePath();
    let from = new THREE.Vector3(points[0][0], Y, points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const to = new THREE.Vector3(points[i][0], Y, points[i][1]);
      if (i === points.length - 1) path.add(new THREE.LineCurve3(from, to));
      else {
        const next = new THREE.Vector3(points[i + 1][0], Y, points[i + 1][1]);
        const a = to.clone().add(from.clone().sub(to).setLength(0.22));
        const b = to.clone().add(next.sub(to).setLength(0.22));
        path.add(new THREE.LineCurve3(from, a));
        path.add(new THREE.QuadraticBezierCurve3(a, to, b));
        from = b;
      }
    }
    return path;
  };
  const tracks = [
    [[-1.2, -0.48], [-2.1, -0.48], [-2.1, -1.5]],
    [[-0.48, -1.2], [-0.48, -2.1], [-1.5, -2.1]],
    [[1.2, -0.48], [2.1, -0.48], [2.1, -1.5]],
    [[0.48, -1.2], [0.48, -2.1], [1.5, -2.1]],
    [[-1.2, 0.48], [-2.1, 0.48], [-2.1, 1.5]],
    [[-0.48, 1.2], [-0.48, 2.1], [-1.5, 2.1]],
    [[1.2, 0.48], [2.1, 0.48], [2.1, 1.5]],
    [[0.48, 1.2], [0.48, 2.1], [1.5, 2.1]],
  ].map((points, i) => {
    const path = track(points);
    s.add(new THREE.TubeGeometry(path, 90, 0.02, 8), s.neon(0.8), 0, 0, 0, board);
    const dots = [0, 1, 2, 3, 4].map((n) => s.add(new THREE.SphereGeometry(0.062 - n * 0.008, 14, 10), s.light('#b4ccff', 2.4 - n * 0.35), 0, 0, 0, board));
    const glow = s.halo('#6f7dff', 0.75, 0.9, 0, 0, 0, board);
    return { path, dots, glow, back: i % 2, shift: Math.floor(i / 2) / 4 };
  });

  const corner = (x, z) => {
    s.add(s.box(1.3, 0.12, 1.3, 0.06), s.solid('#4537a0'), x, 0.07, z, board);
    s.add(s.tube(square(1.2, 0.135).map(([a, y, b]) => [a, y, b]), 0.014, true), s.neon(1.5), x, 0, z, board);
    return s.group(x, 0, z, board);
  };
  const store = corner(-2.1, -2.1);
  const disks = [0, 1, 2].map((i) => {
    s.add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 48), s.glass(i % 2 ? SKY : LILAC, { clear: 0.5, glow: 0.18 }), 0, 0.34 + i * 0.37, 0, store);
    return s.add(new THREE.TorusGeometry(0.425, 0.018, 8, 64).rotateX(Math.PI / 2), s.neon(2), 0, 0.34 + i * 0.37, 0, store);
  });
  const works = corner(2.1, -2.1);
  const tooth = new THREE.Shape();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * TAU;
    const r = 0.5 + 0.085 * clamp(Math.sin(a * 10) * 2.6, -1, 1);
    tooth[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  tooth.holes.push(new THREE.Path().absarc(0, 0, 0.2, 0, TAU, true));
  const gear = s.add(new THREE.ExtrudeGeometry(tooth, { depth: 0.2, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -0.1), s.glass('#a58bff', { clear: 0.4, glow: 0.25 }), 0, 0.92, 0, works);
  const cloud = corner(-2.1, 2.1);
  const puff = s.group(0, 0.7, 0, cloud);
  puff.rotation.y = -Math.PI / 4;
  for (const [x, y, r] of [[-0.34, 0, 0.25], [0, 0.13, 0.36], [0.36, 0.01, 0.27], [0.08, -0.06, 0.28]]) s.add(new THREE.SphereGeometry(r, 32, 24), s.solid('#cfc8ff', { glow: 0.16 }), x, y, 0, puff);
  const screen = corner(2.1, 2.1);
  const phone = s.group(0, 0.86, 0, screen);
  phone.rotation.y = -Math.PI / 4;
  s.add(s.box(0.66, 1.2, 0.1, 0.09), s.solid('#9d8cff', { glow: 0.12 }), 0, 0, 0, phone);
  s.add(new THREE.ShapeGeometry(s.plate(0.56, 1.08, 0.07)), s.light('#2a1c86', 0.6), 0, 0, 0.054, phone);
  const bars = [0, 1, 2].map((i) => s.add(new THREE.PlaneGeometry(0.1, 0.5).translate(0, 0.25, 0), s.neon(1.8), -0.15 + i * 0.15, -0.36, 0.06, phone));
  s.add(new THREE.PlaneGeometry(0.38, 0.05), s.light('#b4ccff', 1.1), 0, 0.36, 0.06, phone);
  s.add(new THREE.PlaneGeometry(0.24, 0.05), s.light('#7a6bff', 1.1), -0.07, 0.25, 0.06, phone);
  return {
    view: { high: 0.45, far: 22.5, pitch: 0.55 },
    move(k) {
      tracks.forEach(({ path, dots, glow, back, shift }) => {
        const f = wrap(k * 3 + shift + back * 0.5);
        const run = (v) => (back ? 1 - v : v);
        const seen = ease(f, 0, 0.12) * (1 - ease(f, 0.86, 1));
        dots.forEach((d, n) => {
          path.getPointAt(clamp(run(clamp(f - n * 0.035))), d.position);
          d.scale.setScalar(Math.max(0.001, seen));
        });
        glow.position.copy(dots[0].position);
        glow.material.opacity = 0.9 * seen;
      });
      const beat = 0.5 + 0.5 * Math.cos(k * TAU * 3);
      heart.material.color.set('#9db4ff').multiplyScalar(1.3 + beat * 0.9);
      rim.material.uniforms.power.value = 1.6 + beat * 0.8;
      aura.material.opacity = 0.35 + beat * 0.3;
      disks.forEach((d, i) => (d.material.uniforms.power.value = 1.1 + 1.6 * Math.max(0, Math.sin(k * TAU * 3 - i * 0.9))));
      gear.rotation.set(0, -Math.PI / 4, (k * TAU * 4) / 10);
      puff.position.y = 0.74 + Math.sin(k * TAU * 2) * 0.06;
      phone.position.y = 0.92 + Math.sin(k * TAU * 2 + 2) * 0.05;
      bars.forEach((b, i) => (b.scale.y = 0.55 + 0.4 * Math.sin(k * TAU * 2 + i * 1.6)));
    },
  };
}

/** Paper leaves its pile and lands in a laptop as a live dashboard. */
function digitalization(s) {
  const { THREE } = s;
  s.island(7.6, 4.2, 0.2);
  const desk = s.group();
  desk.rotation.y = 0.2;
  const laptop = s.group(1.05, 0, 0.1, desk);
  laptop.rotation.y = -0.34;
  const shell = s.solid('#a99cf5', { glow: 0.08 });
  s.add(s.box(3.3, 0.14, 2.1, 0.07), shell, 0, 0.1, 0.5, laptop);
  s.add(new THREE.ShapeGeometry(s.plate(2.8, 0.95, 0.06)).rotateX(-Math.PI / 2), s.solid(INK, { glow: 0 }), 0, 0.175, 0.2, laptop);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) s.add(s.box(0.18, 0.03, 0.17, 0.015), s.solid('#6f5fd8', { glow: 0.25 }), -1.265 + c * 0.23, 0.19, -0.13 + r * 0.22, laptop);
  s.add(new THREE.ShapeGeometry(s.plate(0.9, 0.5, 0.05)).rotateX(-Math.PI / 2), s.solid('#7f70e0'), 0, 0.176, 1.08, laptop);
  const lid = s.group(0, 0.17, -0.52, laptop);
  lid.rotation.x = -0.24;
  s.add(s.box(3.3, 2.15, 0.1, 0.09), shell, 0, 1.08, 0, lid);
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const g = c.getContext('2d');
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  s.add(new THREE.PlaneGeometry(3.1, 1.94), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.35, 1.35, 1.35) }), 0, 1.08, 0.056, lid);
  const flash = s.halo('#7a6bff', 4.6, 0.3, 0, 1.1, 0.3, lid);
  s.add(s.tube(s.plate(3.32, 2.17, 0.1).getSpacedPoints(100).slice(0, -1).map((p) => [p.x, p.y, 0]), 0.014, true), s.neon(1.6), 0, 1.08, 0.04, lid);

  const paper = (() => {
    const p = document.createElement('canvas');
    p.width = 256;
    p.height = 340;
    const d = p.getContext('2d');
    d.fillStyle = '#ece8ff';
    d.fillRect(0, 0, 256, 340);
    d.fillStyle = '#7b6fc4';
    d.fillRect(30, 34, 110, 16);
    d.fillStyle = '#b3abdf';
    for (let i = 0; i < 9; i++) d.fillRect(30, 80 + i * 26, i % 3 === 2 ? 120 : 196, 7);
    const t = new THREE.CanvasTexture(p);
    t.colorSpace = THREE.SRGBColorSpace;
    return s.solid('#ffffff', { map: t, roughness: 0.8, clearcoat: 0, glow: 0.06, side: THREE.DoubleSide });
  })();
  const edge = s.solid('#cfc8f0', { roughness: 0.8, clearcoat: 0 });
  const PILE = [-2.35, 0, 0.35];
  for (let i = 0; i < 13; i++) {
    const m = s.add(s.box(1.12, 0.045, 1.48, 0.01), edge, PILE[0] + Math.sin(i * 7) * 0.05, 0.05 + i * 0.056, PILE[2] + Math.cos(i * 5) * 0.05, desk);
    m.rotation.y = Math.sin(i * 11) * 0.13;
  }
  const HIGH = 0.79;
  const cover = s.add(new THREE.PlaneGeometry(1.12, 1.48).rotateX(-Math.PI / 2), paper, PILE[0], HIGH, PILE[2], desk);
  cover.rotation.y = 0.08;
  const SHEETS = 4;
  const sheets = Array.from({ length: SHEETS }, () => {
    const geometry = new THREE.PlaneGeometry(1.12, 1.48, 8, 14).rotateX(-Math.PI / 2);
    return { m: s.add(geometry, paper, 0, 0, 0, desk), rest: geometry.attributes.position.array.slice() };
  });
  const path = new THREE.CubicBezierCurve3(new THREE.Vector3(PILE[0], HIGH + 0.01, PILE[2]), new THREE.Vector3(-2.5, 3.2, 0.7), new THREE.Vector3(-0.3, 3.9, 1.6), new THREE.Vector3(1.05, 1.35, -0.45));
  const ARRIVE = 0.62;

  const bars = [0.42, 0.6, 0.5, 0.78, 0.66, 0.92];
  function paint(k, hit) {
    const round = (x, y, w, h, r) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
    g.fillStyle = '#0f0a30';
    g.fillRect(0, 0, 1024, 640);
    g.fillStyle = '#1b1450';
    round(36, 36, 150, 568, 22);
    round(214, 36, 246, 150, 22);
    round(486, 36, 246, 150, 22);
    round(758, 36, 230, 150, 22);
    round(214, 212, 518, 392, 22);
    round(758, 212, 230, 392, 22);
    g.fillStyle = '#4b3bb4';
    for (let i = 0; i < 5; i++) round(62, 130 + i * 58, i % 2 ? 72 : 96, 14, 7);
    g.fillStyle = '#9f86ff';
    round(62, 64, 44, 32, 10);
    [[240, '#a27bff', 0], [512, '#7a8cff', 2], [784, '#5aa2ff', 4]].forEach(([x, colour, n]) => {
      g.fillStyle = '#4b3bb4';
      round(x, 64, 90, 12, 6);
      g.fillStyle = colour;
      round(x, 100, 120 + 50 * Math.sin(k * TAU * 2 + n), 40, 10);
    });
    bars.forEach((v, i) => {
      const h = 300 * (v * 0.78 + 0.1 * Math.sin(k * TAU * 4 - i * 0.9) + hit * 0.12);
      const grad = g.createLinearGradient(0, 570 - h, 0, 570);
      grad.addColorStop(0, '#8fb0ff');
      grad.addColorStop(1, '#6a35ea');
      g.fillStyle = grad;
      round(246 + i * 80, 574 - h, 50, h, 12);
    });
    g.lineWidth = 26;
    g.lineCap = 'round';
    g.strokeStyle = '#2c2274';
    g.beginPath();
    g.arc(873, 350, 70, 0, TAU);
    g.stroke();
    g.strokeStyle = '#8f7bff';
    g.beginPath();
    g.arc(873, 350, 70, -Math.PI / 2, -Math.PI / 2 + TAU * (0.66 + 0.1 * Math.sin(k * TAU * 2)));
    g.stroke();
    g.fillStyle = '#4b3bb4';
    for (let i = 0; i < 3; i++) round(790, 478 + i * 36, i === 1 ? 120 : 166, 12, 6);
    map.needsUpdate = true;
  }
  return {
    view: { high: 1.5, far: 21.5, pitch: 0.34 },
    move(k) {
      let hit = 0;
      sheets.forEach(({ m, rest }, i) => {
        const f = wrap(k + i / SHEETS);
        const u = clamp(f / ARRIVE);
        const go = u * u * (3 - 2 * u);
        path.getPoint(go, m.position);
        const lift = ease(u, 0.02, 0.45);
        const turn = ease(u, 0.3, 0.95);
        m.rotation.set(turn * 1.25 + Math.sin(u * Math.PI * 2) * 0.25 * lift, 0.08 - turn * 0.42, -Math.sin(u * Math.PI) * 0.5);
        const size = 1 - ease(u, 0.62, 1) * 0.86;
        m.scale.setScalar(u >= 1 ? 0.001 : size);
        const p = m.geometry.attributes.position;
        const bend = Math.sin(u * Math.PI) * 0.16;
        for (let v = 0; v < p.count; v++) p.setY(v, Math.sin(rest[v * 3 + 2] * 2.6 + f * TAU * 2) * bend);
        p.needsUpdate = true;
        m.geometry.computeVertexNormals();
        hit += ease(f, ARRIVE - 0.03, ARRIVE) * (1 - ease(f, ARRIVE, ARRIVE + 0.2));
      });
      flash.material.opacity = 0.2 + hit * 0.45;
      paint(k, hit);
    },
  };
}

export const scenes = { transformation, agents, creative, strategy, technology, digitalization };
