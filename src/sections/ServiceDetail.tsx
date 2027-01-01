import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AskUs } from '../components/AskUs';
import { AuroraBackground } from '../components/AuroraBackground';
import { Block } from '../components/Block';
import { Faqs } from '../components/Faqs';
import { PageTransition } from '../components/PageTransition';
import { SceneFilm } from '../components/SceneFilm';
import { SiteFooter } from '../components/SiteFooter';
import { ToolMark } from '../components/ToolMark';
import { TransitionLink } from '../components/TransitionLink';
import { steps } from '../data/about';
import { insights } from '../data/insights';
import { projects } from '../data/projects';
import { serviceDetails } from '../data/service-details';
import { services } from '../data/services';

const body = 'font-sans text-[15px] font-light leading-[1.85] text-muted';
const name = 'font-display text-[1.45rem] font-light leading-snug text-navy';

export function ServiceDetail() {
  const { slug = '' } = useParams();
  const index = services.findIndex((s) => s.slug === slug);
  const service = services[index];
  const detail = serviceDetails[slug];

  if (!service || !detail) return <Navigate to="/services" replace />;

  const next = services[(index + 1) % services.length];
  const project = projects.find((p) => p.slug === detail.work)!;
  const article = insights.find((a) => a.slug === detail.article)!;
  const related = [
    { kind: 'Related work', title: project.name, to: `/work/${project.slug}` },
    { kind: 'Good to read', title: article.title, to: `/insights/${article.slug}` },
  ];

  return (
    <PageTransition>
      <div className="relative min-h-dvh overflow-hidden bg-offwhite">
        <AuroraBackground />
        <main
          id="main"
          tabIndex={-1}
          className="relative z-10 px-6 pt-28 outline-none md:px-14 md:pt-32 lg:px-24 lg:pt-36"
        >
          <TransitionLink
            to="/services"
            data-cursor="BACK"
            className="group inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.24em] text-muted transition-colors hover:text-purple"
          >
            <ArrowLeft size={14} className="transition-transform duration-500 group-hover:-translate-x-1" />
            All Services
          </TransitionLink>

          <header className="mt-10 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
            <div>
              <h1 className="font-display text-[clamp(2.4rem,6vw,4.2rem)] font-light leading-[1.05] tracking-[-0.02em] text-navy">
                {service.title}
              </h1>
              <p className="mt-6 max-w-lg font-serif text-[20px] italic leading-relaxed text-navy/70">
                {service.tagline}
              </p>
              <p className={`mt-5 max-w-lg ${body}`}>{service.description}</p>
              <div className="mt-9">
                <AskUs about={service.title} />
              </div>
            </div>
            <div className="aspect-[16/10] overflow-hidden rounded-[2.5rem] bg-[#08051e]">
              <SceneFilm of="services" slug={service.slug} />
            </div>
          </header>

          <Block title={detail.question}>
            <p className="font-serif text-[19px] leading-[1.75] text-navy/85 md:text-[21px]">{detail.answer}</p>
            <h3 className={`mt-10 ${name}`}>This is for you if</h3>
            <ul className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {detail.forYou.map((sign) => (
                <li key={sign} className={`flex gap-3 ${body} leading-[1.6]`}>
                  <span aria-hidden="true" className="mt-[0.75em] h-px w-4 shrink-0 bg-purple/60" />
                  {sign}
                </li>
              ))}
            </ul>
          </Block>

          <Block title="What we do for you">
            <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {detail.parts.map((part) => (
                <div key={part.title}>
                  <h3 className={name}>{part.title}</h3>
                  <p className={`mt-3 ${body}`}>{part.body}</p>
                </div>
              ))}
            </div>
          </Block>

          <Block title="What it can look like" intro="Examples of what we can build, to help you picture it.">
            <ul className="glass glass-divide rounded-3xl px-7 py-1 md:px-10">
              {detail.examples.map((example) => (
                <li key={example.who} className="grid gap-2 py-7 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
                  <h3 className={name}>{example.who}</h3>
                  <p className={body}>{example.what}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block title="How we work">
            <ol className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <h3 className={name}>
                    <span className="mr-3 font-sans text-[13px] tabular-nums text-purple">{i + 1}</span>
                    {step.title}
                  </h3>
                  <p className={`mt-3 ${body}`}>{step.body}</p>
                </li>
              ))}
            </ol>
          </Block>

          <Block title="What does it cost?">
            <p className={body}>{detail.cost}</p>
            <TransitionLink
              to="/packages"
              data-cursor="OPEN"
              className="mt-5 inline-flex items-center gap-2 border-b border-purple/40 pb-1 font-sans text-[14px] text-navy transition-colors hover:text-purple"
            >
              See packages and prices
              <ArrowRight size={14} aria-hidden="true" />
            </TransitionLink>
            {service.tools.length > 0 && (
              <>
                <h3 className={`mt-10 ${name}`}>Tools we often use</h3>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
                  {service.tools.map((tool, i) => (
                    <ToolMark key={tool} id={tool} index={i} />
                  ))}
                </div>
              </>
            )}
          </Block>

          <Block title="Questions people ask">
            <div className="text-navy">
              <Faqs faqs={detail.faqs} />
            </div>
          </Block>

          <div className="mt-24 grid gap-10 border-t border-navy/10 pt-10 md:grid-cols-3">
            {[...related, { kind: 'Next service', title: next.title, to: `/services/${next.slug}` }].map((item) => (
              <TransitionLink key={item.to} to={item.to} data-cursor="OPEN" className="group block">
                <span className="font-sans text-[10px] uppercase tracking-[0.26em] text-muted">{item.kind}</span>
                <span className="mt-3 flex items-start justify-between gap-4 font-display text-[1.6rem] font-light leading-tight text-navy transition-colors duration-500 group-hover:text-purple">
                  {item.title}
                  <ArrowRight size={18} className="mt-1.5 shrink-0 transition-transform duration-500 group-hover:translate-x-1" />
                </span>
              </TransitionLink>
            ))}
          </div>
          <SiteFooter />
        </main>
      </div>
    </PageTransition>
  );
}
