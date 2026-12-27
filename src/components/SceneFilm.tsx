import { useEffect, useRef, useState } from 'react';

/**
 * A small night scene, filmed in advance (see video/scenes) so a phone only
 * plays a video. Its first frame is a picture; the film loads as it comes near
 * and runs only while it can be seen. Fills the box it is put in.
 */
export function SceneFilm({ of, slug }: { of: 'services' | 'work' | 'insights' | 'about'; slug: string }) {
  const file = `/${of}/${slug}-1`;
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = frame.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || saving || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const coming = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '50% 0px' });
    const seen = new IntersectionObserver(([entry]) => {
      // A phone saving its battery refuses to play; the picture stays.
      if (entry.isIntersecting) video.current?.play().catch(() => undefined);
      else video.current?.pause();
    });
    coming.observe(el);
    if (near) seen.observe(el);
    return () => {
      coming.disconnect();
      seen.disconnect();
    };
  }, [near]);

  return (
    <div ref={frame} className="relative h-full w-full bg-[#08051e]" aria-hidden="true">
      <img src={`${file}.webp`} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
      {near && (
        <video
          ref={video}
          src={`${file}.mp4`}
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover ${playing ? '' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
