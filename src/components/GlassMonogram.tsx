import { useEffect, useRef, type RefObject } from 'react';
import { monogram } from '../data/monogram';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * The studio's monogram as a piece of coloured glass lying on the headline.
 * The words are real HTML underneath; where the glass covers them this redraws
 * them bent and lit from within.
 */

const VERTEX = `
attribute vec2 aPos; varying vec2 vPos;
uniform vec2 uSize; uniform vec4 uRect;
void main() {
  vPos = uRect.xy + aPos * uRect.zw;
  vec2 c = vPos / uSize * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 vPos;
uniform vec2 uSize; uniform vec2 uCentre; uniform vec2 uGlass; uniform vec2 uLight;
uniform float uTime; uniform float uLean; uniform float uWords; uniform float uShow; uniform float uTint;
uniform sampler2D uShape; uniform sampler2D uText;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec2 toShape(vec2 p) {
  vec2 d = p - uCentre;
  d.x += d.y * uLean;
  return d / uGlass + 0.5;
}
vec3 shape(vec2 p) {
  vec2 q = toShape(p);
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec3(0.0);
  return texture2D(uShape, q).rgb;
}
float word(vec2 p) { return texture2D(uText, p / uSize).a; }

void main() {
  vec3 here = shape(vPos);
  float unit = uGlass.x / 640.0;

  float shade = shape(vPos - vec2(10.0, 30.0) * unit).b;
  vec4 shadow = vec4(0.22, 0.14, 0.58, 1.0) * shade * 0.34 * (1.0 - here.r);

  if (here.r < 0.004) { gl_FragColor = shadow * uShow; return; }

  // the glass is thickest along the middle of each stroke
  float e = 3.0 * unit;
  vec2 slope = vec2(shape(vPos - vec2(e, 0.0)).g - shape(vPos + vec2(e, 0.0)).g,
                    shape(vPos - vec2(0.0, e)).g - shape(vPos + vec2(0.0, e)).g);
  vec3 n = normalize(vec3(slope * 3.0, 1.0));

  vec2 q = toShape(vPos);
  // gentle in the body and only strong at the rim, so the words stay readable
  vec2 bend = -n.xy * dot(n.xy, n.xy) * (uSize.x < 1024.0 ? 9.0 : 18.0) * unit + (vPos - uCentre) * -0.012;

  // slow folds of light, like silk seen through the glass
  vec2 f = q * vec2(2.4, 1.5) + bend * 0.004;
  float w1 = noise(f * 1.2 + vec2(uTime * 0.09, -uTime * 0.05));
  float w2 = noise(f * 2.1 + vec2(w1 * 2.4 - uTime * 0.07, w1 * 1.6));
  float fold = 0.5 + 0.5 * sin((f.x * 1.5 + f.y * 1.1 + w2 * 2.6 + uTime * 0.12) * 3.6);

  vec3 plum = vec3(0.330, 0.085, 0.560);
  vec3 violet = vec3(0.440, 0.200, 0.830);
  vec3 blue = vec3(0.130, 0.225, 0.720);
  vec3 navy = vec3(0.060, 0.085, 0.330);
  float across = clamp(q.x + (w2 - 0.5) * 0.35 + uTint, 0.0, 1.0);
  vec3 deep = mix(plum, navy, smoothstep(0.25, 0.75, across));
  vec3 bright = mix(violet, blue, smoothstep(0.25, 0.8, across));
  vec3 color = mix(deep, bright, 0.25 + 0.75 * fold);
  color += vec3(0.42, 0.38, 0.62) * pow(fold, 5.0) * 0.55;

  // the words, split very slightly into colour as thick glass does
  vec3 words = vec3(word(vPos + bend * 0.9), word(vPos + bend), word(vPos + bend * 1.1)) * uWords;
  color = mix(color, vec3(0.97, 0.965, 1.0), words * 0.96);

  // light arrives from the upper left and leaves, softened, at the lower right
  vec3 l = normalize(vec3(-0.55 + uLight.x * 0.4, -0.75 + uLight.y * 0.3, 0.55));
  float lit = max(dot(n, l), 0.0);
  float edge = 1.0 - n.z;
  color += vec3(1.0, 0.98, 1.0) * pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0) * 0.6;
  color += vec3(0.80, 0.74, 1.0) * smoothstep(0.55, 0.95, lit) * edge * 1.5;
  color += vec3(0.55, 0.50, 1.0) * max(dot(n.xy, vec2(0.6, 0.8)), 0.0) * edge * 1.1;
  // a thin bright line where the edge is cut
  color += vec3(0.75, 0.70, 1.0) * smoothstep(0.98, 0.55, here.r) * 0.5;

  gl_FragColor = (vec4(min(color, 1.0), 1.0) * here.r + shadow) * uShow;
}`;

/** Running-sum box blur, repeated: close to a Gaussian and quick on a CPU. */
function blur(source: Float32Array, w: number, h: number, radius: number, passes = 3) {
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
  for (let p = 0; p < passes; p++) {
    run(h, w, 1, w);
    run(w, h, w, 1);
  }
  return a;
}

/** Red: the outline. Green: its thickness as glass. Blue: its soft shadow. */
function drawShape(w: number) {
  const pad = Math.round(w * 0.064);
  const inner = w - pad * 2;
  const scale = inner / monogram.width;
  const h = Math.round(monogram.height * scale) + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.translate(pad, h - pad);
  ctx.scale(scale, -scale);
  ctx.fill(new Path2D(monogram.path));
  const pixels = ctx.getImageData(0, 0, w, h);
  const flat = new Float32Array(w * h);
  for (let i = 0; i < flat.length; i++) flat[i] = pixels.data[i * 4 + 3];
  const soft = (share: number) => blur(flat, w, h, Math.max(1, Math.round(w * share)));
  const narrow = soft(0.0055);
  const wide = soft(0.013);
  const shadow = soft(0.018);
  for (let i = 0; i < flat.length; i++) {
    pixels.data[i * 4] = flat[i];
    pixels.data[i * 4 + 1] = narrow[i] * 0.45 + wide[i] * 0.55;
    pixels.data[i * 4 + 2] = shadow[i];
    pixels.data[i * 4 + 3] = 255;
  }
  return { pixels, w, h };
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

interface Props {
  /** The headline. The [data-word]s of its current [data-cover] show through the glass. */
  headline: RefObject<HTMLElement | null>;
  /** The data-cover now showing; the outgoing one lingers in the page while it leaves. */
  wording: string;
  /** Where to rest, 0 to 1 across the page, or null to drift and follow the cursor. */
  rest: number | null;
}

export function GlassMonogram({ headline, wording, rest }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wanted = useRef({ wording, rest });
  const refresh = useRef<() => void>(undefined);
  const reduced = useReducedMotion();

  useEffect(() => {
    wanted.current = { wording, rest };
    refresh.current?.();
  }, [wording, rest]);

  useEffect(() => {
    const el = canvas.current;
    const head = headline.current;
    const gl = el?.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!el || !head || !gl) return;
    const program = build(gl);
    if (!program) return;

    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      size: at('uSize'), rect: at('uRect'), centre: at('uCentre'), glass: at('uGlass'), light: at('uLight'),
      time: at('uTime'), lean: at('uLean'), words: at('uWords'), show: at('uShow'), tint: at('uTint'),
    };
    const texture = (unit: number, name: string) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [key, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.uniform1i(at(name), unit);
      return t;
    };
    const shapeTexture = texture(0, 'uShape');
    const textTexture = texture(1, 'uText');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let written = wanted.current.wording;
    const page = document.createElement('canvas');
    const ink = page.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let glassW = 0;
    let glassH = 0;
    let shapeW = 0;
    const home = { x: 0, y: 0 };

    // offset* ignores the entrance animations a bounding box would include
    const place = (from: HTMLElement) => {
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = from; n && n !== el.parentElement; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      return { x, y };
    };

    const write = () => {
      if (!ink || !w) return;
      page.width = Math.round(w * dpr);
      page.height = Math.round(h * dpr);
      ink.scale(dpr, dpr);
      for (const word of head.querySelectorAll<HTMLElement>(`[data-cover="${written}"] [data-word]`)) {
        const style = getComputedStyle(word);
        ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const m = ink.measureText('x');
        const { x, y } = place(word);
        const rise = m.fontBoundingBoxAscent;
        const drop = m.fontBoundingBoxDescent;
        ink.fillText(word.textContent ?? '', x, y + (word.offsetHeight - rise - drop) / 2 + rise);
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    };

    const layout = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      gl.viewport(0, 0, el.width, el.height);
      const spot = place(head);
      const phone = w < 1024;
      glassW = phone ? Math.min(w * 0.82, head.offsetHeight * 1.2) : Math.min(w * 0.5, head.offsetHeight * 2.35);
      // drawn at the size it is shown, so the hairlines stay smooth
      const wide = Math.min(1800, Math.round(glassW * dpr));
      if (wide !== shapeW) {
        const shape = drawShape(wide);
        if (!shape) return;
        shapeW = wide;
        glassH = (glassW * shape.h) / shape.w;
        gl.activeTexture(gl.TEXTURE0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shape.pixels);
      }
      home.x = w * (phone ? 0.61 : 0.69);
      home.y = spot.y + head.offsetHeight * 0.5;
      write();
    };

    const mouse = { x: 0, y: 0, on: false };
    const now = { x: 0, y: 0, vx: 0, lightX: 0, lightY: 0, words: 0, tint: 0 };
    let frame = 0;
    let last = performance.now();
    const started = last;
    let landed = false;

    const draw = (time: number) => {
      if (!reduced) frame = requestAnimationFrame(draw);
      if (!w) return;
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      const t = reduced ? 8 : (time - started) / 1000;
      const { wording: want, rest: target } = wanted.current;

      const goal = {
        x: home.x + Math.sin(t * 0.23) * w * 0.035,
        y: home.y + Math.sin(t * 0.31 + 1) * h * 0.012,
      };
      if (target !== null) goal.x = Math.min(w - glassW * 0.42, Math.max(glassW * 0.42, target * w));
      else if (mouse.on) {
        goal.x += (mouse.x - w / 2) * 0.42;
        goal.y += (mouse.y - h / 2) * 0.12;
      }
      const intro = reduced ? 1 : Math.min(1, Math.max(0, (t - 0.7) / 1.1));
      if (!landed) {
        // it slides in from the left, reading the headline as it goes
        now.x = reduced ? goal.x : -glassW * 0.2;
        now.y = goal.y;
        landed = intro > 0 || reduced;
      } else if (!reduced) {
        const before = now.x;
        now.x += (goal.x - now.x) * (1 - Math.exp(-dt * 2.3));
        now.y += (goal.y - now.y) * (1 - Math.exp(-dt * 2.3));
        const speed = dt ? (now.x - before) / dt : 0;
        now.vx += (speed - now.vx) * (1 - Math.exp(-dt * 6));
      }
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 4);
      now.lightX += ((mouse.on ? (mouse.x / w) * 2 - 1 : 0) - now.lightX) * ease;
      now.lightY += ((mouse.on ? (mouse.y / h) * 2 - 1 : 0) - now.lightY) * ease;
      now.tint += ((target === null ? 0 : (target - 0.5) * 0.5) - now.tint) * ease;

      // the words inside step out, change, and step back in
      if (written !== want) {
        now.words -= dt * 6;
        if (now.words <= 0 || reduced) {
          written = want;
          write();
        }
      } else now.words = reduced ? 1 : Math.min(1, now.words + dt * 2.2);

      const gh = glassH;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.size, w, h);
      gl.uniform4f(u.rect, now.x - glassW * 0.56, now.y - gh * 0.56, glassW * 1.12, gh * 1.2);
      gl.uniform2f(u.centre, now.x, now.y);
      gl.uniform2f(u.glass, glassW, gh);
      gl.uniform2f(u.light, now.lightX, now.lightY);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.lean, Math.max(-0.16, Math.min(0.16, now.vx * 0.00018)));
      gl.uniform1f(u.words, Math.max(0, now.words));
      gl.uniform1f(u.show, intro);
      gl.uniform1f(u.tint, now.tint);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const still = () => {
      if (reduced) draw(performance.now());
    };
    refresh.current = still;
    const observer = new ResizeObserver(() => {
      layout();
      still();
    });
    observer.observe(el);
    observer.observe(head);
    void Promise.all(
      ['300 1rem "Cormorant Garamond"', 'italic 300 1rem "Cormorant Garamond"'].map((f) => document.fonts.load(f)),
    ).then(() => {
      layout();
      still();
    });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      refresh.current = undefined;
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      gl.deleteTexture(shapeTexture);
      gl.deleteTexture(textTexture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    };
  }, [headline, reduced]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
