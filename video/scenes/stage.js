/**
 * The stage all the small films share: the homepage city's night, its glass
 * and its floating island with a neon edge.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Seconds until a film starts again. */
export const LOOP = 8;
export const TAU = Math.PI * 2;
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const wrap = (k) => ((k % 1) + 1) % 1;
/** 0 before a, 1 after b, eased between. */
export const ease = (v, a, b) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export const VIOLET = '#7b3ff2';
export const BLUE = '#2f62f0';
export const LILAC = '#c9b8ff';
export const SKY = '#b4ccff';
export const MILK = '#efeaff';
export const INK = '#1c1546';

export function createStage(canvas, width, height) {
  const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  // comes out of the tone mapping as the homepage's own night, #08051e
  scene.background = new THREE.Color().setRGB(0.019, 0.0184, 0.03);
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(20, width / height, 1, 200);

  {
    // A pale studio for the glass to reflect.
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#b7aef2', side: THREE.BackSide })));
    const card = (colour, power, w, h, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card('#ffffff', 5, 12, 6, 0, 13, 0);
    card('#ffffff', 4, 3, 12, -12, 5, 5);
    card('#fff4ff', 3, 2, 12, 11, 5, 9);
    card('#8d63ff', 2.4, 7, 9, 13, 2, -6);
    card('#4d7dff', 2.4, 7, 9, -7, 2, -13);
    card('#241c5c', 1, 24, 24, 0, -14, 0);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.03).texture;
    scene.environmentIntensity = 0.26;
  }
  const sun = new THREE.DirectionalLight('#8f97ff', 0.9);
  sun.position.set(-6, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  world.add(sun, sun.target);

  // ---------------------------------------------------------------- materials

  /** Milky glass, brighter toward its edges. `glow` is light gathered inside it. */
  function glass(tint, { clear = 0.7, glow = 0.12, edge = 0.7, ...rest } = {}) {
    const m = new THREE.MeshPhysicalMaterial({
      color: tint,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      transmission: clear,
      thickness: 0.8,
      ior: 1.3,
      attenuationColor: new THREE.Color('#a98bff'),
      attenuationDistance: 4,
      emissive: tint,
      emissiveIntensity: glow,
      ...rest,
    });
    m.customProgramCacheKey = () => `glass ${edge}`;
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float edge = 1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
        vec3 rim = mix(vec3(0.44, 0.2, 1.0), vec3(0.16, 0.38, 1.0), smoothstep(-3.0, 3.0, -vViewPosition.x));
        outgoingLight = mix(outgoingLight, rim, pow(edge, 2.2) * ${edge.toFixed(2)});
        #include <opaque_fragment>`,
      );
    };
    return m;
  }
  const solid = (tint, rest) => glass(tint, { clear: 0, glow: 0.04, roughness: 0.24, ...rest });
  /** Plain light, violet on the left and blue on the right. */
  const neon = (power = 1.6, rest = {}) =>
    new THREE.ShaderMaterial({
      uniforms: { power: { value: power } },
      vertexShader: 'varying float side; void main() { vec4 at = modelMatrix * vec4(position, 1.0); side = at.x; gl_Position = projectionMatrix * viewMatrix * at; }',
      fragmentShader: 'uniform float power; varying float side; void main() { gl_FragColor = vec4(mix(vec3(0.36, 0.13, 1.0), vec3(0.1, 0.3, 1.0), smoothstep(-3.2, 3.2, side)) * power, 1.0); }',
      ...rest,
    });
  const light = (colour, power = 1.6, rest = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), ...rest });

  // ---------------------------------------------------------------- shapes

  const box = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  function add(geometry, material, x = 0, y = 0, z = 0, parent = world) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !(material.isShaderMaterial || material.isMeshBasicMaterial);
    parent.add(m);
    return m;
  }
  const group = (x = 0, y = 0, z = 0, parent = world) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const tube = (points, r = 0.03, closed = false, tension = 0.5) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', tension), 160, r, 8, closed);
  const plate = (w, d, r) => {
    const s = new THREE.Shape();
    const [x, y] = [w / 2, d / 2];
    s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0).lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI).lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  /** A soft dot of light, always facing the camera. */
  const softDot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i++) grad.addColorStop(i / 10, `rgba(255,255,255,${(1 - i / 10) ** 2.4})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  function halo(colour, size, power, x = 0, y = 0, z = 0, parent = world) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: colour, opacity: power, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }

  /** The floating island: dark glass, a line of neon round its edge. Its top is y = 0. */
  function island(w, d, spin) {
    const g = group();
    g.rotation.y = spin;
    const slab = new THREE.ExtrudeGeometry(plate(w - 0.1, d - 0.1, 0.8), { depth: 0.3, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 24 }).rotateX(-Math.PI / 2);
    add(slab, solid('#1d1650', { roughness: 0.3, edge: 0.2 }), 0, -0.35, 0, g);
    for (const [grow, y, r, power] of [[0.02, -0.17, 0.045, 1.9], [-0.55, 0.012, 0.012, 0.9]]) {
      const points = plate(w + grow, d + grow, 0.8 + grow / 2).getSpacedPoints(120).slice(0, -1).map((p) => [p.x, y, p.y]);
      add(tube(points, r, true), neon(power), 0, 0, 0, g);
    }
    return g;
  }
  const floor = add(
    new THREE.PlaneGeometry(17, 13).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: softDot, color: '#5b34d8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
    0, -2.2, 0, scene,
  );
  const behind = halo('#3a22a8', 13, 0.4, 0, 1.6, -5, scene);
  behind.renderOrder = -1;

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), 0.42, 0.7, 0.55));
  composer.addPass(new OutputPass());

  const eye = new THREE.Vector3();
  /** Draws one moment, from a camera that sways gently while the island floats. */
  function draw(k, { high = 1.25, far = 27, yaw = 0, pitch = 0.42 } = {}) {
    const a = yaw + Math.sin(k * TAU) * 0.16;
    const b = pitch + Math.sin(k * TAU + 1.2) * 0.025;
    world.position.y = Math.sin(k * TAU * 2) * 0.05;
    eye.set(0, high, 0);
    camera.position.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(far).add(eye);
    camera.lookAt(eye);
    composer.render();
  }

  /** Bits of light that rise and fade, each on its own round. */
  function sparkles(n, place, { rise = 1.6, size = 0.05, rounds = 1, colours = [LILAC, '#8fb0ff', '#9a78ff'], parent = world } = {}) {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bits = Array.from({ length: n }, (_, i) => {
      const [x, y, z] = place(rnd, i);
      return { m: add(new THREE.OctahedronGeometry(size * (0.6 + rnd() * 0.8)), light(colours[i % colours.length], 1.9), x, y, z, parent), y, from: rnd(), sway: rnd() * TAU, x };
    });
    return (k, power = 1) =>
      bits.forEach(({ m, x, y, from, sway }) => {
        const f = wrap(k * rounds + from);
        m.position.x = x + Math.sin(f * TAU + sway) * 0.08;
        m.position.y = y + f * rise;
        m.rotation.y = f * TAU;
        m.scale.setScalar(Math.max(0.001, Math.sin(f * Math.PI) * power));
      });
  }

  return { THREE, world, sparkles, glass, solid, neon, light, box, add, group, tube, plate, halo, island, draw, floor };
}
