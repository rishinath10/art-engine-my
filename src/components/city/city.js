/**
 * Little KL: a miniature Kuala Lumpur in frosted glass, one building per service.
 * Drawn with three.js and only fetched on the Services page, after everything else.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * canvas   where to draw; its parent decides the size
 * labels   { [slug]: HTMLElement } moved to follow the buildings
 * small    a phone: fewer pixels, smaller textures
 * onPick   called with a slug, or null for a tap on nothing
 * onHover  the same, for a mouse
 * onTired  the device cannot keep up, even at the lowest setting
 */
export async function createCity({ canvas, labels: labelElements = {}, small = false, onPick, onHover, onTired }) {
  let seed = 11;
  const rnd = (a = 0, b = 1) => {
    seed = (seed * 16807) % 2147483647;
    return a + ((b - a) * seed) / 2147483647;
  };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const sharpest = Math.min(devicePixelRatio, small ? 1.75 : 2);
  renderer.setPixelRatio(sharpest);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const city = new THREE.Group();
  scene.add(city);
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 200);

  const VIOLET = '#7b3ff2';
  const BLUE = '#2f62f0';
  const LILAC = '#c9b8ff';
  const SKY = '#b4ccff';
  const MILK = '#efeaff';

  // ---------------------------------------------------------------- light

  {
    // A pale studio; the dark cards give the glass its edges.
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
    card('#fff4ff', 3, 2, 12, 5, 5, 13);
    card('#8d63ff', 2.4, 7, 9, 13, 2, -6);
    card('#4d7dff', 2.4, 7, 9, -7, 2, -13);
    card('#241c5c', 1, 10, 4, 10, 0, 10);
    card('#241c5c', 1, 24, 24, 0, -14, 0);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.03).texture;
    scene.environmentIntensity = 0.8;
  }
  const sun = new THREE.DirectionalLight('#fff6ff', 2.1);
  sun.position.set(-9, 17, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  // Nothing that casts a shadow moves, so it is worked out once.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 16, bottom: -14, near: 1, far: 50 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  city.add(sun, sun.target);

  // ---------------------------------------------------------------- opal glass

  /**
   * Milky glass: solid, but light seems to gather inside it. The tint deepens
   * toward the ground, edges carry colour, and floors and lit windows are drawn
   * in the shader so that they cost nothing.
   */
  const clock = { value: 0 };
  function opal(extra = {}) {
    const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.06, ...extra });
    m.onBeforeCompile = (s) => {
      s.uniforms.clock = clock;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 kind; varying vec4 vKind; varying vec3 vAt; varying vec3 vFace;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = kind; vAt = position; vFace = normal;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float clock; varying vec4 vKind; varying vec3 vAt; varying vec3 vFace;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`,
        )
        .replace(
          '#include <color_fragment>',
          `vec3 tint = vColor.rgb;
          // milky at the top and on flat roofs, deeper below
          float rise = clamp(vAt.y / max(vKind.w, 0.5), 0.0, 1.0);
          vec3 body = mix(tint, mix(tint, vec3(1.0), 0.72), smoothstep(0.0, 1.0, rise) * 0.75 + 0.1);
          body = mix(body, mix(tint, vec3(1.0), 0.8), smoothstep(0.6, 0.95, vFace.y));
          body *= mix(0.8, 1.0, smoothstep(0.0, 0.55, vAt.y));
          vec3 lamp = vec3(0.0);
          if (vKind.x > 0.0 && abs(vFace.y) < 0.4) {
            float across = abs(vFace.x) > abs(vFace.z) ? vAt.z : vAt.x;
            vec2 grid = vec2(across * vKind.x * 0.85, vAt.y * vKind.x);
            vec2 cell = floor(grid);
            vec2 in_ = fract(grid);
            vec2 soft = fwidth(grid) * 1.2;
            float floorLine = 1.0 - smoothstep(0.06, 0.06 + soft.y, min(in_.y, 1.0 - in_.y));
            float fade = 1.0 - smoothstep(0.35, 0.9, soft.y);
            body = mix(body, tint * 0.72, floorLine * 0.5 * fade);
            float pane = smoothstep(0.14, 0.14 + soft.x, in_.x) * smoothstep(0.14, 0.14 + soft.x, 1.0 - in_.x) * smoothstep(0.24, 0.24 + soft.y, in_.y) * smoothstep(0.2, 0.2 + soft.y, 1.0 - in_.y);
            float luck = hash(cell + vKind.z);
            float on = step(1.0 - vKind.y, luck) * (0.75 + 0.25 * sin(clock * (0.4 + luck) + luck * 40.0));
            body = mix(body, tint * 0.8, pane * 0.22 * fade);
            lamp = mix(vec3(0.42, 0.2, 1.0), vec3(0.14, 0.36, 1.0), hash(cell.yx + 3.0)) * pane * on * fade;
          }
          diffuseColor.rgb = mix(body, body * 0.35 + lamp * 0.8, clamp(lamp.b * 1.4, 0.0, 1.0));`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lamp * 0.95 + tint * 0.07;')
        .replace(
          '#include <transmission_fragment>',
          `#include <transmission_fragment>
          #ifdef USE_TRANSMISSION
            // where nothing stands behind the glass, the pale page does
            totalDiffuse += material.transmission * (1.0 - transmitted.a) * diffuseColor.rgb * vec3(0.98, 0.97, 1.08);
          #endif`,
        )
        .replace(
          '#include <opaque_fragment>',
          `#ifdef USE_TRANSMISSION
            material.transmissionAlpha = 1.0; // solid against the page
          #endif
          float edge = 1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
          vec3 rim = mix(vec3(0.44, 0.2, 1.0), vec3(0.16, 0.38, 1.0), smoothstep(-6.0, 6.0, vAt.x - vAt.z));
          outgoingLight = mix(outgoingLight, rim, pow(edge, 3.0) * 0.5);
          #include <opaque_fragment>`,
        );
    };
    return m;
  }
  // Frosted: light and shapes come through, blurred, so it stays milky rather than clear.
  const glass = opal({ transmission: 0.76, roughness: 0.3, thickness: 0.9, ior: 1.3, attenuationColor: new THREE.Color('#a98bff'), attenuationDistance: 5, specularIntensity: 1 });
  const solidGlass = opal({ roughness: 0.2 });
  const glassSmooth = opal({ roughness: 0.14 });

  /** Everything that never moves is gathered here and becomes a few big meshes. */
  const still3d = [];
  const solid3d = [];
  const cores = [];
  const colour = new THREE.Color();
  /** floors: lines per unit of height, lights: share of lit windows. */
  function dress(g, tint, { floors = 0, lights = 0, top } = {}) {
    let out = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(out.attributes)) if (name !== 'position' && name !== 'normal') out.deleteAttribute(name);
    const n = out.attributes.position.count;
    out.computeBoundingBox();
    const high = top ?? out.boundingBox.max.y;
    colour.set(tint);
    const c = new Float32Array(n * 3);
    const k = new Float32Array(n * 4);
    const own = rnd(0, 99);
    for (let i = 0; i < n; i++) {
      c.set([colour.r, colour.g, colour.b], i * 3);
      k.set([floors, lights, own, high], i * 4);
    }
    out.setAttribute('color', new THREE.BufferAttribute(c, 3));
    out.setAttribute('kind', new THREE.BufferAttribute(k, 4));
    return out;
  }
  const put = (g, tint, x, y, z, options = {}) => {
    if (options.spin) g.rotateY(options.spin);
    g.translate(x, y, z);
    (options.solid || options.top === 1 || options.top === 9 || options.top === 99 ? solid3d : still3d).push(dress(g, tint, options));
  };
  /** A column of light inside the glass: violet at the foot, blue-white above. */
  const core = (x, z, r, h, power = 1) => cores.push({ x, z, r, h, power });
  const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(0, h / 2, 0);
  const footprints = [];
  const shade = (x, z, w, d = w, spin = 0) => footprints.push([x, z, w, d, spin]);

  const extrude = (shape, height, bevel = 0.03) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: height - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 24 });
    return g.rotateX(-Math.PI / 2).translate(0, bevel, 0);
  };
  const polygon = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const rounded = (half, r, halfB = half) => {
    const s = new THREE.Shape();
    s.moveTo(-half + r, -halfB).lineTo(half - r, -halfB).absarc(half - r, -halfB + r, r, -Math.PI / 2, 0);
    s.lineTo(half, halfB - r).absarc(half - r, halfB - r, r, 0, Math.PI / 2);
    s.lineTo(-half + r, halfB).absarc(-half + r, halfB - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-half, -halfB + r).absarc(-half + r, -halfB + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };

  // ---------------------------------------------------------------- the island

  const LAND = 10;
  put(extrude(rounded(LAND, 2.6), 0.75, 0.16), '#c4b6fb', 0, -0.75, 0, { top: 0.4, solid: true });
  put(extrude(rounded(LAND - 0.5, 2.3), 0.5, 0.14), '#8f6df2', 0, -1.28, 0, { top: 0.4, solid: true });
  put(extrude(rounded(LAND - 1.5, 1.9), 0.45, 0.14), '#4f74f2', 0, -1.74, 0, { top: 0.4, solid: true });

  const TRACK = 8.25;
  const ROAD = 9.15;
  const LAKE = { x: 0.3, z: 1.75, r: 1.5 };

  // ---------------------------------------------------------------- the six landmarks

  const anchors = [];
  const hits = [];
  /** roof: where the label stands. w, h: the block a tap has to land on. rim: label hangs below the island instead. */
  const anchor = (slug, x, roof, z, w, h, rim) => {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, w).translate(x, h / 2, z));
    hit.userData.slug = slug;
    hit.updateMatrixWorld();
    hits.push(hit);
    anchors.push({ slug, at: new THREE.Vector3(x, roof, z), rim: rim && new THREE.Vector3(...rim), look: new THREE.Vector3(x, h * 0.5, z), near: Math.max(20, h * 3.9) });
  };

  // Petronas Twin Towers
  {
    const star = (r) => polygon(Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * TAU) * r * (i % 2 ? 0.86 : 1), Math.sin((i / 16) * TAU) * r * (i % 2 ? 0.86 : 1)]));
    const cx = -2.2;
    const cz = -2.6;
    const dx = 1.02;
    const levels = [[0.95, 0, 5.3], [0.84, 5.3, 6.5], [0.7, 6.5, 7.35], [0.53, 7.35, 7.95], [0.34, 7.95, 8.4]];
    for (const side of [-1, 1]) {
      const x = cx + side * dx;
      const z = cz - side * dx;
      for (const [r, y0, y1] of levels) {
        put(extrude(star(r), y1 - y0), side < 0 ? '#a78bff' : '#8fa9ff', x, y0, z, { floors: 3.2, lights: 0.16, top: 8.6 });
        put(extrude(star(r + 0.07), 0.09, 0.02), MILK, x, y1 - 0.06, z, { top: 1 });
      }
      for (let y = 0.6; y < 5; y += 0.62) put(extrude(star(1), 0.05, 0.015), MILK, x, y, z, { top: 1 });
      put(new THREE.CylinderGeometry(0.1, 0.24, 0.5, 20), LILAC, x, 8.6, z, { top: 9 });
      put(new THREE.SphereGeometry(0.13, 20, 14), MILK, x, 8.95, z, { top: 1 });
      put(new THREE.CylinderGeometry(0.012, 0.05, 1.5, 12), LILAC, x, 9.7, z, { top: 9 });
      // the round annex at the foot of each tower
      put(new THREE.CylinderGeometry(0.52, 0.52, 3.5, 32).translate(0, 1.75, 0), '#b7a4ff', x + side * 0.95, 0, z - side * 0.95, { floors: 3.2, lights: 0.12 });
      core(x, z, 0.42, 7.6, 1.25);
      shade(x, z, 2.1);
      shade(x + side * 0.95, z - side * 0.95, 1.2);
    }
    const length = dx * 2 * Math.SQRT2;
    for (const y of [3.55, 3.8]) put(box(length - 1.5, 0.13, 0.32, 0.04), MILK, cx, y, cz, { spin: Math.PI / 4, top: 1 });
    for (const s of [-1, 1]) {
      const strut = new THREE.CylinderGeometry(0.045, 0.045, 1.25, 10).rotateZ(s * 0.62).translate(s * 0.36, 3.05, 0).rotateY(Math.PI / 4);
      put(strut, LILAC, cx, 0, cz);
    }
    put(extrude(rounded(1.9, 0.5, 1.25), 0.55, 0.06), '#d8ccff', cx + 1.05, 0, cz + 1.05, { spin: Math.PI / 4, floors: 4, lights: 0.4 });
    shade(cx + 1, cz + 1, 3.8, 2.6, Math.PI / 4);
    anchor('digital-transformation', cx, small ? 12.3 : 10.6, cz, 4.2, 9);
  }

  // KL Tower on its green hill
  const mast = new THREE.Vector3(-6.1, 0, 2.05);
  {
    const { x, z } = mast;
    put(new THREE.SphereGeometry(2.6, 48, 24, 0, TAU, 0, 0.72).translate(0, -1.95, 0), '#a9bcff', x, 0, z, { top: 1 });
    const profile = [[0.42, 0.5], [0.3, 0.75], [0.2, 1.1], [0.17, 4.5], [0.24, 4.72], [0.56, 5.0], [0.68, 5.14], [0.7, 5.28], [0.64, 5.42], [0.5, 5.5], [0.46, 5.62], [0.3, 5.72], [0.2, 5.92], [0.09, 6.0], [0.075, 6.8], [0.045, 6.85], [0.035, 7.6], [0.001, 7.9]].map(([r, y]) => new THREE.Vector2(r, y));
    put(new THREE.LatheGeometry(profile, 48), '#8fb0ff', x, 0, z, { top: 7 });
    for (const [r, y] of [[0.71, 5.2], [0.68, 5.36]]) put(new THREE.TorusGeometry(r, 0.025, 8, 48).rotateX(Math.PI / 2), VIOLET, x, y, z, { top: 99 });
    shade(x, z, 4);
    anchor('agentic-ai-solutions', x, 8.35, z, 2.4, 7.5);
  }

  // Merdeka 118: a folded crystal
  {
    const x = 5.9;
    const z = -5.5;
    const rings = [[1.42, 0, 0], [1.36, 3, 1], [1.12, 5.9, 0], [0.8, 8, 1], [0.34, 9.1, 0]].map(([r, y, odd]) =>
      Array.from({ length: 4 }, (_, i) => new THREE.Vector3(Math.cos(((i + odd / 2) / 4) * TAU) * r + (y > 9 ? 0.14 : 0), y, Math.sin(((i + odd / 2) / 4) * TAU) * r)));
    const at = [];
    const face = (a, b, c) => {
      // keep every face turned outwards
      const normal = b.clone().sub(a).cross(c.clone().sub(a));
      const out = a.clone().add(b).add(c).setY(0);
      at.push(...(normal.dot(out) > 0 ? [a, b, c] : [a, c, b]).flatMap((v) => v.toArray()));
    };
    for (let k = 0; k < rings.length - 1; k++) {
      for (let i = 0; i < 4; i++) {
        const [lower, upper] = [rings[k], rings[k + 1]];
        const turn = k % 2 ? 1 : 0; // the odd rings sit an eighth of a turn round
        const j = (i + turn) % 4;
        face(lower[i], lower[(i + 1) % 4], upper[j]);
        face(upper[j], upper[(j + 3) % 4], lower[i]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.computeVertexNormals();
    // a fine bright line along every fold
    const folds = new THREE.EdgesGeometry(g, 4).attributes.position;
    for (let i = 0; i < folds.count; i += 2) {
      const a = new THREE.Vector3().fromBufferAttribute(folds, i);
      const b = new THREE.Vector3().fromBufferAttribute(folds, i + 1);
      const line = new THREE.CylinderGeometry(0.022, 0.022, a.distanceTo(b), 6).rotateX(Math.PI / 2);
      const turn = new THREE.Matrix4().lookAt(a, b, new THREE.Vector3(0, 1, 0.01)).setPosition(a.add(b).multiplyScalar(0.5));
      put(line.applyMatrix4(turn), MILK, x, 0, z, { top: 1 });
    }
    put(g, '#7f8cff', x, 0, z, { floors: 3.4, lights: 0.13, top: 10 });
    put(new THREE.ConeGeometry(0.2, 2.1, 4).translate(0.14, 1, 0), LILAC, x, 8.95, z, { top: 9 });
    put(box(3.5, 0.5, 3.1, 0.12), '#d3cbff', x, 0, z, { floors: 4, lights: 0.4 });
    core(x, z, 0.5, 8.2, 1.25);
    shade(x, z, 3.7, 3.3);
    anchor('strategy-consulting', x, 11.6, z, 3, 10);
  }

  // The art studio: a white gallery of vaults, with a ring to walk through
  {
    const x = -3;
    const z = 6.05;
    for (let i = 0; i < 3; i++) {
      const vault = new THREE.Shape();
      vault.moveTo(-0.52, 0).lineTo(-0.52, 0.95 + i * 0.22).absarc(0, 0.95 + i * 0.22, 0.52, Math.PI, 0, true).lineTo(0.52, 0);
      const g = new THREE.ExtrudeGeometry(vault, { depth: 1.9, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, -0.95);
      put(g, ['#cbb6ff', '#b39bff', '#9db4ff'][i], x - 1.1 + i * 1.1, 0, z - 0.25, { top: 2.4 });
      const door = new THREE.Shape();
      door.moveTo(-0.3, 0).lineTo(-0.3, 0.72 + i * 0.22).absarc(0, 0.72 + i * 0.22, 0.3, Math.PI, 0, true).lineTo(0.3, 0);
      put(new THREE.ExtrudeGeometry(door, { depth: 0.03, bevelEnabled: false, curveSegments: 24 }), [VIOLET, '#5a4bf5', BLUE][i], x - 1.1 + i * 1.1, 0.02, z + 0.74, { top: 9 });
    }
    for (const s of [-1.1, 0, 1.1]) core(x + s, z - 0.3, 0.22, 1.2, 0.9);
    shade(x, z - 0.2, 3.5, 2.1);
    anchor('creative-digital-experiences', x, 3.1, z, 3.4, 2, [x, -1.1, LAND]);
  }

  // The workshop: gears that turn on its face
  const gears = [];
  const gearShape = (teeth, r) => {
    const pts = [];
    for (let i = 0; i < teeth; i++) {
      for (const [k, h] of [[-0.3, -0.09], [-0.17, 0.1], [0.17, 0.1], [0.3, -0.09]]) {
        const a = ((i + k) / teeth) * TAU;
        pts.push([Math.cos(a) * (r + h), Math.sin(a) * (r + h)]);
      }
    }
    const s = polygon(pts);
    s.holes.push(new THREE.Path().absarc(0, 0, r * 0.42, 0, TAU, true));
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 24 });
  };
  {
    const x = 6;
    const z = 1.1;
    put(box(2.7, 1.9, 2.5, 0.1), '#bfcaff', x, 0, z, { floors: 0 });
    for (let i = 0; i < 3; i++) {
      // saw-tooth roof
      const tooth = polygon([[-0.42, 0], [0.42, 0], [-0.42, 0.62]]);
      put(new THREE.ExtrudeGeometry(tooth, { depth: 2.4, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).translate(0, 0, -1.2), i % 2 ? '#c9b8ff' : '#aebfff', x - 0.86 + i * 0.87, 1.88, z, { top: 3 });
    }
    put(new THREE.CylinderGeometry(0.17, 0.2, 1.7, 24).translate(0, 0.85, 0), LILAC, x - 0.9, 1.9, z - 0.9);
    for (const [gx, gy, teeth, r, tint, way, phase] of [[-0.42, 1.0, 16, 0.72, VIOLET, 1, 0], [0.72, 1.32, 10, 0.45, BLUE, -1.6, 0.2], [0.62, 0.42, 7, 0.3, '#6a4cf6', -2.286, 0.1]]) {
      const m = new THREE.Mesh(dress(gearShape(teeth, r), tint, { top: 9 }), glassSmooth);
      m.position.set(x + gx, gy, z + 1.27);
      m.castShadow = true;
      city.add(m);
      gears.push({ m, way, phase });
    }
    core(x, z - 0.2, 0.6, 1.3, 0.8);
    shade(x, z, 2.9, 2.7);
    anchor('technology-solutions', x, 3.6, z, 3, 2.7, [LAND, -1.1, z]);
  }

  // Shophouses under a digital sign
  const sign = { ctx: null, texture: null };
  {
    const x = 6;
    const z = 6.15;
    const tints = ['#cdbcff', '#b9c9ff', '#d9ccff', '#a9bdff'];
    for (let i = 0; i < 4; i++) {
      const at = x - 1.23 + i * 0.82;
      const h = 1.35 + (i % 2) * 0.18;
      put(box(0.78, h, 1.7, 0.05), tints[i], at, 0, z);
      // gable, shutters and the covered walkway
      const gable = new THREE.Shape();
      gable.moveTo(-0.39, 0).lineTo(-0.39, 0.12).bezierCurveTo(-0.2, 0.12, -0.2, 0.34, 0, 0.34).bezierCurveTo(0.2, 0.34, 0.2, 0.12, 0.39, 0.12).lineTo(0.39, 0);
      put(new THREE.ExtrudeGeometry(gable, { depth: 0.14, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 14 }), MILK, at, h - 0.03, z + 0.7, { top: 1 });
      for (const s of [-0.18, 0.18]) put(box(0.2, 0.42, 0.04, 0.02), i % 2 ? BLUE : VIOLET, at + s, h - 0.62, z + 0.85, { top: 9 });
      put(box(0.8, 0.06, 0.42, 0.02), i % 2 ? VIOLET : BLUE, at, 0.58, z + 1.02, { top: 9 });
      put(box(0.5, 0.42, 0.03, 0.01), '#6f5cf0', at, 0.04, z + 0.85, { top: 9 });
    }
    for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 10).translate(0, 0.45, 0), LILAC, x + s * 0.8, 1.4, z - 0.1);
    put(box(2.5, 1.05, 0.14, 0.1), '#7d62f5', x, 1.95, z - 0.1, { top: 9 });
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 200;
    sign.ctx = c.getContext('2d');
    sign.texture = new THREE.CanvasTexture(c);
    sign.texture.colorSpace = THREE.SRGBColorSpace;
    sign.texture.anisotropy = 8;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.88), new THREE.MeshBasicMaterial({ map: sign.texture, toneMapped: false }));
    screen.position.set(x, 2.475, z - 0.02);
    city.add(screen);
    shade(x, z + 0.1, 3.5, 2.1);
    anchor('business-digitalization', x, 3.35, z, 3.3, 3, [9.2, -1.35, 9.2]);
  }
  function paintSign(t) {
    const g = sign.ctx;
    const bg = g.createLinearGradient(0, 0, 512, 200);
    bg.addColorStop(0, '#7a2ff5');
    bg.addColorStop(1, '#2457f5');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 200);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.font = '300 118px "Cormorant Garamond", serif';
    g.textBaseline = 'middle';
    g.fillText('ae', 34, 92);
    for (let i = 0; i < 9; i++) {
      const h = 26 + 70 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.8)) * (0.45 + i / 14);
      g.fillStyle = `rgba(255,255,255,${0.55 + i * 0.05})`;
      g.beginPath();
      g.roundRect(196 + i * 32, 160 - h, 19, h, 7);
      g.fill();
    }
    sign.texture.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the rest of the city

  const taken = [[-2.2, -2.6, 3.2], [-1.2, -1.5, 2.3], [-6.1, 2.05, 2.5], [5.9, -5.5, 2.5], [-3, 5.9, 2.4], [6, 1.1, 2.2], [6, 6.15, 2.45], [LAKE.x, LAKE.z, 2.6]];
  const free = (x, z, r) =>
    taken.every(([tx, tz, tr]) => Math.hypot(x - tx, z - tz) > tr + r) && Math.abs(x) < TRACK - 0.55 - r && Math.abs(z) < TRACK - 0.55 - r && Math.abs(x - 3.3) > r + 0.42 && Math.abs(z - 4.1) > r + 0.42 && Math.hypot(Math.max(0, Math.abs(x) - 6), Math.max(0, Math.abs(z) - 6)) < 2 - r;
  for (let i = 0, made = 0; i < 1500 && made < 46; i++) {
    const x = rnd(-7.6, 7.6);
    const z = rnd(-7.6, 7.6);
    const r = rnd(0.42, 0.72);
    if (!free(x, z, r + 0.12)) continue;
    taken.push([x, z, r]);
    made++;
    // Lower towards the front, so that nothing hides the landmarks.
    const back = clamp((-(x + z) + 4) / 14);
    const h = lerp(0.6, 1.5, rnd()) + back * rnd(0.6, 3.6);
    const w = r * 1.35;
    const tint = [MILK, LILAC, SKY, '#d9d0ff', '#cfdcff', '#e6dcff'][Math.floor(rnd(0, 6))];
    const style = { floors: rnd(3, 4.4), lights: rnd(0.08, 0.3) };
    if (rnd() < 0.24) {
      put(new THREE.CylinderGeometry(w * 0.55, w * 0.55, h, 32).translate(0, h / 2, 0), tint, x, 0, z, style);
      put(new THREE.CylinderGeometry(w * 0.4, w * 0.4, 0.16, 32), LILAC, x, h + 0.08, z, { top: 9 });
    } else {
      put(box(w, h, w * rnd(0.8, 1.15), 0.07), tint, x, 0, z, style);
      if (h > 1.6) put(box(w * 0.66, h * 0.22, w * 0.66, 0.05), tint, x, h - 0.02, z, { ...style, top: h * 1.3 });
      else put(box(w * 0.3, 0.12, w * 0.3, 0.03), LILAC, x + w * 0.15, h, z - w * 0.1, { top: 9 });
    }
    if (h > 1.1) core(x, z, w * 0.2, h * 0.8, 0.8);
    shade(x, z, w * 1.15);
  }
  // Trees: small glass globes on stems.
  const tree = (x, z, s, y = 0) => {
    put(new THREE.CylinderGeometry(0.025 * s, 0.035 * s, 0.3 * s, 8).translate(0, 0.15 * s, 0), LILAC, x, y, z, { top: 9 });
    put(new THREE.IcosahedronGeometry(0.21 * s, 2).scale(1, 1.18, 1).translate(0, 0.45 * s, 0), rnd() < 0.5 ? '#8f74ff' : '#6e94ff', x, y, z, { top: 0.9 * s, solid: true });
    shade(x, z, 0.4 * s);
  };
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU;
    tree(LAKE.x + Math.cos(a) * 2.05, LAKE.z + Math.sin(a) * 1.95, rnd(0.8, 1.2));
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd(0, TAU);
    const r = rnd(0.7, 1.65);
    tree(mast.x + Math.cos(a) * r, mast.z + Math.sin(a) * r, rnd(0.75, 1.15), Math.sqrt(2.6 ** 2 - r * r) - 1.98);
  }
  for (let i = 0, made = 0; i < 900 && made < 44; i++) {
    const x = rnd(-7.6, 7.6);
    const z = rnd(-7.6, 7.6);
    if (!free(x, z, 0.12)) continue;
    taken.push([x, z, 0.3]);
    tree(x, z, rnd(0.7, 1.1));
    made++;
  }

  // ---------------------------------------------------------------- the railway

  const loop = (half, r) => rounded(half, r).getSpacedPoints(400).map((v) => new THREE.Vector3(v.x, 0, v.y));
  const along = (points) => {
    const curve = new THREE.CatmullRomCurve3(points.slice(0, -1).filter((_, i) => i % 5 === 0), true);
    curve.arcLengthDivisions = 800;
    return curve;
  };
  const rail = along(loop(TRACK, 2.1));
  const street = along(loop(ROAD, 2.35));
  const RAIL_Y = 1.02;
  /** A flat band that follows a closed line. */
  function band(curve, width, thick, y, shift = 0) {
    const n = 240;
    const p = [];
    const idx = [];
    const at = new THREE.Vector3();
    const dir = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      curve.getPointAt((i % n) / n, at);
      curve.getTangentAt((i % n) / n, dir);
      const nx = dir.z;
      const nz = -dir.x;
      for (const [s, h] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) p.push(at.x + nx * (shift + (s * width) / 2), y + h * thick, at.z + nz * (shift + (s * width) / 2));
      if (i) for (let k = 0; k < 4; k++) {
        const a = (i - 1) * 4 + k;
        const b = (i - 1) * 4 + ((k + 1) % 4);
        idx.push(a, b, a + 4, b, b + 4, a + 4);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    return flat;
  }
  put(band(rail, 0.44, 0.1, RAIL_Y - 0.1), '#d5caff', 0, 0, 0, { top: 0.6, solid: true });
  for (const s of [-0.12, 0.12]) put(band(rail, 0.03, 0.04, RAIL_Y, s), VIOLET, 0, 0, 0, { top: 9 });
  for (let i = 0; i < 34; i++) {
    const p = rail.getPointAt(i / 34);
    put(new THREE.CylinderGeometry(0.07, 0.085, RAIL_Y - 0.08, 14).translate(0, (RAIL_Y - 0.08) / 2, 0), LILAC, p.x, 0, p.z, { solid: true });
    shade(p.x, p.z, 0.3);
  }
  const train = Array.from({ length: 5 }, (_, i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(dress(box(0.34, 0.36, 1.02, 0.12), i % 4 ? '#e9e2ff' : '#8a5cff', { top: 0.3 }), glassSmooth);
    const pane = new THREE.Mesh(new RoundedBoxGeometry(0.352, 0.12, 0.8, 2, 0.05).translate(0, 0.22, 0), new THREE.MeshStandardMaterial({ color: '#2b3fc9', emissive: '#4a5cff', emissiveIntensity: 0.7, roughness: 0.1 }));
    g.add(body, pane);
    city.add(g);
    return g;
  });
  const cars = Array.from({ length: 20 }, (_, i) => {
    const m = new THREE.Mesh(dress(mergeGeometries([box(0.17, 0.09, 0.34, 0.04), box(0.14, 0.09, 0.18, 0.04).translate(0, 0.07, -0.01)]), ['#ffffff', '#8a5cff', '#4a7bff', '#d9ccff'][i % 4], { top: 0.2 }), glassSmooth);
    city.add(m);
    return { m, way: i % 2 ? 1 : -1, from: i / 20 + rnd(-0.015, 0.015), cross: i % 5 === 4 ? (i % 10 === 4 ? 'x' : 'z') : null };
  });

  // ---------------------------------------------------------------- the ground

  {
    const px = small ? 1024 : 2048;
    const c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d');
    const u = px / (LAND * 2);
    g.fillStyle = '#fbfaff';
    g.fillRect(0, 0, px, px);
    g.translate(px / 2, px / 2);
    g.scale(u, u);
    const ringRoad = (w, style) => {
      g.strokeStyle = style;
      g.lineWidth = w;
      g.beginPath();
      g.roundRect(-ROAD, -ROAD, ROAD * 2, ROAD * 2, 2.35);
      g.moveTo(3.3, -ROAD);
      g.lineTo(3.3, ROAD);
      g.moveTo(-ROAD, 4.1);
      g.lineTo(ROAD, 4.1);
      g.stroke();
    };
    ringRoad(0.82, '#ffffff');
    ringRoad(0.7, '#d6cff8');
    g.setLineDash([0.22, 0.22]);
    ringRoad(0.03, '#ffffff');
    g.setLineDash([]);
    // the park
    g.fillStyle = '#dfe4ff';
    g.beginPath();
    g.ellipse(LAKE.x, LAKE.z, 2.35, 2.2, 0, 0, TAU);
    g.fill();
    // soft shade where things meet the ground
    // (drawn far off the canvas; only the blurred shadow lands on it)
    const away = px * 2;
    for (const [blur, alpha] of [[0.32, 0.34], [0.1, 0.3]]) {
      g.shadowColor = `rgba(70,48,160,${alpha})`;
      g.shadowBlur = blur * u * 2;
      g.shadowOffsetX = away;
      g.fillStyle = '#000';
      for (const [x, z, w, d, spin] of footprints) {
        g.save();
        g.translate(x - away / u, z);
        g.rotate(-spin);
        g.beginPath();
        g.roundRect(-w / 2, -d / 2, w, d, Math.min(w, d) * 0.3);
        g.fill();
        g.restore();
      }
    }
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.flipY = false;
    const shape = new THREE.ShapeGeometry(rounded(LAND - 0.17, 2.45), 24);
    const at = shape.attributes.position;
    const uv = shape.attributes.uv;
    for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / (LAND * 2) + 0.5, 0.5 - at.getY(i) / (LAND * 2));
    const ground = new THREE.Mesh(shape.rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
    ground.position.y = 0.004;
    ground.receiveShadow = true;
    city.add(ground);
  }
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(LAKE.r, 64).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#5f7dff', roughness: 0.05, clearcoat: 1, emissive: '#5a45f0', emissiveIntensity: 0.18 }),
  );
  water.position.set(LAKE.x, 0.03, LAKE.z);
  city.add(water);
  put(new THREE.TorusGeometry(LAKE.r, 0.05, 10, 72).rotateX(Math.PI / 2), MILK, LAKE.x, 0.03, LAKE.z, { top: 1 });
  const jets = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 1), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#cfd8ff', emissiveIntensity: 0.5, roughness: 0.1 }), 190);
  city.add(jets);

  // ---------------------------------------------------------------- signals and clouds

  const waves = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 80).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, depthWrite: false }));
    city.add(m);
    return m;
  });
  const cloudGlass = opal({ roughness: 0.5, clearcoat: 0.3 });
  const clouds = [[-9.4, 9.3, -4.5, 0.6], [-6.4, 5.4, 7.4, 0.7], [1.5, 9.4, -6.2, 0.7]].map(([x, y, z, s]) => {
    const g = mergeGeometries([[0, 0, 0, 0.75], [0.8, -0.1, 0.1, 0.55], [-0.8, -0.12, 0, 0.52], [0.35, 0.32, -0.1, 0.52], [-0.4, 0.25, 0.1, 0.46], [1.3, -0.24, 0, 0.32], [-1.28, -0.24, 0, 0.3]].map(([a, b, c, r]) => new THREE.SphereGeometry(r, 22, 14).translate(a, b, c)));
    const m = new THREE.Mesh(dress(g, '#f1ecff', { top: 0.01 }), cloudGlass);
    // the tint reads height above ground, which clouds do not have
    m.scale.setScalar(s);
    m.position.set(x, y, z);
    m.rotation.y = Math.PI / 4;
    city.add(m);
    return { m, x, z };
  });

  const built = new THREE.Mesh(mergeGeometries(still3d), glass);
  built.castShadow = built.receiveShadow = true;
  city.add(built);
  const trim = new THREE.Mesh(mergeGeometries(solid3d), solidGlass);
  trim.castShadow = trim.receiveShadow = true;
  city.add(trim);
  {
    const glow = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(1, 1, 1, 16).translate(0, 0.5, 0),
      new THREE.ShaderMaterial({
        uniforms: { clock },
        vertexShader: 'varying float h; varying float own; void main() { h = position.y; own = instanceMatrix[3].x + instanceMatrix[3].z; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float clock; varying float h; varying float own; void main() { vec3 c = mix(vec3(0.62, 0.22, 1.0), vec3(0.3, 0.5, 1.0), h); float pulse = smoothstep(0.16, 0.0, abs(fract(clock * 0.18 + own * 0.21) * 1.3 - h)); gl_FragColor = vec4(c * 1.25 + pulse * 0.9, 1.0); }',
      }),
      cores.length,
    );
    const o = new THREE.Object3D();
    cores.forEach(({ x, z, r, h }, i) => {
      o.position.set(x, 0.1, z);
      o.scale.set(r, h, r);
      o.updateMatrix();
      glow.setMatrixAt(i, o.matrix);
    });
    city.add(glow);
  }

  // the shadow the island drops on the page
  let floor;
  {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(66,40,160,0.5)');
    grad.addColorStop(0.55, 'rgba(66,40,160,0.2)');
    grad.addColorStop(1, 'rgba(66,40,160,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.position.y = -5;
    scene.add(m);
    floor = m;
  }

  // ---------------------------------------------------------------- one moment

  const labels = anchors.map(({ slug, at, rim }) => ({ slug, el: labelElements[slug], at, rim, seen: 1 }));
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const wrap = (k) => ((k % 1) + 1) % 1;
  const ride = (m, curve, k, y, side = 0) => {
    curve.getPointAt(wrap(k), p);
    curve.getTangentAt(wrap(k), q);
    m.position.set(p.x + q.z * side, y, p.z - q.x * side);
    m.rotation.y = Math.atan2(q.x, q.z);
  };
  let count = 0;
  function move(t) {
    clock.value = t;
    const length = rail.getLength();
    train.forEach((g, i) => ride(g, rail, 0.93 - t * 0.022 - (i * 1.1) / length, RAIL_Y + 0.05));
    for (const { m, way, from, cross } of cars) {
      if (!cross) ride(m, street, from + t * 0.012 * way, 0.03, way * 0.17);
      else {
        const s = lerp(-ROAD, ROAD, wrap(from * 2 + t * 0.03 * way));
        m.position.set(cross === 'x' ? s : 3.3 + way * 0.17, 0.03, cross === 'x' ? 4.1 - way * 0.17 : s);
        m.rotation.y = cross === 'x' ? Math.PI / 2 : 0;
      }
    }
    for (const { m, way, phase } of gears) m.rotation.z = t * 0.5 * way + phase;
    waves.forEach((m, i) => {
      const k = (t * 0.35 + i / 3) % 1;
      m.position.set(mast.x, 7.1, mast.z);
      m.scale.setScalar(0.25 + k * 1.75);
      m.material.opacity = (1 - k) * 0.75;
    });
    for (let i = 0; i < jets.count; i++) {
      const a = (Math.floor(i / 19) / 10) * TAU;
      const k = ((i % 19) / 19 + t * 0.55) % 1;
      const middle = i < 38;
      const reach = middle ? 0.06 : 0.62;
      const high = middle ? 1.5 : 0.75;
      dummy.position.set(LAKE.x + Math.cos(a) * reach * (1 - k) * 1.2, 0.05 + high * 4 * k * (1 - k), LAKE.z + Math.sin(a) * reach * (1 - k) * 1.2);
      dummy.scale.setScalar(0.55 + Math.sin(k * Math.PI) * 0.6);
      dummy.updateMatrix();
      jets.setMatrixAt(i, dummy.matrix);
    }
    jets.instanceMatrix.needsUpdate = true;
    clouds.forEach(({ m, x, z }, i) => m.position.set(x + Math.sin(t * 0.12 + i * 2) * 0.8, m.position.y, z + Math.cos(t * 0.1 + i) * 0.5));
    if (count++ % 4 === 0) paintSign(t);
  }

  // ---------------------------------------------------------------- the view

  const HOME = { at: new THREE.Vector3(0, 2.45, 0), yaw: Math.PI / 4, pitch: 0.47 };
  let width = 1;
  let height = 1;
  let far = 68;
  const view = { at: HOME.at.clone(), far, yaw: HOME.yaw, pitch: HOME.pitch };
  const aim = new THREE.Vector3();
  const hand = { yaw: 0, pitch: 0, spin: 0 };
  let chosen = null;
  let hovered = null;

  function resize() {
    const box = canvas.parentElement.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    camera.aspect = width / height;
    // the island's widest side always fits, and so do the labels above and below it
    const before = far;
    far = Math.max(68, 78 / camera.aspect);
    view.far *= far / before;
    renderer.setSize(width, height, false);
  }

  /** Puts the camera where it should be; `ease` is how much of the way to go. */
  function look(t, ease) {
    const target = anchors.find((a) => a.slug === chosen);
    const sway = target ? 0 : Math.sin(t * 0.22) * 0.16;
    // On a phone the card covers the lower half, so the building is lifted above it.
    aim.copy(target ? target.look : HOME.at);
    if (target && camera.aspect < 1) aim.y -= target.near * 0.12;
    view.at.lerp(aim, ease);
    view.far = lerp(view.far, target ? target.near * Math.max(1, 1.15 / camera.aspect) : far, ease);
    view.yaw = lerp(view.yaw, HOME.yaw + hand.yaw + sway, Math.min(1, ease * 2.4));
    view.pitch = lerp(view.pitch, HOME.pitch + hand.pitch, Math.min(1, ease * 2.4));
    // the island seems to float, though it is the camera that bobs: its shadows are fixed
    const bob = Math.sin(t * 0.6) * 0.12;
    floor.position.y = -5 - bob;
    p.copy(view.at);
    p.y -= bob;
    camera.position.set(Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), Math.cos(view.yaw) * Math.cos(view.pitch)).multiplyScalar(view.far).add(p);
    camera.lookAt(p);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function placeLabels(step) {
    for (const label of labels) {
      const { el, at, rim, slug } = label;
      if (!el) continue;
      // Low buildings are named below the rim, and only while that side faces us.
      if (rim) {
        const facing = (rim.x * Math.sin(view.yaw) + rim.z * Math.cos(view.yaw)) / Math.hypot(rim.x, rim.z);
        label.seen = clamp(label.seen + (facing > 0.12 ? step : -step) * 4);
      }
      p.copy(rim ?? at).project(camera);
      const half = el.offsetWidth / 2 + 6;
      const x = clamp(((p.x + 1) / 2) * width, half, width - half);
      const y = ((1 - p.y) / 2) * height;
      el.style.left = el.style.top = '0';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, ${rim ? 0 : -100}%)`;
      el.style.opacity = chosen ? 0 : label.seen;
      el.style.visibility = chosen || !label.seen ? 'hidden' : 'visible';
      el.dataset.lit = hovered === slug;
    }
  }

  // ---------------------------------------------------------------- hands

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const under = (e) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(hits)[0]?.object.userData.slug ?? null;
  };
  let grip = null;
  const down = (e) => {
    if (e.button) return;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    hand.spin = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const drag = (e) => {
    if (!grip) {
      if (e.pointerType !== 'mouse') return;
      const now = chosen ? null : under(e);
      if (now !== hovered) onHover?.((hovered = now));
      return;
    }
    if (e.pointerId !== grip.id) return;
    const dx = e.clientX - grip.x;
    const dy = e.clientY - grip.y;
    grip.far += Math.abs(dx) + Math.abs(dy);
    grip.x = e.clientX;
    grip.y = e.clientY;
    if (grip.far < 6) return;
    const turn = (-dx / width) * 3.4;
    hand.yaw += turn;
    hand.spin = turn;
    // On a touch screen up and down belong to the page.
    if (e.pointerType === 'mouse') hand.pitch = clamp(hand.pitch + (dy / height) * 1.2, -0.22, 0.5);
  };
  const up = (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    if (e.type === 'pointerup' && grip.far < 6) onPick?.(under(e));
    grip = null;
  };
  const leave = () => {
    if (hovered) onHover?.((hovered = null));
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', drag);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);

  // ---------------------------------------------------------------- running

  let raf = 0;
  let last = 0;
  let time = 4;
  let slow = 0;
  let frames = 0;
  let level = 0;
  /** Gives up a little beauty at a time until the device keeps pace. */
  function ease() {
    if (++level > 4) return;
    if (level === 1) renderer.setPixelRatio(Math.min(sharpest, 1.25));
    else if (level === 2) {
      // solid opal: no second pass to see through the glass
      glass.transmission = 0;
      glass.needsUpdate = true;
    } else if (level === 3) renderer.setPixelRatio(0.9);
    else {
      stop();
      onTired?.();
      return;
    }
    renderer.setSize(width, height, false);
  }
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    const gap = last ? ms - last : 16;
    last = ms;
    const step = Math.min(gap, 50) / 1000;
    time += step;
    if (gap < 1000 && ++frames > 6) {
      slow += gap;
      if (frames === 26) {
        const average = slow / 20;
        slow = 0;
        frames = 0;
        if (average > 36) ease();
        if (average > 90) ease(); // far behind: two steps at once
      }
    }
    if (!grip) {
      hand.yaw += hand.spin;
      hand.spin *= Math.exp(-step * 4);
    }
    move(time);
    look(time, 1 - Math.exp(-step * 3.2));
    renderer.render(scene, camera);
    placeLabels(step);
  }
  function start() {
    if (raf || level > 3) return;
    last = 0;
    frames = 0;
    slow = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  /** One exact moment, for the still picture. */
  function draw(t) {
    count = 0;
    move(t);
    look(0, 1);
    renderer.render(scene, camera);
    placeLabels(1);
  }

  await Promise.all(['300 40px "Cormorant Garamond"'].map((f) => document.fonts.load(f, 'ae')));
  resize();
  move(time);
  look(0, 1);
  // Shaders are prepared off to the side, so that the page never stops for them.
  await renderer.compileAsync(scene, camera);
  draw(time);

  return {
    start,
    stop,
    draw,
    resize,
    select(slug) {
      chosen = slug;
      hovered = null;
      hand.spin = 0;
    },
    info: () => ({ level, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }),
    dispose() {
      stop();
      // the names go back to where the stylesheet puts them, over the still picture
      for (const { el } of labels) {
        for (const name of ['left', 'top', 'transform', 'opacity', 'visibility']) el?.style.removeProperty(name);
      }
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', drag);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('pointerleave', leave);
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material ?? []].flat()) {
          m.map?.dispose();
          m.dispose();
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
