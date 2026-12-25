import { useEffect, useRef, useState } from 'react';
import logoLockup from '../assets/brand/ae-logo.png';
import { monogram } from '../data/monogram';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * The logo with its "ae" cast in coloured glass. The flat logo is what the page
 * ships with; the glass takes over from its "ae" once WebGL has drawn it, and
 * the name beneath stays the original artwork throughout.
 */

const VERTEX = `
attribute vec2 aPos; varying vec2 vUv;
void main() { vUv = aPos; gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uShape; uniform vec2 uTexel; uniform vec2 uLight; uniform float uTime; uniform float uAspect;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 tint(float x, float light) {
  vec3 deep = mix(vec3(0.300, 0.060, 0.560), vec3(0.040, 0.090, 0.400), smoothstep(0.36, 0.68, x));
  vec3 bright = mix(vec3(0.640, 0.360, 0.980), vec3(0.260, 0.450, 0.980), smoothstep(0.36, 0.68, x));
  return mix(deep, bright, light);
}

void main() {
  vec3 here = texture2D(uShape, vUv).rgb;

  // glass throws coloured light, not a grey shadow
  float thrown = texture2D(uShape, vUv - vec2(0.012, 0.055)).b;
  float glow = thrown * 0.5 * (1.0 - here.r);
  vec4 shadow = vec4(tint(vUv.x, 0.45) * glow, glow);
  if (here.r < 0.004) { gl_FragColor = shadow; return; }

  vec2 e = uTexel * 1.5;
  vec2 slope = vec2(texture2D(uShape, vUv - vec2(e.x, 0.0)).g - texture2D(uShape, vUv + vec2(e.x, 0.0)).g,
                    texture2D(uShape, vUv - vec2(0.0, e.y)).g - texture2D(uShape, vUv + vec2(0.0, e.y)).g);
  vec3 n = normalize(vec3(slope * 4.6, 1.0));
  float rim = 1.0 - n.z;

  // light caught inside the glass, drifting slowly along the strokes
  vec2 q = vec2(vUv.x * uAspect, vUv.y) * 2.2 - n.xy * 0.35;
  float w = noise(q + vec2(uTime * 0.10, -uTime * 0.06));
  float fold = 0.5 + 0.5 * sin((q.x * 1.3 + q.y * 0.9 + w * 2.4 + uTime * 0.16) * 3.0);
  float inner = 0.04 + 0.46 * fold;

  // light enters at the upper left and pools on the far side, as it does in real glass
  vec2 from = normalize(vec2(-0.55, -0.80) + uLight * 0.55);
  float facing = dot(n.xy, from);
  inner += max(-facing, 0.0) * 1.05;
  vec3 color = tint(vUv.x, clamp(inner, 0.0, 1.0));
  color += vec3(0.50, 0.44, 0.72) * pow(fold, 8.0) * 0.30;

  vec3 l = normalize(vec3(from, 0.62));
  float shine = max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0);
  float spark = pow(shine, 34.0) * 1.15 + smoothstep(0.42, 0.72, facing) * (0.25 + rim) * 1.15;
  color += vec3(1.0, 0.98, 1.0) * spark;
  color += vec3(0.62, 0.66, 1.0) * smoothstep(0.45, 0.85, -facing) * rim * 1.1;

  // clear in the body, denser at the rim, so the page shows faintly through
  float body = clamp(0.86 + rim * 0.5 + spark * 0.4, 0.0, 1.0);
  float a = here.r * body;
  gl_FragColor = vec4(min(color, 1.0) * a, a) + shadow * (1.0 - a);
}`;

/** Where the "ae" sits in the logo artwork, as fractions of its width and height. */
const MARK = { left: 130 / 736, width: 473 / 736, middle: 140 / 352 };
/** Room round the mark for the light it casts, as a fraction of the mark's width. */
const PAD = 0.14;
const W = 1 + PAD * 2;
const H = monogram.height / monogram.width + PAD * 2;

/** Running-sum box blur, repeated: close to a Gaussian and quick on a CPU. */
function blur(source: Float32Array, w: number, h: number, radius: number) {
  let a = source.slice();
  let b = new Float32Array(a.length);
  const run = (count: number, length: number, step: number, stride: number) => {
    const size = radius * 2 + 1;
    for (let c = 0; c < count; c++) {
      const start = c * stride;
      let sum = 0;
      for (let i = -radius; i < length; i++) {
        if (i + radius < length) sum += a[start + (i + radius) * step];
        if (i - radius - 1 >= 0) sum -= a[start + (i - radius - 1) * step];
        if (i >= 0) b[start + i * step] = sum / size;
      }
    }
    [a, b] = [b, a];
  };
  for (let pass = 0; pass < 3; pass++) {
    run(h, w, 1, w);
    run(w, h, w, 1);
  }
  return a;
}

/** Red: the outline. Green: its thickness as glass. Blue: the light it casts. */
function drawShape(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const mark = w / W;
  const scale = mark / monogram.width;
  ctx.translate(mark * PAD, h - mark * PAD);
  ctx.scale(scale, -scale);
  ctx.fill(new Path2D(monogram.path));
  const pixels = ctx.getImageData(0, 0, w, h);
  const flat = new Float32Array(w * h);
  for (let i = 0; i < flat.length; i++) flat[i] = pixels.data[i * 4 + 3];
  const soft = (share: number) => blur(flat, w, h, Math.max(1, Math.round(w * share)));
  const narrow = soft(0.005);
  const wide = soft(0.012);
  const cast = soft(0.022);
  for (let i = 0; i < flat.length; i++) {
    pixels.data[i * 4] = flat[i];
    pixels.data[i * 4 + 1] = narrow[i] * 0.5 + wide[i] * 0.5;
    pixels.data[i * 4 + 2] = cast[i];
    pixels.data[i * 4 + 3] = 255;
  }
  return pixels;
}

function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function GlassLogo({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [glass, setGlass] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    const program = gl && build(gl);
    if (!el || !gl || !program) return;

    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = { texel: at('uTexel'), light: at('uLight'), time: at('uTime'), aspect: at('uAspect') };
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, key, value);

    let shown = false;
    let drawn = 0;
    let frame = 0;
    let last = performance.now();
    const started = last;
    const pointer = { x: 0, y: 0 };
    const light = { x: 0, y: 0 };

    const draw = (time: number) => {
      if (!reduced) frame = requestAnimationFrame(draw);
      if (!shown) return;
      const ease = 1 - Math.exp(-Math.min(0.05, (time - last) / 1000) * 4);
      last = time;
      light.x += (pointer.x - light.x) * ease;
      light.y += (pointer.y - light.y) * ease;
      gl.uniform2f(u.light, light.x, light.y);
      gl.uniform1f(u.time, reduced ? 4 : (time - started) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const observer = new ResizeObserver(() => {
      // hairlines this fine need two pixels to every one, whatever the screen
      const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round((w * H) / W);
      if (!w || w === drawn) return;
      const shape = drawShape(w, h);
      if (!shape) return;
      drawn = w;
      el.width = w;
      el.height = h;
      gl.viewport(0, 0, w, h);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shape);
      // measured in shares of the mark, so the bevel looks the same at any size
      gl.uniform2f(u.texel, 1 / 420, w / h / 420);
      gl.uniform1f(u.aspect, w / h);
      shown = true;
      setGlass(true);
      if (reduced) draw(performance.now());
    });
    observer.observe(el);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      const reach = window.innerWidth / 2;
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / reach));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - box.top - box.height / 2) / reach));
    };
    const onLost = () => {
      shown = false;
      setGlass(false);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('webglcontextlost', onLost);
    if (!reduced) frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('webglcontextlost', onLost);
      gl.deleteTexture(texture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    };
  }, [reduced]);

  return (
    <div className={`relative ${className}`}>
      <img
        src={logoLockup}
        alt="Art Engine My"
        width={736}
        height={352}
        draggable={false}
        className="h-auto w-full select-none"
        style={glass ? { clipPath: 'inset(83% 0 0 0)' } : undefined}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -translate-y-1/2"
        style={{
          left: `${(MARK.left - MARK.width * PAD) * 100}%`,
          top: `${MARK.middle * 100}%`,
          width: `${MARK.width * W * 100}%`,
          aspectRatio: `${W} / ${H}`,
          opacity: glass ? 1 : 0,
        }}
      />
    </div>
  );
}
