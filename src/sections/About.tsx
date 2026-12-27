import type { ReactNode } from 'react';
import { PageShell } from '../components/PageShell';
import { Reveal } from '../components/Reveal';
import { mission, reasons, steps, story, values, vision } from '../data/about';
import artEngine from '../assets/art/art-engine.webp';
import { monogram } from '../data/monogram';
import { company, legal } from '../data/site';

// The founding year rather than a count of years, so the figure never needs
// updating and never quietly goes stale.
const stats = [
  { value: String(company.founded), label: 'Working Since' },
  { value: company.projects, label: 'Projects Delivered' },
  { value: company.clients, label: 'Clients Served' },
  { value: String(company.countries.length), label: 'Countries' },
];

const link = 'rounded-sm transition-colors hover:text-purple';

/** The registration number appears once it is filled in; until then its row is left out. */
const details: { label: string; value: ReactNode }[] = [
  { label: 'Company', value: legal.entity },
  ...(legal.registrationNumber ? [{ label: 'Registration', value: legal.registrationNumber }] : []),
  { label: 'Established', value: String(company.founded) },
  { label: 'Based in', value: legal.address },
  {
    label: 'Email',
    value: (
      <a href={`mailto:${legal.email}`} className={link}>
        {legal.email}
      </a>
    ),
  },
  {
    label: 'WhatsApp',
    value: (
      <a href={`https://wa.me/${legal.whatsapp}`} target="_blank" rel="noreferrer" className={link}>
        {legal.phone}
      </a>
    ),
  },
];

const statement = 'font-display text-[clamp(1.65rem,2.7vw,2.5rem)] font-light leading-[1.2]';
const small = 'font-sans text-[14px] font-light leading-[1.85] text-muted';

function Heading({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <h2 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.2rem)] font-light leading-[1.1] text-navy">
        {children}
      </h2>
    </Reveal>
  );
}

export function About() {
  return (
    <PageShell
      eyebrow="01 — Who We Are"
      title={
        <>
          More Than
          <br />
          <span className="italic">a Digital Studio</span>
        </>
      }
      intro="We are a creative technology partner dedicated to helping brands, businesses and people thrive in a digital world."
      nextId="services"
    >
      <section aria-label="Vision and mission" className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <Reveal className="h-full">
          <div className="relative h-full overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-purple via-royal to-navy p-9 pb-14 text-white shadow-[0_50px_90px_-46px_rgba(17,25,54,0.7)] md:p-14 md:pb-20">
            <svg
              viewBox={`0 0 ${monogram.width} ${monogram.height}`}
              aria-hidden="true"
              className="absolute -bottom-[14%] -right-[12%] w-[78%] fill-white/[0.07]"
            >
              <path d={monogram.path} transform={`translate(0 ${monogram.height}) scale(1 -1)`} />
            </svg>
            <h2 className="relative font-serif text-xl italic text-white/80">Our vision</h2>
            <p className={`relative mt-6 ${statement}`}>{vision}</p>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="h-full">
          <div className="glass h-full rounded-[2.5rem] p-9 pb-14 md:p-14 md:pb-20">
            <h2 className="font-serif text-xl italic text-purple">Our mission</h2>
            <p className={`mt-6 text-navy ${statement}`}>{mission}</p>
          </div>
        </Reveal>
      </section>

      {story.length > 0 && (
        <section className="mt-28 grid gap-10 lg:mt-36 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Heading>Our story</Heading>
          <Reveal delay={0.1} className="space-y-6">
            {story.map((paragraph) => (
              <p key={paragraph} className="max-w-2xl font-serif text-[19px] leading-relaxed text-navy/75">
                {paragraph}
              </p>
            ))}
          </Reveal>
        </section>
      )}

      <section className="mt-28 grid gap-14 lg:mt-36 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
        <div>
          <Heading>What we value</Heading>
          <Reveal>
            <p className="mt-7 max-w-lg font-sans text-[15px] font-light leading-[1.9] text-muted">
              At Art Engine My Solutions, we combine creativity, technology and strategy to create
              meaningful digital experiences that drive real impact. We work with businesses ready to
              change how they operate — not to chase trends, but to build something that holds up.
            </p>
          </Reveal>
          {/* One pane rather than three: a single backdrop-filter, and the
              values read as one set instead of loose cards. */}
          <Reveal>
            <div className="glass glass-divide mt-10 rounded-3xl px-8 py-2 md:px-10">
              {values.map((value) => (
                <div key={value.title} className="py-7">
                  <h3 className="font-serif text-xl text-navy">{value.title}</h3>
                  <p className={`mt-2 max-w-md ${small}`}>{value.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <img
            src={artEngine}
            alt="An easel standing on gears, painted by a robotic arm"
            className="aspect-[4/5] w-full rounded-[2.5rem] object-cover shadow-[0_50px_90px_-46px_rgba(17,25,54,0.5)]"
          />
        </Reveal>
      </section>

      <section className="mt-28 lg:mt-36">
        <Heading>How we work</Heading>
        <ol className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.1}>
                <div aria-hidden="true" className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple to-royal font-sans text-[15px] text-white">
                    {i + 1}
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-purple/50 to-navy/10" />
                </div>
                <h3 className="mt-6 font-display text-[28px] font-light text-navy">{step.title}</h3>
                <p className={`mt-2 ${small}`}>{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-28 grid gap-12 lg:mt-36 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <Heading>Why businesses choose us</Heading>
        <Reveal>
          <ul className="glass grid gap-px overflow-hidden rounded-3xl bg-navy/[0.07] sm:grid-cols-2">
            {reasons.map((reason) => (
              <li key={reason.title} className="bg-white/40 p-8 md:p-10">
                <h3 className="font-display text-[26px] font-light leading-tight text-navy">{reason.title}</h3>
                <p className={`mt-3 ${small}`}>{reason.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* The hairline grid does the dividing, so the panel needs no internal
          borders — the gap colour shows through as the rule. */}
      <section
        aria-label="In numbers"
        className="glass mt-28 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-navy/[0.07] md:grid-cols-4 lg:mt-36"
      >
        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08} className="bg-white/40 px-7 py-10 md:px-8">
            <div className="font-display text-[clamp(2.2rem,4vw,3.2rem)] font-light tabular-nums text-navy">
              {stat.value}
            </div>
            <div className="mt-2 font-sans text-[10px] uppercase tracking-[0.22em] text-muted">
              {stat.label}
            </div>
          </Reveal>
        ))}

        {/* The count above is the headline; naming them is what makes it
            credible, so they get a full-width row rather than a tooltip. */}
        <Reveal
          delay={0.32}
          className="col-span-2 bg-white/40 px-7 py-8 md:col-span-4 md:px-8"
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-muted">
            Where we have worked
          </p>
          {/* Chips rather than dot-separated text: the list wraps to two lines
              on a phone, and a separator dot stranded at the start of a line
              reads as a mistake. */}
          <ul className="mt-4 flex flex-wrap gap-2">
            {company.countries.map((country) => (
              <li
                key={country}
                className="rounded-full border border-white/75 bg-white/55 px-3.5 py-1.5 font-sans text-[13px] font-light text-navy"
              >
                {country}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="mt-28 grid gap-10 lg:mt-36 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <Heading>Company details</Heading>
        <Reveal>
          <dl className="border-b border-navy/10">
            {details.map((detail) => (
              <div
                key={detail.label}
                className="grid grid-cols-[7rem_1fr] gap-4 border-t border-navy/10 py-5 md:grid-cols-[12rem_1fr]"
              >
                <dt className="font-sans text-[14px] font-light text-muted">{detail.label}</dt>
                <dd className="break-words font-serif text-[17px] text-navy md:text-[19px]">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>
    </PageShell>
  );
}
