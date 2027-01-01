import { useEffect, useRef, useState } from 'react';

const FILM = '/city/night-1';

/**
 * Little KL at night, filmed in advance (see video/city) so that a phone only
 * has to play a video instead of drawing the city itself. The first frame is a
 * picture that loads with the page; the film follows once the page is done.
 */
export function NightCity({ still = false }: { still?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const load = () => setSrc(`${FILM}${matchMedia('(min-width: 1024px)').matches ? '' : '-small'}.mp4`);
    if (document.readyState === 'complete') {
      load();
      return;
    }
    window.addEventListener('load', load, { once: true });
    return () => window.removeEventListener('load', load);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || !src) return;
    // A phone saving its battery refuses; the picture stays.
    if (still || away) el.pause();
    else el.play().catch(() => undefined);
  }, [src, still, away]);

  // no need to run while you read further down
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, [src]);

  return (
    <div className="night-city" aria-hidden="true">
      <picture>
        <source media="(min-width: 1024px)" srcSet={`${FILM}.webp`} />
        <img src={`${FILM}-small.webp`} alt="" width={960} height={800} fetchPriority="high" draggable={false} />
      </picture>
      {src && (
        <video ref={video} src={src} muted loop playsInline preload="auto" tabIndex={-1} data-playing={playing} onPlaying={() => setPlaying(true)} />
      )}
    </div>
  );
}
