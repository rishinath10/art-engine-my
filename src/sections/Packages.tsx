import { Check, Minus } from 'lucide-react';
import { AskUs, whatsapp } from '../components/AskUs';
import { Block } from '../components/Block';
import { Faqs } from '../components/Faqs';
import { PageShell } from '../components/PageShell';
import { Reveal } from '../components/Reveal';
import { faqGroups } from '../data/faq';
import { comparison, orderSteps, packageNotes } from '../data/packages';
import { formatPrice, products, type Product } from '../data/shop';

const websites = products.filter((p) => p.group === 'build');
const plans = products.filter((p) => p.kind === 'subscription');
const row = 'grid grid-cols-3 gap-x-3 gap-y-2 sm:grid-cols-[1.25fr_1fr_1fr_1fr] sm:gap-x-6';
const body = 'font-sans text-[15px] font-light leading-[1.85] text-muted';

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === 'string') return value;
  return value ? (
    <>
      <Check size={17} className="text-purple" aria-hidden="true" />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus size={15} className="text-navy/30" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </>
  );
}

function PackageRow({ product }: { product: Product }) {
  const notes = packageNotes[product.slug];
  return (
    <li id={product.slug} className="grid scroll-mt-28 gap-6 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-12">
      <div>
        <h3 className="font-display text-[1.7rem] font-light leading-tight text-navy">{product.name}</h3>
        <p className="mt-3 font-sans text-[1.5rem] tabular-nums text-navy">
          {formatPrice(product.amountSen)}{' '}
          <span className="text-[13px] font-light text-muted">{product.interval ? 'a month' : 'one-off'}</span>
        </p>
        <a
          href={whatsapp(`Hi Art Engine, I am interested in the ${product.name} package.`)}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="CHAT"
          className="mt-4 inline-block border-b border-purple/40 pb-1 font-sans text-[14px] text-navy transition-colors hover:text-purple"
        >
          Ask about this on WhatsApp
        </a>
      </div>
      <div>
        <p className={body}>{notes.goodFor}</p>
        <ul className="mt-5 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
          {product.features.map((feature) => (
            <li key={feature} className="flex gap-3 font-sans text-[14px] font-light leading-[1.55] text-navy/80">
              <Check size={15} className="mt-[0.2em] shrink-0 text-purple" aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
        <p className="mt-5 font-serif text-[16px] italic leading-relaxed text-navy/70">{notes.know}</p>
      </div>
    </li>
  );
}

export function Packages() {
  return (
    <PageShell
      eyebrow="Packages & prices"
      title={
        <>
          Clear prices,
          <br />
          <span className="italic">before you ask</span>
        </>
      }
      intro="Websites from RM 750 and monthly care from RM 150, in Malaysian ringgit. What you see is what you pay."
      nextId="start-a-project"
    >
      <Reveal>
        <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-light leading-[1.1] text-navy">
          Which website do you need?
        </h2>
        {/* On phones each row's name sits above its three answers, so nothing is off
            screen. The roles keep it a table once it is laid out as a grid. */}
        <div className="glass mt-8 rounded-3xl px-4 py-2 sm:px-8 sm:py-3">
          <table role="table" className="block w-full text-left font-sans text-[13px] font-light text-navy sm:text-[14px]">
            <thead role="rowgroup" className="block">
              <tr role="row" className={`${row} items-end py-5 sm:py-6`}>
                <td role="cell" className="hidden sm:block" />
                {websites.map((p) => (
                  <th key={p.slug} role="columnheader" scope="col" className="font-normal">
                    <span className="block font-display text-[1.05rem] font-light leading-tight sm:text-[1.35rem]">{p.name}</span>
                    <span className="mt-2 block text-[1rem] tabular-nums sm:text-[1.15rem]">{formatPrice(p.amountSen)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="block">
              {comparison.map((line) => (
                <tr key={line.label} role="row" className={`${row} items-center border-t border-navy/10 py-3.5 sm:py-4`}>
                  <th role="rowheader" scope="row" className="col-span-3 font-light text-muted sm:col-span-1">
                    {line.label}
                  </th>
                  {line.values.map((value, i) => (
                    <td key={i} role="cell" className="leading-snug">
                      <Cell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      <section className="mt-24">
        <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-light leading-[1.1] text-navy">
          Website packages
        </h2>
        <ul className="mt-6 divide-y divide-navy/10 border-y border-navy/10">
          {websites.map((p) => (
            <PackageRow key={p.slug} product={p} />
          ))}
        </ul>
      </section>

      <section className="mt-24">
        <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-light leading-[1.1] text-navy">
          Monthly plans
        </h2>
        <ul className="mt-6 divide-y divide-navy/10 border-y border-navy/10">
          {plans.map((p) => (
            <PackageRow key={p.slug} product={p} />
          ))}
        </ul>
      </section>

      <Block title="What happens after you order">
        <ol className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {orderSteps.map((step, i) => (
            <li key={step.title}>
              <h3 className="font-display text-[1.45rem] font-light text-navy">
                <span className="mr-3 font-sans text-[13px] tabular-nums text-purple">{i + 1}</span>
                {step.title}
              </h3>
              <p className={`mt-3 ${body}`}>{step.body}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block title="Need something bigger?" intro="AI, automation, apps, branding and custom systems are quoted, because the work depends on the problem.">
        <p className={body}>
          Tell us what you want to fix. You will see what is included and what it costs before anything begins, and
          you can say no at that point.
        </p>
        <div className="mt-7">
          <AskUs about="a custom project" />
        </div>
      </Block>

      <Block title="About prices and payment">
        <div className="text-navy">
          <Faqs faqs={faqGroups.find((g) => g.title === 'Prices and payment')!.faqs.slice(1)} />
        </div>
      </Block>
    </PageShell>
  );
}
