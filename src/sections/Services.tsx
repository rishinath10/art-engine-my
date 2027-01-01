import { ArrowUpRight } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Reveal } from '../components/Reveal';
import { SceneFilm } from '../components/SceneFilm';
import { ShopSection } from '../components/shop/ShopSection';
import { services } from '../data/services';
import { ToolMark } from '../components/ToolMark';
import { TransitionLink } from '../components/TransitionLink';

/** An odd one at the end takes the whole row, picture beside words. */
const alone = (i: number) => i === services.length - 1 && i % 2 === 0;

export function Services() {
  return (
    <PageShell
      eyebrow="02 — What We Do"
      title={
        <>
          Digital solutions built
          <br />
          <span className="italic">to move you forward</span>
        </>
      }
      intro="Seven services, one team. Most people start with one and add another when they need it."
      nextId="work"
    >
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        {services.map((service, i) => (
          <Reveal key={service.slug} delay={(i % 2) * 0.1} className={`h-full ${alone(i) ? 'lg:col-span-2' : ''}`}>
            <article
              className={`glass group relative flex h-full flex-col overflow-hidden rounded-[2.5rem] ${alone(i) ? 'lg:flex-row' : ''}`}
            >
              <div className={`aspect-[16/10] overflow-hidden bg-[#08051e] ${alone(i) ? 'lg:w-1/2 lg:shrink-0' : ''}`}>
                <div className="h-full w-full transition-transform duration-[1200ms] ease-out group-hover:scale-105">
                  <SceneFilm of="services" slug={service.slug} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-8 md:p-10">
                <h2 className="font-display text-[clamp(1.7rem,2.8vw,2.3rem)] font-light leading-tight text-navy">
                  <TransitionLink
                    to={`/services/${service.slug}`}
                    data-cursor="OPEN"
                    className="transition-colors duration-500 after:absolute after:inset-0 after:content-[''] group-hover:text-purple"
                  >
                    {service.title}
                  </TransitionLink>
                </h2>
                <p className="mt-2 font-serif text-[16px] italic text-navy/65">{service.tagline}</p>
                <p className="mt-5 font-sans text-[14px] font-light leading-[1.85] text-muted">
                  {service.description}
                </p>

                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                  {service.specialisms.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 font-sans text-[13px] font-light text-navy/80"
                    >
                      <span className="h-1 w-1 rounded-full bg-purple/60" />
                      {item}
                    </li>
                  ))}
                </ul>

                {/* above the card's link, so that the marks keep their own hover */}
                <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-5 gap-y-4 self-start pt-8">
                  {service.tools.map((tool, ti) => (
                    <ToolMark key={tool} id={tool} index={ti} />
                  ))}
                </div>
                <p aria-hidden="true" className="mt-7 flex items-center gap-2 font-sans text-[13px] text-navy transition-colors duration-500 group-hover:text-purple">
                  Read more
                  <ArrowUpRight size={15} className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <ShopSection />

      <Reveal className="mt-20">
        <div className="glass flex flex-col items-start gap-6 rounded-3xl p-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-navy">
              Not sure which you need?
            </h2>
            <p className="mt-2 font-serif text-base italic text-muted">
              Tell us the problem. We'll tell you the shortest route through it.
            </p>
          </div>
          <TransitionLink
            to="/start-a-project"
            data-cursor="OPEN"
            className="group inline-flex items-center gap-3 rounded-full bg-navy px-8 py-4 font-sans text-[10px] uppercase tracking-[0.2em] text-white transition-colors duration-500 hover:bg-purple"
          >
            Start a Project
            <ArrowUpRight
              size={15}
              className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </TransitionLink>
        </div>
      </Reveal>
    </PageShell>
  );
}
