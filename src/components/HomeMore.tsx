import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { steps } from '../data/about';
import { homeFaqs } from '../data/faq';
import { projects } from '../data/projects';
import { services } from '../data/services';
import { formatPrice, products } from '../data/shop';
import { company, legal } from '../data/site';
import { whatsapp } from './AskUs';
import { Faqs } from './Faqs';
import { Reveal } from './Reveal';
import { SceneFilm } from './SceneFilm';
import { SiteFooter } from './SiteFooter';
import { TransitionLink } from './TransitionLink';

const websites = products.filter((p) => p.group === 'build');
const cheapestPlan = Math.min(...products.filter((p) => p.interval).map((p) => p.amountSen));

const numbers = [
  { value: String(company.founded), label: 'Working since' },
  { value: company.projects, label: 'Projects delivered' },
  { value: company.clients, label: 'Clients served' },
  { value: String(company.countries.length), label: 'Countries' },
];

/** What the homepage says once you scroll past the city. Same night, all words. */
export function HomeMore() {
  return (
    <div className="dusk" id="more">
      <section className="dusk-open">
        <Reveal>
          <h2>
            A creative technology studio in Kuala Lumpur, helping small businesses be{' '}
            <em>seen, trusted and chosen.</em>
          </h2>
          <p>
            {legal.entity} designs websites and brands, builds AI agents and automation, and moves businesses from
            paper and spreadsheets to simple digital systems. For the marine industry, it builds AIS vessel tracking and
            reporting systems with full IT support. Clear prices, plain words, and one team for all of it.
          </p>
        </Reveal>
        <Reveal>
          <dl>
            {numbers.map((n) => (
              <div key={n.label}>
                <dt>{n.label}</dt>
                <dd>{n.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section>
        <Reveal className="dusk-head">
          <h2>What we do</h2>
          <TransitionLink to="/services" data-cursor="OPEN">
            All services <ArrowRight size={14} aria-hidden="true" />
          </TransitionLink>
        </Reveal>
        <ul className="dusk-list">
          {services.map((service) => (
            <li key={service.slug}>
              <TransitionLink to={`/services/${service.slug}`} data-cursor="OPEN">
                <h3>{service.title}</h3>
                <p>{service.tagline}</p>
                <ArrowUpRight size={20} aria-hidden="true" />
              </TransitionLink>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <Reveal className="dusk-head">
          <h2>Websites with the price on the page</h2>
          <TransitionLink to="/packages" data-cursor="OPEN">
            Compare packages <ArrowRight size={14} aria-hidden="true" />
          </TransitionLink>
        </Reveal>
        <ul className="dusk-prices">
          {websites.map((p) => (
            <li key={p.slug}>
              <h3>{p.name}</h3>
              <strong>{formatPrice(p.amountSen)}</strong>
              <p>{p.tagline}</p>
            </li>
          ))}
        </ul>
        <p className="dusk-note">
          Already have a website? We can look after it from {formatPrice(cheapestPlan).replace(' ', '\u00a0')} a month.
        </p>
      </section>

      <section>
        <Reveal className="dusk-head">
          <h2>Some of our work</h2>
          <TransitionLink to="/work" data-cursor="OPEN">
            All work <ArrowRight size={14} aria-hidden="true" />
          </TransitionLink>
        </Reveal>
        <ul className="dusk-work">
          {projects.map((project) => (
            <li key={project.slug}>
              <TransitionLink to={`/work/${project.slug}`} data-cursor="OPEN">
                <div>
                  <SceneFilm of="work" slug={project.slug} />
                </div>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <Reveal className="dusk-head">
          <h2>How we work</h2>
        </Reveal>
        <ol className="dusk-steps">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span>{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="dusk-faq">
        <Reveal className="dusk-head">
          <h2>Good questions</h2>
          <TransitionLink to="/faq" data-cursor="OPEN">
            All questions <ArrowRight size={14} aria-hidden="true" />
          </TransitionLink>
        </Reveal>
        <Faqs faqs={homeFaqs} />
      </section>

      <section className="dusk-end">
        <Reveal>
          <h2>
            Tell us what you <em>have in mind.</em>
          </h2>
          <p>One sentence is enough. We reply within one business day.</p>
          <div>
            <a
              href={whatsapp('Hi Art Engine, I have a project in mind.')}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="CHAT"
            >
              WhatsApp us
            </a>
            <a href={`mailto:${legal.email}`} data-cursor="WRITE">
              {legal.email}
            </a>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}
