import { ArrowUpRight } from 'lucide-react';
import { legal } from '../data/site';
import { TransitionLink } from './TransitionLink';

export const whatsapp = (message: string) =>
  `https://wa.me/${legal.whatsapp}?text=${encodeURIComponent(message)}`;

/** The two ways to go on: a message now, or the longer form. */
export function AskUs({ about }: { about: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={whatsapp(`Hi Art Engine, I would like to ask about ${about}.`)}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="CHAT"
        className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-navy px-7 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-purple"
      >
        Ask on WhatsApp
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
      <TransitionLink
        to="/start-a-project"
        data-cursor="OPEN"
        className="inline-flex min-h-12 items-center rounded-full border border-navy/20 px-7 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-navy transition-colors duration-300 hover:border-purple hover:text-purple"
      >
        Start a project
      </TransitionLink>
    </div>
  );
}
