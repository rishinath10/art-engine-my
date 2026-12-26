import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, X } from 'lucide-react';
import { services } from '../../data/services';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { City } from './city';
import { places } from './places';
import './city.css';

/** Only names that belong below the island rather than over a roof. */
const LOW = ['creative-digital-experiences', 'technology-solutions', 'business-digitalization'];

/** The still picture is kept for people who asked for less data or less motion. */
function wantsStill() {
  const link = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(link?.saveData) ||
    /2g|3g/.test(link?.effectiveType ?? '')
  );
}

/**
 * Little KL, the glass city at the top of the Services page. It opens as a
 * picture with ordinary links on it; the moving city is fetched once the page
 * has settled, fades in over the picture, and rests whenever it is off screen.
 */
export function CityStage() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const names = useRef<Record<string, HTMLElement>>({});
  const city = useRef<City | null>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [live, setLive] = useState(false);
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const small = useMediaQuery('(max-width: 639px)');
  const service = services.find((s) => s.slug === open);

  const choose = useCallback((slug: string | null) => {
    city.current?.select(slug);
    setOpen(slug);
    setTouched(true);
  }, []);

  useEffect(() => {
    const box = stage.current;
    const holder = canvas.current;
    if (!box || !holder || wantsStill()) return;

    let gone = false;
    let asked = false;
    let visible = false;
    let timer = 0;
    const view = document.createElement('canvas');

    const giveUp = () => {
      if (gone) return;
      setLive(false);
      setOpen(null);
      city.current?.dispose();
      city.current = null;
    };
    const rest = () => {
      if (visible && !document.hidden) city.current?.start();
      else city.current?.stop();
    };
    const fetchCity = async () => {
      try {
        const { createCity } = await import('./city');
        if (gone) return;
        holder.replaceChildren(view);
        const made = await createCity({
          canvas: view,
          labels: names.current,
          small: window.innerWidth < 768,
          onPick: (slug) => choose(slug),
          onHover: (slug) => {
            box.dataset.cursor = slug ? 'OPEN' : 'DRAG';
          },
          onTired: giveUp,
        });
        if (gone) {
          made.dispose();
          return;
        }
        city.current = made;
        view.addEventListener('webglcontextlost', giveUp);
        setLive(true);
        rest();
      } catch {
        // no WebGL here: the picture and its links stay
        holder.replaceChildren();
      }
    };
    const ask = () => {
      if (asked || !visible || document.readyState !== 'complete') return;
      asked = true;
      timer = window.setTimeout(fetchCity, 500);
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      ask();
      rest();
    });
    seen.observe(box);
    const sized = new ResizeObserver(() => city.current?.resize());
    sized.observe(box);
    window.addEventListener('load', ask);
    document.addEventListener('visibilitychange', rest);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener('load', ask);
      document.removeEventListener('visibilitychange', rest);
      view.removeEventListener('webglcontextlost', giveUp);
      city.current?.dispose();
      city.current = null;
    };
  }, [choose]);

  useEffect(() => {
    if (!open) return;
    closer.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') choose(null);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open, choose]);

  const pickName = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (!city.current || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    opener.current = e.currentTarget;
    choose(slug);
  };
  const back = () => {
    choose(null);
    requestAnimationFrame(() => requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })));
  };

  return (
    <div ref={stage} className="city" data-live={live} data-open={Boolean(open)} data-cursor={live ? 'DRAG' : undefined}>
      <picture>
        <source media="(max-width: 639px)" srcSet="/city/little-kl-1-tall.webp" />
        <img
          src="/city/little-kl-1.webp"
          alt="A miniature Kuala Lumpur in frosted glass, with one building for each service"
          className="city-still"
          fetchPriority="high"
        />
      </picture>
      <div ref={canvas} className="city-view" aria-hidden="true" onPointerDown={() => setTouched(true)} />

      <ul>
        {services.map((s) => {
          const [x, y, sx, sy] = places[s.slug];
          return (
            <li key={s.slug}>
              <a
                ref={(el) => {
                  if (el) names.current[s.slug] = el;
                }}
                href={`#${s.slug}`}
                onClick={(e) => pickName(e, s.slug)}
                className="city-name"
                data-low={LOW.includes(s.slug)}
                data-cursor="OPEN"
                style={{ '--x': `${x}%`, '--y': `${y}%`, '--sx': `${sx}%`, '--sy': `${sy}%` } as CSSProperties}
              >
                <span>{s.title}</span>
              </a>
            </li>
          );
        })}
      </ul>

      <p className="city-hint" data-on={live && !touched} aria-hidden="true">
        {small ? 'Swipe to turn. Tap a building.' : 'Drag to turn. Click a building.'}
      </p>

      <AnimatePresence>
        {service && (
          <motion.div
            key={service.slug}
            role="group"
            aria-label={service.title}
            className="city-card glass"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: 12, transition: { duration: 0.25 } }}
          >
            <button
              ref={closer}
              type="button"
              onClick={back}
              aria-label="Back to the whole city"
              data-cursor="CLOSE"
            >
              <X size={17} strokeWidth={1.5} />
            </button>
            <h2 className="font-display text-[clamp(1.55rem,2.4vw,2.1rem)] font-light leading-tight text-navy">
              {service.title}
            </h2>
            <p className="mt-2 font-serif text-[16px] italic text-navy/70">{service.tagline}</p>
            <a
              href={`#${service.slug}`}
              data-cursor="OPEN"
              className="group mt-5 inline-flex items-center gap-3 rounded-full bg-navy px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.2em] text-white transition-colors duration-500 hover:bg-purple"
            >
              See this service
              <ArrowDown size={14} className="transition-transform duration-500 group-hover:translate-y-1" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
