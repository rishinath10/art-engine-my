import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GLOBE_LON_START, GLOBE_STEP, globeRows } from '../data/globe';
import { useReducedMotion } from '../hooks/useReducedMotion';

type Vec = [number, number, number];

const RAD = Math.PI / 180;
const toVec = (lon: number, lat: number): Vec => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

const HOME = { name: 'Malaysia', at: toVec(101.69, 3.14), dx: 12, dy: -10 };
/** dx/dy place each label clear of its own arc and its neighbours. */
const AWAY = [
  { name: 'Singapore', at: toVec(103.82, 1.35), dx: 12, dy: 8 },
  { name: 'Indonesia', at: toVec(106.85, -6.21), dx: 12, dy: 4 },
  { name: 'Sri Lanka', at: toVec(79.86, 6.93), dx: -12, dy: 14 },
  { name: 'India', at: toVec(77.21, 28.61), dx: -12, dy: -6 },
  { name: 'Qatar', at: toVec(51.53, 25.29), dx: -12, dy: -6 },
];

/**
 * The camera is rolled so the line from Qatar to Indonesia runs level with the
 * horizon. North-up, one end or the other always falls off the page.
 */
const right = (() => {
  const a = AWAY[4].at;
  const b = AWAY[1].at;
  return unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
})();
const middle = unit([
  AWAY[4].at[0] + AWAY[1].at[0],
  AWAY[4].at[1] + AWAY[1].at[1],
  AWAY[4].at[2] + AWAY[1].at[2],
]);
const up = cross(middle, right);
const toCamera = (p: Vec): Vec => [dot(p, right), dot(p, up), dot(p, middle)];

const TILT = 68 * RAD;
const SWAY = 3.2 * RAD;

function arcPoints(to: Vec): Vec[] {
  const angle = Math.acos(dot(HOME.at, to));
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(t * Math.PI) * angle * 0.075;
    return toCamera([
      (HOME.at[0] * a + to[0] * b) * lift,
      (HOME.at[1] * a + to[1] * b) * lift,
      (HOME.at[2] * a + to[2] * b) * lift,
    ]);
  });
}

/** Flat [x, y, z, x, y, z, …] in camera space, split by whether we work there. */
function buildDots() {
  const land: number[] = [];
  const served: number[] = [];
  for (const [lat, ...runs] of globeRows) {
    const lonStep = GLOBE_STEP / Math.cos(lat * RAD);
    for (let r = 0; r < runs.length; r += 3) {
      const target = runs[r + 2] === 2 ? served : land;
      for (let i = 0; i < runs[r + 1]; i++) {
        target.push(...toCamera(toVec(GLOBE_LON_START + (runs[r] + i) * lonStep, lat)));
      }
    }
  }
  return { land: new Float32Array(land), served: new Float32Array(served) };
}

interface Geometry {
  w: number;
  h: number;
  r: number;
  top: number;
}

function measure(w: number, h: number): Geometry {
  const phone = w < 768;
  const r = phone ? w * 0.86 : Math.min(w * 0.62, h * 1.02);
  // short screens give up some of the globe before it reaches the copy above
  const shown = phone ? Math.min(r * 0.21 + 56, h * 0.16) : r * 0.21 + 76;
  return { w, h, r, top: h - shown };
}

/**
 * The world rising along the foot of the homepage, with the countries the
 * studio serves lit up and arcs leaving Kuala Lumpur. Drawn to a canvas, so it
 * adds nothing to the prerendered HTML.
 */
export function Globe({ dimmed = false }: { dimmed?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setGeo(measure(el.clientWidth, el.clientHeight)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!geo || !el || !ctx) return;

    const { w, h, r, top } = geo;
    const phone = w < 768;
    // arcs rise above the horizon, so the canvas starts a little higher
    const head = r * 0.16;
    const height = h - top + head;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = w * dpr;
    el.height = height * dpr;
    ctx.scale(dpr, dpr);

    const arcs = AWAY.map((m) => arcPoints(m.at));
    const homeAt = toCamera(HOME.at);
    const awayAt = AWAY.map((m) => toCamera(m.at));
    const cx = w / 2;
    const cy = head + r;
    const sinT = Math.sin(TILT);
    const cosT = Math.cos(TILT);

    // Drop every dot that stays over the horizon or off the page however far
    // the globe turns, so each frame only touches what can be seen.
    const reachable = (list: Float32Array) => {
      const kept: number[] = [];
      for (let i = 0; i < list.length; i += phone ? 6 : 3) {
        const seen = [-6, 0, 6].some((deg) => {
          const zz = list[i + 2] * Math.cos(deg * RAD) - list[i] * Math.sin(deg * RAD);
          const xx = list[i] * Math.cos(deg * RAD) + list[i + 2] * Math.sin(deg * RAD);
          return (
            zz * cosT - list[i + 1] * sinT > 0 &&
            cy - (list[i + 1] * cosT + zz * sinT) * r < height &&
            Math.abs(xx * r) < w / 2 + 4
          );
        });
        if (seen) kept.push(list[i], list[i + 1], list[i + 2]);
      }
      return new Float32Array(kept);
    };
    const all = buildDots();
    const dots = { land: reachable(all.land), served: reachable(all.served) };

    let pointer = 0;
    let turn = 0;
    let frame = 0;
    const started = performance.now();

    let drawn = 0;

    const draw = (now: number) => {
      // the turn is slow enough that 30 frames a second is indistinguishable
      if (!reduced) frame = requestAnimationFrame(draw);
      if (now - drawn < 30) return;
      drawn = now;
      const t = reduced ? 60 : (now - started) / 1000;
      turn += (pointer - turn) * 0.08;
      const sway = (reduced ? 0 : Math.sin(t * 0.16) * SWAY) + turn;
      const s = Math.sin(sway);
      const c = Math.cos(sway);
      const project = (x: number, y: number, z: number) => {
        const zz = z * c - x * s;
        return {
          x: cx + (x * c + z * s) * r,
          y: cy - (y * cosT + zz * sinT) * r,
          depth: zz * cosT - y * sinT,
        };
      };

      ctx.clearRect(0, 0, w, height);

      const plot = (list: Float32Array, size: number, near: string, far: string) => {
        for (const limb of [true, false]) {
          ctx.fillStyle = limb ? far : near;
          for (let i = 0; i < list.length; i += 3) {
            const zz = list[i + 2] * c - list[i] * s;
            const depth = zz * cosT - list[i + 1] * sinT;
            if (depth < 0.02 || depth < 0.16 !== limb) continue;
            const y = cy - (list[i + 1] * cosT + zz * sinT) * r;
            if (y > height) continue;
            ctx.fillRect(cx + (list[i] * c + list[i + 2] * s) * r, y, size, size);
          }
        }
      };
      const size = phone ? 1.5 : 2;
      plot(dots.land, size, 'rgba(38,63,159,0.34)', 'rgba(38,63,159,0.18)');
      plot(dots.served, size + 0.5, 'rgba(110,53,197,0.95)', 'rgba(110,53,197,0.6)');

      ctx.lineCap = 'round';
      arcs.forEach((points, i) => {
        const grown = Math.min(1, Math.max(0, (t - 1.4 - i * 0.2) / 1.3));
        const last = Math.floor(grown * (points.length - 1));
        if (last < 1) return;
        ctx.beginPath();
        for (let k = 0; k <= last; k++) {
          const p = project(...points[k]);
          if (k) ctx.lineTo(p.x, p.y);
          else ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(110,53,197,0.55)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // a small light travelling out along each finished route
        if (grown === 1 && !reduced) {
          const at = ((t * 0.22 + i * 0.2) % 1) * (points.length - 1);
          const p = project(...points[Math.floor(at)]);
          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#6E35C5';
          ctx.stroke();
        }
      });

      const marker = (at: Vec, radius: number) => {
        const p = project(...at);
        ctx.fillStyle = '#6E35C5';
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        return p;
      };
      const label = (p: { x: number; y: number }, name: string, dx: number, dy: number) => {
        if (w < 1024) return;
        ctx.font = '500 11px Jost, sans-serif';
        ctx.textAlign = dx < 0 ? 'right' : 'left';
        // a halo in the globe's own colour keeps the name clear of the dots
        ctx.strokeStyle = 'rgba(240,241,253,0.95)';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.strokeText(name, p.x + dx, p.y + dy);
        ctx.fillStyle = '#111936';
        ctx.fillText(name, p.x + dx, p.y + dy);
      };

      const home = project(...homeAt);
      if (!reduced) {
        const beat = (t * 0.4) % 1;
        ctx.strokeStyle = `rgba(110,53,197,${0.6 * (1 - beat)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(home.x, home.y, 6 + beat * 26, 0, 7);
        ctx.stroke();
      }
      awayAt.forEach((at, i) => label(marker(at, phone ? 2.6 : 3.6), AWAY[i].name, AWAY[i].dx, AWAY[i].dy));
      label(marker(homeAt, phone ? 4 : 5.5), HOME.name, HOME.dx, HOME.dy);

    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer = (e.clientX / window.innerWidth - 0.5) * 5 * RAD;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [geo, reduced]);

  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {geo && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, y: reduced ? 0 : 90 }}
          animate={{ opacity: dimmed ? 0.18 : 1, y: 0 }}
          transition={{
            opacity: { duration: 0.6 },
            y: { duration: 1.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <div
            className="absolute rounded-full"
            style={{
              width: geo.r * 2,
              height: geo.r * 2,
              left: geo.w / 2 - geo.r,
              top: geo.top,
              background:
                'linear-gradient(to bottom, #FFFFFF 0%, #E9ECFC 5%, #D3DAF8 12%, #CFC6F2 24%)',
              boxShadow:
                '0 -2px 14px rgba(255,255,255,0.95), 0 -22px 90px rgba(110,130,226,0.42), inset 0 3px 10px #FFFFFF',
            }}
          />
          <canvas
            ref={canvas}
            className="absolute left-0 w-full"
            style={{
              top: geo.top - geo.r * 0.16,
              height: geo.h - geo.top + geo.r * 0.16,
              // the land fades out before it reaches the footer line
              maskImage: 'linear-gradient(to top, transparent 24px, black 62px)',
              WebkitMaskImage: 'linear-gradient(to top, transparent 24px, black 62px)',
            }}
          />
        </motion.div>
      )}
    </div>
  );
}
