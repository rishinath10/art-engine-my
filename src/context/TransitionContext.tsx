import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Curtain, type CurtainPhase } from '../components/Curtain';
import { useScrollLock } from '../hooks/useScrollLock';

/** Lengths in milliseconds; the first and last match curtain.css. */
const COVER = 600;
const LIFT = 800;
/** Long enough for the logo to light up. */
const SHOWN = 400;
const SHOWN_FIRST = 850;
/** Nobody waits longer than this for a slow picture. */
const PATIENCE = 1600;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const frame = () => new Promise<number>((done) => requestAnimationFrame(done));

/** The pictures a visitor would see first have arrived, and the page is drawn. */
async function pageReady() {
  await frame();
  await frame();
  const seen = [...document.images].filter((img) => {
    const { top, bottom, width } = img.getBoundingClientRect();
    return width > 0 && bottom > 0 && top < innerHeight && !img.closest('.curtain');
  });
  await Promise.all(seen.map((img) => img.decode().catch(() => undefined)));
  // and the phone has caught its breath, so that the curtain lifts smoothly
  let last = await frame();
  for (let calm = 0; calm < 4; ) {
    const now = await frame();
    calm = now - last < 34 ? calm + 1 : 0;
    last = now;
  }
}

const TransitionContext = createContext<((go: () => void) => void) | null>(null);

/** Gives back a function that changes the page behind the curtain. */
export function useTransition() {
  const run = useContext(TransitionContext);
  if (!run) throw new Error('useTransition must be used within TransitionProvider');
  return run;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<CurtainPhase>('load');
  const busy = useRef(true);

  const lift = useCallback(async () => {
    setPhase('lift');
    await wait(LIFT);
    setPhase('idle');
    busy.current = false;
  }, []);

  // The first page: also wait for the two typefaces its title and text use.
  useEffect(() => {
    let gone = false;
    const seen = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? performance.now();
    const ready = Promise.all([
      document.fonts?.load('300 1rem "Cormorant Garamond"'),
      document.fonts?.load('300 1rem "Jost"'),
      pageReady(),
    ]).catch(() => undefined);
    Promise.all([Promise.race([ready, wait(PATIENCE)]), wait(seen + SHOWN_FIRST - performance.now())]).then(() => {
      if (!gone) lift();
    });
    return () => {
      gone = true;
    };
  }, [lift]);

  const run = useCallback(
    async (go: () => void) => {
      if (busy.current) return;
      busy.current = true;
      setPhase('cover');
      await wait(COVER + 30);
      setPhase('hold');
      go();
      await Promise.all([Promise.race([pageReady(), wait(PATIENCE)]), wait(SHOWN)]);
      lift();
    },
    [lift],
  );

  useScrollLock(phase !== 'idle' && phase !== 'lift');

  return (
    <TransitionContext.Provider value={run}>
      {children}
      <Curtain phase={phase} />
    </TransitionContext.Provider>
  );
}
