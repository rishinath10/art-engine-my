/** Three scenes for the articles on Insights. */
import { robot } from './robot.js';
import { INK, LILAC, MILK, SKY, TAU, VIOLET, clamp, ease, lerp, wrap } from './stage.js';

/** Three robots share the work around a table of light. */
function team(s) {
  const { THREE } = s;
  s.island(5.8, 5.8, Math.PI / 4);
  const crew = [[-1.85, 0.1, 0.62], [0, -1.35, 0], [1.85, 0.1, -0.62]].map(([x, z, turn], i) => {
    const g = s.group(x, 0, z);
    g.rotation.y = turn;
    g.scale.setScalar(0.62);
    return robot(s, g, { from: i * 2.1, look: 0.3 });
  });
  const Z = 0.75;
  s.add(new THREE.CylinderGeometry(0.4, 0.6, 0.55, 48), s.solid('#4a3cae'), 0, 0.28, Z);
  s.add(new THREE.CylinderGeometry(1.12, 1.05, 0.12, 80), s.glass(LILAC, { clear: 0.5, glow: 0.2 }), 0, 0.62, Z);
  s.add(new THREE.TorusGeometry(1.1, 0.03, 10, 96).rotateX(Math.PI / 2), s.neon(2.2), 0, 0.66, Z);
  const glow = s.halo('#6a5cff', 2.6, 0.5, 0, 1.15, Z);
  const plan = s.group(0, 1.28, Z);
  const net = new THREE.IcosahedronGeometry(0.42, 0);
  s.add(new THREE.SphereGeometry(0.17, 28, 20), s.light('#a9c4ff', 1.9), 0, 0, 0, plan);
  const spots = [];
  const p = net.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    if (!spots.some((o) => o.distanceTo(v) < 0.01)) spots.push(v);
  }
  spots.forEach((v, i) => {
    s.add(new THREE.SphereGeometry(0.045, 16, 12), s.light('#c9b8ff', 2), v.x, v.y, v.z, plan);
    spots.slice(i + 1).forEach((o) => o.distanceTo(v) < 0.46 && s.add(s.tube([v.toArray(), o.toArray()], 0.009), s.neon(1.5), 0, 0, 0, plan));
  });

  // Work goes round: one hands over, the next takes it on.
  const seats = [[-1.12, 0.62], [0, -0.42], [1.12, 0.62]].map(([x, z]) => new THREE.Vector3(x, 1.02, z));
  const jobs = [0, 1, 2].map((i) => {
    const g = s.group();
    s.add(s.box(0.3, 0.3, 0.3, 0.06), s.glass([VIOLET, '#4f7dff', SKY][i], { clear: 0.4, glow: 0.45 }), 0, 0, 0, g);
    s.halo('#7a6bff', 0.9, 0.5, 0, 0, 0, g);
    return g;
  });
  return {
    view: { high: 1.2, far: 21.5, pitch: 0.36 },
    move(k) {
      crew.forEach((c) => c.pose(k));
      plan.rotation.set(0.3, k * TAU, 0);
      plan.position.y = 1.3 + Math.sin(k * TAU * 2) * 0.04;
      glow.material.opacity = 0.4 + 0.15 * Math.cos(k * TAU * 3);
      jobs.forEach((g, i) => {
        const at = k * 3 + i;
        const n = Math.floor(at);
        const f = ease(at - n, 0.25, 0.85);
        g.position.lerpVectors(seats[n % 3], seats[(n + 1) % 3], f);
        g.position.y += Math.sin(f * Math.PI) * 0.42 + Math.sin(k * TAU * 2 + i) * 0.03;
        g.rotation.set(f * Math.PI, f * Math.PI, 0);
      });
    },
  };
}

/** Folders leave a filing cabinet for the cloud. */
function cabinet(s) {
  const { THREE } = s;
  s.island(5.4, 5.4, Math.PI / 4);
  const unit = s.group(-1.05, 0, 0.25);
  unit.rotation.y = 0.42;
  const shell = s.solid('#8f80ee', { glow: 0.08 });
  const face = s.solid('#b3a5ff', { glow: 0.1 });
  const [W, H, D] = [1.7, 2.35, 1.45];
  // built from panels, so that the open drawer is truly open
  s.add(s.box(W, 0.1, D, 0.04), shell, 0, 0.09, 0, unit);
  s.add(s.box(W, 0.1, D, 0.04), shell, 0, H, 0, unit);
  for (const x of [-1, 1]) s.add(s.box(0.09, H, D, 0.04), shell, (x * (W - 0.09)) / 2, H / 2 + 0.04, 0, unit);
  s.add(s.box(W, H, 0.09, 0.04), shell, 0, H / 2 + 0.04, -D / 2 + 0.05, unit);
  s.add(s.box(W - 0.2, H - 0.2, 0.04, 0.01), s.solid(INK, { glow: 0, edge: 0.1 }), 0, H / 2 + 0.04, 0.2, unit);
  const handle = (parent, z) => s.add(s.tube([[-0.24, 0, z], [-0.22, 0, z + 0.09], [0.22, 0, z + 0.09], [0.24, 0, z]], 0.026, false, 0.1), s.neon(2), 0, 0, 0, parent);
  const HIGH = (H - 0.2) / 3;
  for (const i of [0, 1]) {
    const y = 0.18 + HIGH * (i + 0.5);
    const g = s.group(0, y, D / 2, unit);
    s.add(s.box(W - 0.2, HIGH - 0.06, 0.08, 0.04), face, 0, 0, 0, g);
    handle(g, 0.04);
  }
  const drawer = s.group(0, 0.18 + HIGH * 2.5, D / 2, unit);
  s.add(s.box(W - 0.2, HIGH - 0.06, 0.08, 0.04), face, 0, 0, 0, drawer);
  handle(drawer, 0.04);
  for (const x of [-1, 1]) s.add(s.box(0.05, HIGH * 0.6, 1.2, 0.02), shell, x * (W / 2 - 0.16), -0.1, -0.6, drawer);
  s.add(s.box(W - 0.3, 0.05, 1.2, 0.02), shell, 0, -HIGH * 0.42, -0.6, drawer);
  const inside = s.halo('#8a6bff', 1.9, 0.6, 0, 0.25, -0.45, drawer);
  const card = (colour, glow) => {
    const f = new THREE.Shape();
    f.moveTo(-0.58, -0.36).lineTo(0.58, -0.36).lineTo(0.58, 0.26).lineTo(-0.05, 0.26).lineTo(-0.13, 0.38).lineTo(-0.58, 0.38);
    return [new THREE.ExtrudeGeometry(f, { depth: 0.035, bevelSize: 0.015, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -0.017), s.solid(colour, { glow })];
  };
  const tones = ['#8a55ff', '#4f7dff', '#c3b4ff'];
  for (let i = 0; i < 7; i++) s.add(...card(tones[i % 3], 0.2), 0, 0.06, -0.14 - i * 0.14, drawer).rotation.x = -0.1;

  const cloud = s.group(1.3, 3.05, -0.1);
  const puff = s.solid('#d8d0ff', { glow: 0.2 });
  for (const [x, y, z, r] of [[-0.78, -0.06, 0, 0.42], [-0.28, 0.2, 0, 0.6], [0.36, 0.12, 0.02, 0.53], [0.86, -0.08, 0, 0.38], [0.05, -0.14, 0.12, 0.5]]) s.add(new THREE.SphereGeometry(r, 48, 32), puff, x, y, z, cloud);
  const shine = s.halo('#7a6bff', 3.8, 0.4, 0, 0, -0.5, cloud);
  // what the cloud gives back: light on a small pad
  const PAD = [1.45, 0, 0.55];
  s.add(new THREE.CylinderGeometry(0.62, 0.68, 0.12, 64), s.solid('#4537a0'), PAD[0], 0.06, PAD[2]);
  const pad = s.add(new THREE.TorusGeometry(0.6, 0.028, 8, 72).rotateX(Math.PI / 2), s.neon(2), PAD[0], 0.13, PAD[2]);
  const globe = s.group(PAD[0], 0.85, PAD[2]);
  s.add(new THREE.SphereGeometry(0.34, 40, 28), s.glass(SKY, { clear: 0.6, glow: 0.25 }), 0, 0, 0, globe);
  for (const a of [0, 1, 2]) s.add(new THREE.TorusGeometry(0.35, 0.01, 8, 64), s.neon(1.8), 0, 0, 0, globe).rotation.y = (a * Math.PI) / 3;
  s.add(new THREE.TorusGeometry(0.35, 0.01, 8, 64).rotateX(Math.PI / 2), s.neon(1.8), 0, 0, 0, globe);
  const drops = s.sparkles(12, (r) => [PAD[0] + (r() - 0.5) * 0.7, 1.2, PAD[2] - 0.3 + (r() - 0.5) * 0.4], { rise: 1.4, rounds: 2, size: 0.04 });

  const N = 4;
  const fliers = Array.from({ length: N }, (_, i) => s.add(...card(tones[i % 3], 0.45)));
  const start = new THREE.Vector3();
  const path = new THREE.CubicBezierCurve3(start, new THREE.Vector3(-0.9, 3.7, 1.1), new THREE.Vector3(0.1, 3.9, 0.9), new THREE.Vector3(1.25, 3.02, 0.1));
  return {
    view: { high: 1.65, far: 21.5, pitch: 0.28 },
    move(k) {
      const slide = 0.86 + Math.sin(k * TAU) * 0.05;
      drawer.position.z = D / 2 + slide;
      inside.material.opacity = 0.5 + 0.15 * Math.cos(k * TAU * N);
      unit.updateMatrixWorld();
      drawer.updateMatrixWorld();
      start.set(0, 0.1, -0.5).applyMatrix4(drawer.matrix).applyMatrix4(unit.matrix);
      let hit = 0;
      fliers.forEach((m, i) => {
        const f = wrap(k + i / N);
        const u = clamp(f / 0.8);
        const go = u * u * (3 - 2 * u);
        path.getPoint(go, m.position);
        m.rotation.set(-0.1 + Math.sin(u * Math.PI) * -0.35, 0.42 * (1 - go) + Math.sin(u * Math.PI) * 0.5, Math.sin(u * Math.PI) * -0.4);
        m.scale.setScalar(Math.max(0.001, ease(u, 0, 0.1) * (1 - ease(u, 0.72, 1) * 0.75) * (u < 1 ? 1 : 0)));
        hit += ease(f, 0.74, 0.8) * (1 - ease(f, 0.8, 0.98));
      });
      cloud.position.y = 3.05 + Math.sin(k * TAU * 2) * 0.06;
      cloud.scale.setScalar(1 + hit * 0.035);
      puff.emissiveIntensity = 0.16 + hit * 0.22;
      shine.material.opacity = 0.35 + hit * 0.35;
      globe.rotation.y = (k * TAU) / 3;
      globe.position.y = 0.86 + Math.sin(k * TAU * 2 + 1) * 0.05;
      pad.material.uniforms.power.value = 1.6 + hit * 1.2;
      drops(1 - k);
    },
  };
}

/** Sand of light runs through a glass, and the glass turns itself over. */
function hourglass(s) {
  const { THREE } = s;
  s.island(5.1, 5.1, Math.PI / 4);
  s.add(new THREE.CylinderGeometry(1.45, 1.55, 0.2, 80), s.solid('#4537a0'), 0, 0.1, 0);
  s.add(new THREE.TorusGeometry(1.46, 0.028, 8, 110).rotateX(Math.PI / 2), s.neon(2), 0, 0.2, 0);
  const H = 1.3;
  const MID = 0.22 + H + 0.24;
  const clock = s.group(0, MID, 0);
  /** Width of the glass, by distance from its waist. */
  const wide = (y) => 0.075 + 0.86 * Math.sin((Math.min(1, Math.max(0, y) / (H * 0.62)) * Math.PI) / 2) ** 1.7 * (y > H * 0.8 ? Math.sqrt(Math.max(0, 1 - ((y - H * 0.8) / (H * 0.36)) ** 2)) : 1);
  const bulb = [];
  for (let i = -60; i <= 60; i++) bulb.push(new THREE.Vector2(wide((Math.abs(i) / 60) * H) + 0.035, (i / 60) * H));
  s.add(new THREE.LatheGeometry(bulb, 96), s.glass(SKY, { clear: 0.93, glow: 0.02, roughness: 0.08, thickness: 0.15, side: THREE.DoubleSide, edge: 0.9 }), 0, 0, 0, clock);
  for (const y of [-1, 1]) {
    s.add(new THREE.CylinderGeometry(1.18, 1.18, 0.16, 80), s.solid('#b7a8ff', { glow: 0.1 }), 0, y * (H + 0.1), 0, clock);
    s.add(new THREE.TorusGeometry(1.185, 0.026, 8, 100).rotateX(Math.PI / 2), s.neon(2.2), 0, y * (H + 0.1), 0, clock);
  }
  for (let i = 0; i < 3; i++) {
    // one at the back: turned over, the three stand where they stood
    const a = (i / 3) * TAU + Math.PI;
    s.add(new THREE.CylinderGeometry(0.05, 0.05, H * 2 + 0.1, 20), s.solid(MILK, { glow: 0.12 }), Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05, clock);
    s.add(new THREE.SphereGeometry(0.09, 24, 16), s.solid(VIOLET, { glow: 0.35 }), Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05, clock);
  }

  // How much sand lies below each height, so that none is lost on the way.
  const M = 400;
  const sum = [0];
  for (let i = 1; i <= M; i++) sum.push(sum[i - 1] + wide(((i - 0.5) / M) * H) ** 2);
  const inside = (y) => {
    const i = clamp(y / H) * M;
    const n = Math.min(M - 1, Math.floor(i));
    return lerp(sum[n], sum[n + 1], i - n);
  };
  const upTo = (v) => {
    let n = 0;
    while (n < M - 1 && sum[n + 1] < v) n++;
    return ((n + clamp((v - sum[n]) / (sum[n + 1] - sum[n]))) / M) * H;
  };
  const ALL = sum[M] * 0.56;
  const sand = s.solid('#7a45ff', { glow: 0.75, roughness: 0.5, edge: 0.5 });
  const heaps = [1, -1].map((side) => {
    const m = s.add(new THREE.BufferGeometry(), sand, 0, 0, 0, clock);
    m.castShadow = false;
    return { m, side };
  });
  /** Sand between two distances from the waist; `tip` lifts the middle of the side facing the waist, `dip` lowers the other. */
  function fill({ m, side }, from, to, tip = 0, dip = 0) {
    m.geometry.dispose();
    m.visible = to - from > 0.012;
    if (!m.visible) return;
    const points = [new THREE.Vector2(0, from - tip)];
    for (let i = 0; i <= 30; i++) {
      const y = lerp(from, to, i / 30);
      points.push(new THREE.Vector2(wide(y) * 0.97, y));
    }
    points.push(new THREE.Vector2(0, to - dip));
    m.geometry = new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(p.x, p.y * side)), 72);
    if (side < 0) {
      // mirrored, so the faces need turning round
      const i = m.geometry.index.array;
      for (let n = 0; n < i.length; n += 3) [i[n], i[n + 1]] = [i[n + 1], i[n]];
      m.geometry.computeVertexNormals();
    }
  }
  const stream = s.add(new THREE.CylinderGeometry(0.022, 0.03, 1, 14).translate(0, -0.5, 0), s.light('#a27bff', 2), 0, 0, 0, clock);
  const grains = Array.from({ length: 22 }, (_, i) => s.add(new THREE.OctahedronGeometry(0.03 + (i % 3) * 0.008), s.light(i % 2 ? '#c9b8ff' : '#8fb0ff', 2.1), 0, 0, 0, clock));
  const shine = s.halo('#7a4bff', 4.4, 0.45, 0, MID, -0.8);
  const rise = s.sparkles(18, (r) => [(r() - 0.5) * 3.6, 0.6 + r() * 1.6, -0.8 + r() * 1.4], { rise: 1.4 });
  const RUN = 0.76;
  return {
    view: { high: 1.55, far: 21, pitch: 0.24 },
    move(k) {
      const q = clamp((k - 0.015) / (RUN - 0.015));
      const turn = ease(k, 0.79, 0.97);
      clock.rotation.z = -turn * Math.PI;
      clock.position.y = MID + Math.sin(turn * Math.PI) * 0.42;
      if (k < 0.79) {
        const left = upTo(ALL * (1 - q));
        fill(heaps[0], 0, left, 0, Math.min(0.16, left * 0.4) * ease(q, 0, 0.1));
        const got = upTo(sum[M] - ALL * q);
        fill(heaps[1], got, H, Math.min(0.2, (H - got) * 0.7) * (1 - ease(k, RUN, 0.79)));
      } else {
        // it slides from the foot of the glass to its waist as the glass goes over
        fill(heaps[0], 0, 0);
        const from = lerp(upTo(sum[M] - ALL), 0, ease(turn, 0.35, 0.95));
        fill(heaps[1], from, upTo(inside(from) + ALL));
      }
      const flow = ease(q, 0, 0.02) * (1 - ease(q, 0.985, 1));
      const land = upTo(sum[M] - ALL * q);
      stream.visible = flow > 0.01;
      stream.scale.set(flow, Math.max(0.01, land), flow);
      grains.forEach((g, i) => {
        const f = wrap(k * 14 + i / 22);
        const a = i * 2.4;
        const out = f > 0.72 ? (f - 0.72) / 0.28 : 0;
        const fall = Math.min(1, f / 0.72) ** 2;
        g.position.set(Math.sin(a) * (0.03 + out * 0.3), -land * fall + Math.sin(out * Math.PI) * 0.13 + 0.03, Math.cos(a) * (0.03 + out * 0.3));
        g.scale.setScalar(Math.max(0.001, flow * (1 - out)));
      });
      shine.material.opacity = 0.4 + 0.08 * Math.sin(k * TAU * 2);
      rise(k);
    },
  };
}

export const insights = { team, cabinet, hourglass };
