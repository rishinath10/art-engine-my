import { ArrowUpRight } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { CityStage } from '../components/city/CityStage';
import { Reveal } from '../components/Reveal';
import { ShopSection } from '../components/shop/ShopSection';
import { services } from '../data/services';
import { ToolMark } from '../components/ToolMark';
import { TransitionLink } from '../components/TransitionLink';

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
      intro={
        <p className="lg:max-w-[20rem] xl:max-w-[24rem]">
          Six practices that work as one. Most engagements start in a single lane and grow across
          several as the picture gets clearer.
        </p>
      }
      nextId="work"
      stage={<CityStage />}
    >
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        {services.map((service, i) => (
          <Reveal key={service.slug} delay={(i % 2) * 0.1} className="h-full">
            <article
              id={service.slug}
              className="glass group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[2.5rem]"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={service.art}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col p-8 md:p-10">
                <h2 className="font-display text-[clamp(1.7rem,2.8vw,2.3rem)] font-light leading-tight text-navy">
                  {service.title}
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

                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-4 pt-8">
                  {service.tools.map((tool, ti) => (
                    <ToolMark key={tool} id={tool} index={ti} />
                  ))}
                </div>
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
