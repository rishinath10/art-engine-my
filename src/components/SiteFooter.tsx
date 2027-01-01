import { TransitionLink } from './TransitionLink';
import { SocialLinks } from './SocialLinks';
import { services } from '../data/services';
import { activeSocials, legal } from '../data/site';

/** The foot of every page. Inherits its colour, so it also works at night. */
const link = 'rounded-sm opacity-75 transition-opacity hover:opacity-100';

const explore = [
  ['About Us', '/about'],
  ['Our Work', '/work'],
  ['Packages & Prices', '/packages'],
  ['Insights', '/insights'],
  ['Questions', '/faq'],
  ['Contact', '/contact'],
];

const small = [
  ['My account', '/account'],
  ['Terms', '/terms'],
  ['Privacy', '/privacy'],
];

function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="font-sans text-[10px] uppercase tracking-[0.26em] opacity-60">{title}</p>
      <ul className="mt-3 font-sans text-[14px] font-light">
        {links.map(([label, to]) => (
          <li key={to}>
            <TransitionLink to={to} data-cursor="OPEN" className={`${link} inline-block py-1.5`}>
              {label}
            </TransitionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="safe-b relative z-10 mt-20 border-t border-current/15 pt-12">
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-[1.7rem] font-light leading-tight">{legal.entity}</p>
          <p className="mt-3 max-w-xs font-sans text-[14px] font-light leading-[1.75] opacity-75">
            A creative technology studio in Kuala Lumpur for websites, branding, AI and automation.
          </p>
          <p className="mt-4 font-sans text-[14px] font-light">
            <a href={`mailto:${legal.email}`} className={`${link} inline-block py-1.5`}>
              {legal.email}
            </a>
            <br />
            <a href={`https://wa.me/${legal.whatsapp}`} className={`${link} inline-block py-1.5`}>
              WhatsApp {legal.phone}
            </a>
          </p>
          {activeSocials.length > 0 && <SocialLinks className="mt-4 gap-4" />}
        </div>
        <Column title="Services" links={services.map((s) => [s.title, `/services/${s.slug}`])} />
        <Column title="Explore" links={explore} />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-current/15 py-6 font-sans text-[10px] uppercase tracking-[0.22em]">
        {/* the page may have been built last year */}
        <span suppressHydrationWarning className="opacity-70">
          © {new Date().getFullYear()} {legal.entity}
        </span>
        <div className="flex gap-x-6">
          {small.map(([label, to]) => (
            <TransitionLink key={to} to={to} data-cursor="OPEN" className={`${link} py-2`}>
              {label}
            </TransitionLink>
          ))}
        </div>
      </div>
    </footer>
  );
}
