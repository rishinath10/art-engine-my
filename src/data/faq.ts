import { company, legal } from './site';
import { formatPrice, products } from './shop';
import type { Faq } from './service-details';

/**
 * The questions people ask before they buy. Every answer about money,
 * cancelling or ownership says what the terms page says, and prices come from
 * the catalogue, so changing one changes both.
 */

const price = (slug: string) => formatPrice(products.find((p) => p.slug === slug)!.amountSen);
const places = `${company.countries.slice(0, -1).join(', ')} and ${company.countries.at(-1)}`;

export const faqGroups: { title: string; faqs: Faq[] }[] = [
  {
    title: 'About us',
    faqs: [
      {
        q: 'What does Art Engine My Solutions do?',
        a: `Art Engine My Solutions is a creative technology studio in Kuala Lumpur, Malaysia. We design websites and brands, build AI agents and automation, and help small businesses move from paper and spreadsheets to simple digital systems. We also build AIS vessel tracking and reporting systems for the marine industry, with full IT support. We have been working since ${company.founded}.`,
      },
      {
        q: 'Where are you based, and who do you work with?',
        a: `We are based in Kuala Lumpur and work with clients online. So far we have served ${company.clients} clients in ${company.countries.length} countries: ${places}.`,
      },
      {
        q: 'Do you work with very small businesses?',
        a: `Yes. Our website packages start at ${price('single-page-website')} because many good businesses start small. You do not need a big budget or a technical team to work with us.`,
      },
    ],
  },
  {
    title: 'Prices and payment',
    faqs: [
      {
        q: 'How much does a website cost?',
        a: `A single page website is ${price('single-page-website')}, a multi-page business website is ${price('business-website')} and an e-commerce website is ${price('ecommerce-website')}. These are one-off prices in Malaysian ringgit, and no tax is added at checkout.`,
      },
      {
        q: 'How do I pay?',
        a: 'Website packages are paid in full before work begins. Monthly plans are charged on the same date each month until you cancel. Payment is handled by Stripe, so we never see or store your full card number.',
      },
      {
        q: 'Are there any hidden costs?',
        a: 'No. The features listed on a package are what it includes. If you ask for something outside the list, we tell you the cost before doing it, not on an invoice afterwards.',
      },
      {
        q: 'Can I get a refund?',
        a: 'If you change your mind before we have started, we refund you in full. Once work has started, we refund the part we have not yet done. Costs we have already paid for you, such as a domain name, cannot be refunded.',
      },
      {
        q: 'How much do AI, automation or custom systems cost?',
        a: 'These are quoted, because the work depends on the problem. Tell us what you want to fix, and you will see what is included and what it costs before anything begins.',
      },
    ],
  },
  {
    title: 'Websites',
    faqs: [
      {
        q: 'How long does it take to build a website?',
        a: 'It depends on the size of the website and how soon we receive your text and photos, which is what most projects wait for. If you have a date in mind, tell us first and we will say honestly whether it can be done.',
      },
      {
        q: 'What do you need from me to start?',
        a: 'Your text, photos, logo, and any access we need, such as your domain or current website. If you are not sure what to write, send us what you have and we will tell you what is missing.',
      },
      {
        q: 'Are the domain and hosting included?',
        a: 'The Single Page Website includes the domain and hosting for the first year. After that, renewal is chargeable and we tell you the cost before anything renews. The other packages do not include hosting unless your proposal says so.',
      },
      {
        q: 'Will my website appear on Google?',
        a: 'Every package includes basic search engine setup, so that Google can find and understand your pages. No one can honestly promise a certain position, and you should be careful with anyone who does.',
      },
      {
        q: 'Who owns the website?',
        a: 'You do. Once a package is paid for in full, the finished work is yours to use, change and keep.',
      },
    ],
  },
  {
    title: 'After launch',
    faqs: [
      {
        q: 'What happens after my website goes live?',
        a: `You can run it yourself, or leave the care to us. WordPress support is ${price('wordpress-support-business')} a month for a business website and ${price('wordpress-support-ecommerce')} a month for an online store. It covers updates, backups, security monitoring and help on WhatsApp.`,
      },
      {
        q: 'Can I cancel a monthly plan?',
        a: 'Yes, at any time. There is no notice period and no cancellation fee. The plan stays active until the end of the month you have already paid for.',
      },
      {
        q: 'Can you manage my social media too?',
        a: `Yes. Social media management is ${price('social-media-management')} a month. It includes content planning, branded post designs, publishing and a monthly summary of how your page is doing.`,
      },
    ],
  },
  {
    title: 'Getting started',
    faqs: [
      {
        q: 'How do I start a project?',
        a: `Send us a message on WhatsApp at ${legal.phone}, email ${legal.email}, or fill in the short form on our Start a Project page. One sentence is enough. We reply within one business day.`,
      },
      {
        q: 'I do not know which service I need. What should I do?',
        a: 'Tell us the problem in your own words and leave the rest to us. We will suggest the shortest way to fix it, even when that is smaller than what you had in mind.',
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((g) => g.faqs);

/** The few that earn a place on the homepage. */
const onHome = [
  'What does Art Engine My Solutions do?',
  'How much does a website cost?',
  'How long does it take to build a website?',
  'Who owns the website?',
  'How do I start a project?',
];
export const homeFaqs = onHome.map((q) => allFaqs.find((f) => f.q === q)!);
