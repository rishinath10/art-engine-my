import { ArrowRight } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { legal } from '../data/site';
import { useShop } from '../lib/checkout';

const panel = 'rounded-[1.75rem] border border-navy/10 bg-white/95 p-7 md:p-9';
const label = 'font-sans text-[10px] uppercase tracking-[0.26em] text-purple';
const heading = 'mt-4 font-display text-[1.7rem] font-light leading-tight text-navy';
const copy = 'mt-4 font-sans text-[15px] font-light leading-[1.85] text-muted';
const link = 'text-purple underline underline-offset-4';

/**
 * Plans are managed on Stripe's own customer page, which signs people in with
 * an emailed link. There is no account to hold here.
 */
export function Account() {
  const portal = useShop()?.portal;

  return (
    <PageShell
      eyebrow="Your account"
      title={
        <>
          Orders and
          <br />
          <span className="italic">plans</span>
        </>
      }
      intro="Change or cancel a monthly plan, or get help with something you bought."
    >
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section className={panel}>
          <p className={label}>Monthly plans</p>
          <h2 className={heading}>Manage your plan</h2>
          {portal ? (
            <>
              <p className={copy}>
                Update your card, download invoices or cancel. Enter the email you paid with and
                Stripe, who handle our payments, will send you a link to sign in.
              </p>
              <a
                href={portal}
                data-cursor="OPEN"
                className="group mt-7 inline-flex items-center gap-3 rounded-full bg-navy px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-purple"
              >
                Manage my plan
                <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </>
          ) : (
            <p className={copy}>
              To change your card, get an invoice or cancel, email{' '}
              <a href={`mailto:${legal.email}`} className={link}>
                {legal.email}
              </a>{' '}
              from the address you paid with.
            </p>
          )}
        </section>

        <section className={panel}>
          <p className={label}>One-off packages</p>
          <h2 className={heading}>Ask about an order</h2>
          <p className={copy}>
            Your receipt was emailed to you when you paid. For another copy, or to see how your
            project is going, email{' '}
            <a href={`mailto:${legal.email}`} className={link}>
              {legal.email}
            </a>{' '}
            or{' '}
            <a href={`https://wa.me/${legal.whatsapp}`} className={link}>
              WhatsApp us
            </a>
            .
          </p>
        </section>
      </div>
    </PageShell>
  );
}
