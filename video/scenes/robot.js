import { LILAC, TAU, clamp, lerp } from './stage.js';

/** A friendly glass robot. `pose` moves it; `from` sets it apart from the others. */
export function robot(s, parent = s.world, { from = 0, look = 0.38 } = {}) {
  const { THREE } = s;
  const bot = s.group(0, 0, 0, parent);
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
  return {
    bot,
    dark,
    pose(k) {
      const nod = Math.sin(k * TAU * 2 + from);
      head.position.y = 2.55 + nod * 0.05;
      head.rotation.set(0.05 + nod * 0.03, Math.sin(k * TAU + from) * look, Math.sin(k * TAU * 2 + 1 + from) * 0.04);
      const blink = [0.2, 0.26, 0.72].reduce((b, at) => {
        const away = Math.abs(k - ((at + from * 0.13) % 1));
        return Math.min(b, clamp(Math.min(away, 1 - away) / 0.012));
      }, 1);
      eyes.forEach((e) => (e.scale.y = lerp(0.12, 1, blink)));
      hands.forEach((h, i) => h.position.set((i ? 1 : -1) * 1.02, 1.15 + Math.sin(k * TAU * 2 + i * 2 + from) * 0.12, 0.42));
      const beat = 0.5 + 0.5 * Math.cos(k * TAU * 4 + from);
      tip.scale.setScalar(0.9 + beat * 0.2);
      tipGlow.material.opacity = 0.35 + beat * 0.4;
    },
  };
}
