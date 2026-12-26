import { useState } from 'react';
import { Logo } from './Logo';
import './curtain.css';

/** load: the first page is on its way. cover, hold, lift: from one page to the next. */
export type CurtainPhase = 'load' | 'idle' | 'cover' | 'hold' | 'lift';

/**
 * The preloader: a night sky with a glowing horizon that rises over the page,
 * lights the logo while the next one gets ready, and lifts off it.
 */
export function Curtain({ phase }: { phase: CurtainPhase }) {
  // The first one is already on screen, drawn by the page's HTML, before any
  // script runs. Its light carries on from there instead of starting again.
  const [since] = useState(() => {
    if (typeof performance === 'undefined' || !performance.getEntriesByName) return 0;
    const seen = performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
    return seen ? performance.now() - seen : 0;
  });

  return (
    <div className="curtain" data-phase={phase} aria-hidden="true">
      <div className="curtain-sky" />
      {phase !== 'idle' && (
        <div className="curtain-logo" style={phase === 'load' ? { '--since': `${-Math.round(since)}ms` } as React.CSSProperties : undefined}>
          <Logo className="curtain-dim" />
          <div className="curtain-light">
            <Logo />
          </div>
          <span className="curtain-line" />
        </div>
      )}
    </div>
  );
}
