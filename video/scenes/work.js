/** Four scenes for the projects on Our Work. */
import { BLUE, INK, LILAC, MILK, SKY, TAU, VIOLET, clamp, ease, lerp, wrap } from './stage.js';

const heart = (THREE, r) => {
  const h = new THREE.Shape();
  h.moveTo(0, -r).bezierCurveTo(-r * 1.6, r * 0.1, -r * 0.9, r * 1.25, 0, r * 0.45).bezierCurveTo(r * 0.9, r * 1.25, r * 1.6, r * 0.1, 0, -r);
  return h;
};
const thick = (THREE, shape, depth) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, -depth / 2);

/** A perfume bottle on its stand, a gift that opens, a shopping bag. */
function brand(s) {
  const { THREE } = s;
  s.island(5.3, 5.3, Math.PI / 4);
  const stand = (x, z, r, h) => {
    s.add(new THREE.CylinderGeometry(r, r + 0.05, h, 72), s.glass('#7f6cf0', { clear: 0.45, glow: 0.1 }), x, h / 2, z);
    s.add(new THREE.TorusGeometry(r, 0.022, 8, 96).rotateX(Math.PI / 2), s.neon(1.9), x, h, z);
  };
  stand(0, -0.35, 1, 0.95);
  const bottle = s.group(0, 0.97, -0.35);
  const round = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 72);
  s.add(round([[0, 0], [0.6, 0], [0.68, 0.06], [0.7, 0.16], [0.7, 1.2], [0.62, 1.4], [0.36, 1.52], [0.24, 1.58], [0.24, 1.72], [0, 1.72]]), s.glass(SKY, { clear: 0.85, glow: 0.05 }), 0, 0, 0, bottle);
  s.add(round([[0, 0.08], [0.58, 0.08], [0.61, 0.14], [0.61, 1.02], [0, 1.02]]), s.solid('#6a30e8', { glow: 0.75, edge: 0.4 }), 0, 0, 0, bottle);
  s.add(new THREE.CylinderGeometry(0.29, 0.29, 0.46, 48), s.solid(MILK, { glow: 0.08 }), 0, 1.95, 0, bottle);
  s.add(new THREE.TorusGeometry(0.27, 0.03, 10, 48).rotateX(Math.PI / 2), s.light('#b89bff', 1.9), 0, 1.71, 0, bottle);
  const badge = s.add(new THREE.TorusGeometry(0.24, 0.022, 10, 56), s.light('#dcd2ff', 1.6), 0, 0.64, 0.72, bottle);
  const gem = s.add(new THREE.OctahedronGeometry(0.13), s.light('#c9d8ff', 1.7), 0, 0.64, 0.74, bottle);
  const aura = s.halo('#7a48ff', 4.2, 0.5, 0, 1.9, -0.7);

  const gift = s.group(-1.75, 0, 0.55);
  gift.rotation.y = 0.35;
  s.add(s.box(1.05, 0.86, 1.05, 0.05), s.solid('#b7a6ff', { glow: 0.1 }), 0, 0.45, 0, gift);
  for (const [w, d] of [[0.17, 1.07], [1.07, 0.17]]) s.add(s.box(w, 0.87, d, 0.02), s.solid(VIOLET, { glow: 0.45 }), 0, 0.45, 0, gift);
  const shine = s.halo('#a58bff', 1.7, 0, 0, 1.05, 0, gift);
  const lid = s.group(0, 0.92, 0, gift);
  s.add(s.box(1.15, 0.2, 1.15, 0.05), s.solid('#cabdff', { glow: 0.12 }), 0, 0.06, 0, lid);
  for (const [w, d] of [[0.17, 1.17], [1.17, 0.17]]) s.add(s.box(w, 0.215, d, 0.02), s.solid(VIOLET, { glow: 0.45 }), 0, 0.06, 0, lid);
  for (const side of [-1, 1]) s.add(new THREE.TorusGeometry(0.16, 0.05, 12, 40), s.solid(VIOLET, { glow: 0.45 }), side * 0.16, 0.28, 0, lid).rotation.set(0, 0.5 * side, side * 0.5);

  const bag = s.group(1.75, 0, 0.5);
  bag.rotation.y = -0.4;
  s.add(s.box(1.15, 1.3, 0.55, 0.04), s.solid('#5a7cff', { glow: 0.16 }), 0, 0.66, 0, bag);
  s.add(new THREE.PlaneGeometry(0.62, 0.05), s.light('#dcd8ff', 1.3), 0, 0.6, 0.29, bag);
  s.add(new THREE.PlaneGeometry(0.36, 0.05), s.light('#dcd8ff', 1.3), 0, 0.46, 0.29, bag);
  for (const z of [-0.18, 0.18]) s.add(s.tube([[-0.26, 1.28, z], [-0.24, 1.62, z], [0, 1.8, z], [0.24, 1.62, z], [0.26, 1.28, z]], 0.024), s.neon(1.7), 0, 0, 0, bag);
  const colours = [VIOLET, BLUE, MILK].map((c, i) => s.add(new THREE.SphereGeometry(0.21, 40, 28), s.solid(c, { glow: i < 2 ? 0.35 : 0.1 }), -0.56 + i * 0.56, 0.22, 1.75));
  const rise = s.sparkles(26, (r) => [(r() - 0.5) * 3.4, 0.9 + r() * 1.2, -0.9 + r() * 1.6], { rise: 1.9 });
  const pop = s.sparkles(12, (r) => [(r() - 0.5) * 0.6, 0.8, (r() - 0.5) * 0.6], { rise: 1.5, rounds: 3, parent: gift });
  return {
    view: { high: 1.5, far: 21.5, pitch: 0.3 },
    move(k) {
      bottle.position.y = 1.08 + Math.sin(k * TAU * 2) * 0.07;
      gem.rotation.y = k * TAU * 2;
      badge.scale.setScalar(1 + Math.sin(k * TAU * 2) * 0.03);
      aura.material.opacity = 0.42 + 0.14 * Math.cos(k * TAU * 2);
      const open = ease(k, 0.3, 0.42) * (1 - ease(k, 0.82, 0.94));
      lid.position.y = 0.92 + open * 0.62 + open * Math.sin(k * TAU * 3) * 0.04;
      lid.rotation.set(0, open * 0.5, open * 0.22);
      shine.material.opacity = open * 0.95;
      colours.forEach((m, i) => (m.position.y = 0.24 + Math.max(0, Math.sin(k * TAU * 2 - i * 0.7)) * 0.3));
      rise(k);
      pop(k, open);
    },
  };
}

/** An envelope opens; the invitation inside is a phone, and the guest says yes. */
function invitation(s) {
  const { THREE } = s;
  s.island(5.2, 5.2, Math.PI / 4);
  const W = 3.1;
  const H = 1.95;
  const letter = s.group(0, 0.14, 0.2);
  letter.rotation.x = -0.1;
  letter.scale.setScalar(1.12);
  const paper = s.solid('#b9abff', { glow: 0.08 });
  const front = s.solid('#cdc3ff', { glow: 0.08 });
  s.add(s.box(W, H, 0.05, 0.05), paper, 0, H / 2, -0.06, letter);
  const flat = (points, material, z, parent = letter) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return s.add(new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), material, 0, 0, z, parent);
  };
  flat([[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, H * 0.42], [-W / 2, H]], front, 0.1);
  s.add(s.tube([[-W / 2, H, 0.14], [0, H * 0.42, 0.14]], 0.014), s.neon(1.5), 0, 0, 0, letter);
  s.add(s.tube([[W / 2, H, 0.14], [0, H * 0.42, 0.14]], 0.014), s.neon(1.5), 0, 0, 0, letter);
  s.add(s.tube(s.plate(W + 0.02, H + 0.02, 0.05).getSpacedPoints(120).slice(0, -1).map((p) => [p.x, p.y + H / 2, 0.02]), 0.016, true), s.neon(1.5), 0, 0, 0, letter);
  const flap = s.group(0, H - 0.01, -0.03, letter);
  // matt, or its edge flashes for a moment as it turns
  flat([[-W / 2, 0], [W / 2, 0], [0, -H * 0.7]], s.solid('#a796ff', { glow: 0.1, side: THREE.DoubleSide, clearcoat: 0, roughness: 0.6 }), 0, flap);
  const seal = s.group(0, -H * 0.62, 0.05, flap);
  s.add(new THREE.CylinderGeometry(0.26, 0.28, 0.08, 40).rotateX(Math.PI / 2), s.solid(VIOLET, { glow: 0.4 }), 0, 0, 0, seal);
  s.add(new THREE.ShapeGeometry(heart(THREE, 0.13)), s.light('#e2d8ff', 1.6), 0, -0.01, 0.05, seal);

  const phone = s.group(0, 0, 0.03, letter);
  s.add(s.box(1.2, 1.85, 0.08, 0.07), s.solid('#8f7dff', { glow: 0.12 }), 0, 0, 0, phone);
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 760;
  const g = c.getContext('2d');
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  s.add(new THREE.ShapeGeometry(s.plate(1.1, 1.74, 0.09)), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.35, 1.35, 1.35) }), 0, 0, 0.045, phone);
  map.repeat.set(1 / 1.1, 1 / 1.74);
  map.offset.set(0.5, 0.5);
  function paint(k, yes) {
    const pill = (x, y, w, h, r = h / 2) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
    const back = g.createLinearGradient(0, 0, 480, 760);
    back.addColorStop(0, '#2a1470');
    back.addColorStop(1, '#101c5c');
    g.fillStyle = back;
    g.fillRect(0, 0, 480, 760);
    g.strokeStyle = '#7f63ff';
    g.lineWidth = 3;
    g.strokeRect(34, 34, 412, 692);
    g.save();
    g.translate(240, 230);
    g.scale(1 + 0.06 * Math.sin(k * TAU * 6), 1 + 0.06 * Math.sin(k * TAU * 6));
    g.fillStyle = '#b79bff';
    g.beginPath();
    g.moveTo(0, 74);
    g.bezierCurveTo(-118, -8, -66, -92, 0, -33);
    g.bezierCurveTo(66, -92, 118, -8, 0, 74);
    g.fill();
    g.restore();
    g.fillStyle = '#e6deff';
    pill(120, 372, 240, 20);
    g.fillStyle = '#8f7fe0';
    pill(90, 420, 300, 12);
    pill(130, 450, 220, 12);
    pill(160, 480, 160, 12);
    g.fillStyle = yes > 0.5 ? '#7fb0ff' : '#5b45d6';
    pill(110 - yes * 10, 570 - yes * 4, 260 + yes * 20, 84 + yes * 8);
    if (yes > 0.01) {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 13;
      g.lineCap = g.lineJoin = 'round';
      g.setLineDash([110 * yes, 200]);
      g.beginPath();
      g.moveTo(206, 614);
      g.lineTo(232, 638);
      g.lineTo(280, 590);
      g.stroke();
      g.setLineDash([]);
    }
    map.needsUpdate = true;
  }
  const glow = s.halo('#7a5cff', 4.6, 0, 0, 2.6, -0.4);
  const rise = s.sparkles(26, (r) => [(r() - 0.5) * 3, 1.7 + r() * 0.6, -0.4 + r() * 0.9], { rise: 2.1, rounds: 2 });
  const hearts = [0, 1, 2, 3].map(() => s.add(thick(THREE, heart(THREE, 0.15), 0.05), s.solid('#9a6bff', { glow: 0.7 }), 0, 0, 0));
  return {
    view: { high: 2, far: 22.5, pitch: 0.2 },
    move(k) {
      const open = ease(k, 0.05, 0.18) * (1 - ease(k, 0.86, 0.97));
      const out = ease(k, 0.15, 0.36) * (1 - ease(k, 0.74, 0.88));
      const yes = ease(k, 0.46, 0.52) * (1 - ease(k, 0.9, 0.95));
      // it folds down in front of the phone and opens behind it
      flap.position.z = lerp(0.1, -0.03, open);
      flap.rotation.x = lerp(-0.13, -Math.PI - 0.2, open);
      phone.position.y = 0.97 + out * 1.62 + out * Math.sin(k * TAU * 2) * 0.03;
      phone.position.z = 0.03;
      paint(k, yes);
      glow.material.opacity = 0.15 + out * 0.4;
      rise(k, out);
      hearts.forEach((m, i) => {
        const f = clamp((k - 0.48 - i * 0.045) / 0.3);
        m.position.set((i - 1.5) * 0.62 + Math.sin(f * 5 + i) * 0.1, 2.75 + f * 1.5, 0.6);
        m.rotation.y = Math.sin(f * 6 + i) * 0.5;
        m.scale.setScalar(Math.max(0.001, Math.sin(f * Math.PI) * 1.1));
      });
    },
  };
}

/** Balls of light run down a spiral through three gates, and ride back up on their own. */
function automation(s) {
  const { THREE } = s;
  s.island(5.3, 5.3, Math.PI / 4);
  const R = 1.72;
  const TOP = 3.35;
  const LOW = 0.62;
  const ROUNDS = 2.25;
  const spiral = (u) => {
    const a = u * ROUNDS * TAU + 0.6;
    return new THREE.Vector3(Math.sin(a) * R, lerp(TOP, LOW, u), Math.cos(a) * R);
  };
  const run = [];
  for (let i = 0; i <= 200; i++) run.push(spiral(i / 200));
  const inward = (p, y) => [0.72, 0.4, 0.12].map((r, i) => new THREE.Vector3(p.x * r, lerp(p.y, y, (i + 1) / 3), p.z * r));
  const down = inward(run[200], 0.5);
  const out = inward(run[0], TOP + 0.3).reverse();
  const column = Array.from({ length: 12 }, (_, i) => new THREE.Vector3(0, lerp(0.5, TOP + 0.3, i / 11), 0));
  const path = new THREE.CatmullRomCurve3([...run, ...down, ...column, ...out], true, 'centripetal');
  path.arcLengthDivisions = 1500;

  // A shallow glass channel under the balls.
  const lane = [...out.slice(1), ...run, ...down.slice(0, 2)];
  const SIDES = 9;
  const at = [];
  const faces = [];
  const edges = [[], []];
  lane.forEach((p, i) => {
    const t = lane[Math.min(i + 1, lane.length - 1)].clone().sub(lane[Math.max(i - 1, 0)]).normalize();
    const side = new THREE.Vector3(t.z, 0, -t.x).normalize();
    for (let j = 0; j < SIDES; j++) {
      const a = lerp(-1.25, 1.25, j / (SIDES - 1));
      const q = p.clone().addScaledVector(side, Math.sin(a) * 0.24);
      q.y += 0.06 - Math.cos(a) * 0.24;
      at.push(q.x, q.y, q.z);
      if (j === 0) edges[0].push([q.x, q.y, q.z]);
      if (j === SIDES - 1) edges[1].push([q.x, q.y, q.z]);
      if (i && j) {
        const n = i * SIDES + j;
        faces.push(n, n - 1, n - SIDES, n - 1, n - SIDES - 1, n - SIDES);
      }
    }
  });
  const channel = new THREE.BufferGeometry();
  channel.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  channel.setIndex(faces);
  channel.computeVertexNormals();
  s.add(channel, s.solid('#8d7cf5', { side: THREE.DoubleSide, glow: 0.16, transparent: true, opacity: 0.62 }));
  for (const points of edges) s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 500, 0.02, 8), s.neon(1.7));

  s.add(new THREE.CylinderGeometry(0.27, 0.27, TOP + 0.35, 48, 1, true), s.glass(SKY, { clear: 0.8, glow: 0.12, side: THREE.DoubleSide }), 0, (TOP + 0.35) / 2 + 0.1, 0);
  s.add(new THREE.CylinderGeometry(0.62, 0.72, 0.16, 56), s.solid('#4a3cae'), 0, 0.08, 0);
  s.add(new THREE.TorusGeometry(0.64, 0.025, 8, 64).rotateX(Math.PI / 2), s.neon(2), 0, 0.17, 0);
  const lifts = [0, 1, 2, 3].map(() => s.add(new THREE.TorusGeometry(0.29, 0.022, 8, 48).rotateX(Math.PI / 2), s.light('#8fb0ff', 1.8)));
  s.halo('#5a4bff', 3.4, 0.4, 0, 2, 0);

  // The gates stand where the track passes the front.
  const gates = [0.18, 0.56, 0.98].map((u, i) => {
    const a = u / ROUNDS + (i === 0 ? 0.03 : i === 1 ? 0.24 : 0.46);
    const p = spiral(a);
    const d = spiral(a + 0.002).sub(p).normalize();
    const m = s.add(new THREE.TorusGeometry(0.36, 0.05, 14, 56), s.neon(1.2), p.x, p.y + 0.06, p.z);
    m.lookAt(m.position.clone().add(d));
    return { m, p };
  });
  const N = 12;
  const balls = Array.from({ length: N }, (_, i) => {
    const b = s.group();
    s.add(new THREE.SphereGeometry(0.155, 28, 20), s.light(['#a27bff', '#7f9bff', '#c9d6ff'][i % 3], 1.9), 0, 0, 0, b);
    s.halo('#6f6bff', 0.85, 0.65, 0, 0, 0, b);
    return b;
  });
  const p = new THREE.Vector3();
  return {
    view: { high: 1.7, far: 21.5, pitch: 0.36 },
    move(k) {
      const heat = gates.map(() => 0);
      balls.forEach((b, i) => {
        // colours repeat every three balls, so six places on is the same picture
        path.getPointAt(wrap((i + k * 6) / N), p);
        b.position.copy(p);
        gates.forEach((g, n) => (heat[n] = Math.max(heat[n], 1 - clamp(p.distanceTo(g.p) / 0.7))));
      });
      gates.forEach(({ m }, n) => {
        m.material.uniforms.power.value = 1 + heat[n] * 2.4;
        m.scale.setScalar(1 + heat[n] * 0.1);
      });
      lifts.forEach((m, i) => {
        const f = wrap(k * 3 + i / 4);
        m.position.y = 0.4 + f * (TOP - 0.1);
        m.scale.setScalar(Math.max(0.001, Math.sin(f * Math.PI)));
      });
    },
  };
}

/** A megaphone sends rings of light, hearts and messages across the region. */
function campaign(s) {
  const { THREE } = s;
  s.island(5.3, 5.3, Math.PI / 4);
  const horn = s.group(-0.95, 1.75, 0.35);
  horn.scale.setScalar(1.1);
  const profile = [[0.3, -0.95], [0.34, -0.9], [0.36, -0.2], [0.48, 0.3], [0.72, 0.8], [1.05, 1.18], [1.1, 1.2], [1.08, 1.24], [0.98, 1.2], [0.66, 0.84], [0.42, 0.32], [0.28, -0.1], [0, -0.1]];
  const lathe = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 80).rotateZ(-Math.PI / 2);
  s.add(lathe(profile), s.solid('#c3b6ff', { glow: 0.1, side: THREE.DoubleSide }), 0, 0, 0, horn);
  s.add(new THREE.TorusGeometry(1.09, 0.045, 12, 96).rotateY(Math.PI / 2), s.neon(2.3), 1.2, 0, 0, horn);
  s.add(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 56).rotateZ(Math.PI / 2), s.solid(VIOLET, { glow: 0.3 }), -0.72, 0, 0, horn);
  s.add(new THREE.CylinderGeometry(0.34, 0.24, 0.2, 48).rotateZ(Math.PI / 2), s.solid('#8a74f0'), -1.02, 0, 0, horn);
  s.add(s.box(0.24, 0.85, 0.28, 0.1), s.solid('#8a74f0'), -0.45, -0.68, 0, horn).rotation.z = -0.2;
  const core = s.add(new THREE.SphereGeometry(0.2, 32, 20), s.light('#b8a2ff', 2), 0.45, 0, 0, horn);
  const throat = s.halo('#8f6bff', 2.6, 0.7, 0.75, 0, 0, horn);
  const rings = [0, 1, 2, 3].map(() => s.add(new THREE.TorusGeometry(1, 0.026, 10, 128).rotateY(Math.PI / 2), s.neon(2.2, { transparent: true, depthWrite: false }), 0, 0, 0, horn));
  for (const r of rings) {
    r.material.uniforms.fade = { value: 1 };
    r.material.fragmentShader = r.material.fragmentShader.replace('uniform float power;', 'uniform float power; uniform float fade;').replace('* power, 1.0)', '* power, fade)');
  }
  const bubble = new THREE.Shape();
  bubble.moveTo(-0.22, -0.14).lineTo(-0.2, -0.3).lineTo(-0.04, -0.17).lineTo(0.2, -0.17).quadraticCurveTo(0.3, -0.17, 0.3, -0.07).lineTo(0.3, 0.12).quadraticCurveTo(0.3, 0.22, 0.2, 0.22).lineTo(-0.2, 0.22).quadraticCurveTo(-0.3, 0.22, -0.3, 0.12).lineTo(-0.3, -0.05).quadraticCurveTo(-0.3, -0.12, -0.22, -0.14);
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i / 10) * TAU) * (i % 2 ? 0.12 : 0.27), Math.cos((i / 10) * TAU) * (i % 2 ? 0.12 : 0.27))));
  const play = new THREE.Shape([[-0.15, -0.2], [0.23, 0], [-0.15, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)));
  const news = [0, 1, 2, 3, 1, 0, 3, 2].map((kind) => {
    const m = s.group(0, 0, 0, horn);
    if (kind === 0) s.add(thick(THREE, heart(THREE, 0.2), 0.08), s.solid('#9a5cff', { glow: 0.65 }), 0, 0, 0, m);
    if (kind === 1) {
      s.add(thick(THREE, bubble, 0.08), s.solid('#7f9bff', { glow: 0.4 }), 0, 0, 0, m);
      for (const x of [-0.13, 0, 0.13]) s.add(new THREE.SphereGeometry(0.032, 14, 10), s.light('#ffffff', 1.3), x, 0.025, 0.08, m);
    }
    if (kind === 2) s.add(thick(THREE, star, 0.08), s.solid('#cdbcff', { glow: 0.4 }), 0, 0, 0, m);
    if (kind === 3) {
      s.add(s.box(0.6, 0.44, 0.1, 0.1), s.solid('#4f6fff', { glow: 0.4 }), 0, 0, 0, m);
      s.add(new THREE.ShapeGeometry(play), s.light('#ffffff', 1.3), 0, 0, 0.055, m).scale.setScalar(0.6);
    }
    return m;
  });
  const YAW = -0.5;
  const LIFT = 0.24;
  return {
    view: { high: 1.55, far: 22, pitch: 0.26 },
    move(k) {
      const push = Math.max(0, Math.sin(k * TAU * 4)) ** 3;
      horn.position.y = 1.75 + Math.sin(k * TAU * 2) * 0.06;
      horn.rotation.set(0, YAW + Math.sin(k * TAU) * 0.08, LIFT + push * 0.03, 'YZX');
      core.scale.setScalar(1 + push * 0.5);
      throat.material.opacity = 0.5 + push * 0.4;
      rings.forEach((r, i) => {
        const f = wrap(k * 2 + i / 4);
        r.position.x = 1.25 + f * 2;
        const wide = 1.05 + f * 0.75;
        r.scale.set(1, wide, wide);
        r.material.uniforms.fade.value = ease(f, 0, 0.1) * (1 - f) ** 1.2;
      });
      news.forEach((m, i) => {
        const f = wrap(k + i / 8);
        const a = i * 1.9 + 0.5;
        const wide = 0.25 + ease(f, 0, 0.7) * (0.85 + (i % 3) * 0.2);
        m.position.set(0.7 + f * 2.75, Math.cos(a) * wide, Math.sin(a) * wide);
        // turned back to face the camera
        m.rotation.set(0, -YAW + Math.sin(k * TAU * 2 + i) * 0.35, -LIFT);
        m.scale.setScalar(Math.max(0.001, ease(f, 0.05, 0.28) * (1 - ease(f, 0.82, 1)) * 1.15));
      });
    },
  };
}

export const work = { brand, invitation, automation, campaign };
