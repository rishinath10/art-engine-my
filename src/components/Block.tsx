import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

/** A titled part of a page: the heading on the left, what it says on the right. */
export function Block({ title, intro, children, id }: { title: ReactNode; intro?: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <section id={id} className="mt-24 scroll-mt-28 md:mt-32">
      <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-16">
        <div>
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-light leading-[1.1] tracking-[-0.01em] text-navy">
            {title}
          </h2>
          {intro && <p className="mt-5 max-w-md font-serif text-[17px] leading-relaxed text-navy/70">{intro}</p>}
        </div>
        <div className="min-w-0">{children}</div>
      </Reveal>
    </section>
  );
}
