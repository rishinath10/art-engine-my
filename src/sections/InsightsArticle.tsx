import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SiteFooter } from '../components/SiteFooter';
import { AuroraBackground } from '../components/AuroraBackground';
import { SceneFilm } from '../components/SceneFilm';
import { insights, readTime } from '../data/insights';
import { services } from '../data/services';
import { TransitionLink } from '../components/TransitionLink';

const para = 'font-serif text-[18px] leading-[1.8] text-navy/80';

export function InsightsArticle() {
  const { slug } = useParams();
  const index = insights.findIndex((p) => p.slug === slug);
  const post = insights[index];
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { damping: 30, stiffness: 200, mass: 0.4 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!post) return <Navigate to="/insights" replace />;

  const next = insights[(index + 1) % insights.length];
  const service = services.find((s) => s.slug === post.service)!;

  return (
    <PageTransition>
      <div className="relative min-h-dvh overflow-hidden bg-offwhite">
        <AuroraBackground />

        {mounted && (
          <motion.div
            className="fixed left-0 top-0 z-40 h-[2px] w-full origin-left bg-gradient-to-r from-purple to-royal"
            style={{ scaleX: progress }}
          />
        )}

        <main
          id="main"
          tabIndex={-1}
          className="relative z-10 px-6 pt-28 outline-none md:px-14 md:pt-32"
        >
          <div className="mx-auto max-w-2xl">
            <TransitionLink
              to="/insights"
              data-cursor="BACK"
              className="group inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.24em] text-muted transition-colors hover:text-purple"
            >
              <ArrowLeft
                size={14}
                className="transition-transform duration-500 group-hover:-translate-x-1"
              />
              All Insights
            </TransitionLink>

            <p className="mt-10 font-sans text-[10px] uppercase tracking-[0.3em] text-purple">
              {post.category} · {post.date} · {readTime(post)}
            </p>
            <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3.4rem)] font-light leading-[1.1] tracking-[-0.02em] text-navy">
              {post.title}
            </h1>
            <p className="mt-8 font-serif text-[19px] leading-relaxed text-navy/70">
              {post.excerpt}
            </p>
          </div>

          <div className="mx-auto mt-14 aspect-[16/9] max-w-4xl overflow-hidden rounded-[2.5rem] bg-[#08051e]">
            <SceneFilm {...post.film} />
          </div>

          <article className="mx-auto mt-16 max-w-2xl">
            <section className="rounded-3xl border border-purple/20 bg-white/70 p-7 md:p-9">
              <h2 className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-purple">
                In short
              </h2>
              <ul className="mt-5 space-y-3">
                {post.takeaways.map((point) => (
                  <li key={point} className="flex gap-4 font-sans text-[15px] font-light leading-[1.7] text-navy/85">
                    <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-purple/60" />
                    {point}
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-12 space-y-7">
              {post.intro.map((text, i) => (
                <p
                  key={text}
                  className={`${para} ${
                    i === 0
                      ? 'first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:font-light first-letter:leading-[0.8] first-letter:text-purple'
                      : ''
                  }`}
                >
                  {text}
                </p>
              ))}
            </div>

            {post.sections.map((section) => (
              <section key={section.heading} className="mt-14">
                <h2 className="font-display text-[clamp(1.6rem,3vw,2.1rem)] font-light leading-tight text-navy">
                  {section.heading}
                </h2>
                <div className="mt-5 space-y-6">
                  {section.body.map((text) => (
                    <p key={text} className={para}>
                      {text}
                    </p>
                  ))}
                  {section.points && (
                    <ul className="space-y-3">
                      {section.points.map((point) => (
                        <li key={point} className={`flex gap-4 ${para} leading-[1.65]`}>
                          <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-purple/60" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <div className="mt-16 rounded-3xl bg-navy p-8 text-white md:p-10">
              <p className="font-display text-[1.7rem] font-light leading-tight">{service.title}</p>
              <p className="mt-2 font-serif text-[17px] italic text-white/75">{service.tagline}</p>
              <TransitionLink
                to={`/services/${service.slug}`}
                data-cursor="OPEN"
                className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full border border-white/30 px-6 font-sans text-[11px] uppercase tracking-[0.16em] transition-colors hover:bg-white/10"
              >
                See how we can help
                <ArrowRight size={14} aria-hidden="true" />
              </TransitionLink>
            </div>
            {post.updated && (
              <p className="mt-6 font-sans text-[13px] font-light text-muted">Updated {post.updated}</p>
            )}
          </article>

          <div className="mx-auto mt-24 max-w-2xl border-t border-navy/10 pt-10">
            <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-muted">
              Next Reading
            </p>
            <TransitionLink
              to={`/insights/${next.slug}`}
              data-cursor="READ"
              className="group mt-4 flex items-baseline gap-5"
            >
              <span className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-light leading-tight text-navy transition-colors duration-500 group-hover:text-purple">
                {next.title}
              </span>
              <ArrowRight
                size={24}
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
