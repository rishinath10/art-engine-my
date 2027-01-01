import { Plus } from 'lucide-react';
import type { Faq } from '../data/service-details';

/**
 * Questions that open in place. Plain <details>, so the answers are in the page
 * for search engines and for anyone without JavaScript. Takes its colours from
 * the page it sits on.
 */
export function Faqs({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-t border-current/15">
      {faqs.map((faq) => (
        <details key={faq.q} className="group border-b border-current/15">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <h3 className="font-display text-[clamp(1.25rem,2.2vw,1.6rem)] font-light leading-snug">
              {faq.q}
            </h3>
            <Plus
              size={18}
              aria-hidden="true"
              className="shrink-0 opacity-60 transition-transform duration-300 group-open:rotate-45"
            />
          </summary>
          <p className="max-w-2xl pb-7 font-sans text-[15px] font-light leading-[1.85] opacity-80">
            {faq.a}
          </p>
        </details>
      ))}
    </div>
  );
}
