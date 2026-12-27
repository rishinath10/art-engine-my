import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SiteFooter } from '../components/SiteFooter';
import { AuroraBackground } from '../components/AuroraBackground';
import { Reveal } from '../components/Reveal';
import { SceneFilm } from '../components/SceneFilm';
import { projects } from '../data/projects';
import { TransitionLink } from '../components/TransitionLink';

export function WorkCaseStudy() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];


  if (!project) return <Navigate to="/work" replace />;

  const next = projects[(index + 1) % projects.length];
  const chapters = [
    { label: 'The challenge', body: project.challenge },
    { label: 'Our approach', body: project.approach },
    { label: 'The outcome', body: project.outcome },
  ];

  return (
    <PageTransition>
      <div className="relative min-h-dvh overflow-hidden bg-offwhite">
        <AuroraBackground />

        <main
          id="main"
          tabIndex={-1}
          className="relative z-10 px-6 pb-28 pt-28 outline-none md:px-14 md:pt-32 lg:px-24 lg:pt-36"
        >
          <TransitionLink
            to="/work"
            data-cursor="BACK"
            className="group inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.24em] text-muted transition-colors hover:text-purple"
          >
            <ArrowLeft
              size={14}
              className="transition-transform duration-500 group-hover:-translate-x-1"
            />
            All Work
          </TransitionLink>

          <div className="mt-10 grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-purple">
                {project.category} · {project.year}
              </p>
              <h1 className="mt-6 font-display text-[clamp(2.4rem,6vw,4.2rem)] font-light leading-[1.05] tracking-[-0.02em] text-navy">
                {project.name}
              </h1>
              <p className="mt-8 max-w-lg font-serif text-[18px] leading-relaxed text-navy/70 md:text-[20px]">
                {project.summary}
              </p>

              <div className="mt-10 flex flex-wrap gap-2">
                {project.services.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-navy/12 bg-white/50 px-4 py-2 font-sans text-[10px] uppercase tracking-[0.16em] text-navy/70 backdrop-blur-md"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Lifted and allowed to run past the right edge of the measure.
                One element breaking the grid is what stops a page of stacked
                full-width bands reading as a single flat plane. */}
            <div
              className="glass relative h-[340px] overflow-hidden rounded-[2.5rem] lg:h-[520px] lg:-mr-10"
              style={{
                boxShadow:
                  '0 50px 90px -46px rgba(17,25,54,0.5), 0 8px 24px -12px rgba(38,63,159,0.18), inset 0 1px 0 0 rgba(255,255,255,1)',
              }}
            >
              <SceneFilm of="work" slug={project.slug} />
            </div>
          </div>

          {/* The hairline grid does the dividing, so the gap colour shows
              through as the rule — the same band the About page uses. */}
          {project.results && (
            <div className="glass mt-24 grid gap-px overflow-hidden rounded-3xl bg-navy/[0.07] sm:grid-cols-3">
              {project.results.map((r, i) => (
                <Reveal key={r.label} delay={i * 0.08} className="bg-white/40 px-8 py-10">
                  <div className="font-display text-[clamp(2rem,4vw,3rem)] font-light tabular-nums text-navy">
                    {r.value}
                  </div>
                  <div className="mt-2 font-sans text-[10px] uppercase tracking-[0.22em] text-muted">
                    {r.label}
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {/* Three rows in one pane rather than three rules floating in a
              column: the story reads as one object, and the page stops being
              a stack of hairlines on open ground. */}
          <div className="glass glass-divide mt-20 rounded-3xl px-8 py-2 md:px-12">
            {chapters.map((c, i) => (
              <Reveal key={c.label} delay={i * 0.06}>
                <div className="grid gap-4 py-10 md:grid-cols-[180px_minmax(0,40rem)] md:gap-12">
                  <h2 className="font-sans text-[10px] uppercase tracking-[0.26em] text-royal/70">
                    {c.label}
                  </h2>
                  <p className="font-sans text-[15px] font-light leading-[1.95] text-muted">
                    {c.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-28 border-t border-navy/10 pt-10">
            <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-muted">
              Next Project
            </p>
            <TransitionLink
              to={`/work/${next.slug}`}
              data-cursor="OPEN"
              className="group mt-4 flex items-baseline gap-5"
            >
              <span className="font-display text-[clamp(1.9rem,4vw,3rem)] font-light text-navy transition-colors duration-500 group-hover:text-purple">
                {next.name}
              </span>
              <ArrowRight
                size={26}
                className="shrink-0 self-center text-navy transition-transform duration-500 group-hover:translate-x-2 group-hover:text-purple"
              />
            </TransitionLink>
          </div>
        <SiteFooter />
        </main>
      </div>
    </PageTransition>
  );
}
