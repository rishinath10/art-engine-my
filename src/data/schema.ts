import { projects } from './projects';
import { insights, wordCount } from './insights';
import { allFaqs, homeFaqs } from './faq';
import { serviceDetails, type Faq } from './service-details';
import { services } from './services';
import { products } from './shop';
import { metaForPath } from './meta';
import { SITE_URL, SITE_NAME, OG_IMAGE, LOGO_URL, company, legal } from './site';

/**
 * Structured data for the prerenderer. Imported only by the SSR entry, so none
 * of it reaches the browser bundle.
 */

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/** "August 2026" -> "2026-08-01". Returns undefined for anything unexpected. */
function isoDate(human: string): string | undefined {
  const [month, year] = human.trim().toLowerCase().split(/\s+/);
  const index = MONTHS.indexOf(month);
  if (index === -1 || !/^\d{4}$/.test(year ?? '')) return undefined;
  return `${year}-${String(index + 1).padStart(2, '0')}-01`;
}

/**
 * Absolute URL for a route, with the trailing slash the server actually
 * serves — see the matching note in scripts/prerender.mjs. Without it every
 * canonical and breadcrumb URL pointed at a 301.
 */
const absolute = (path: string) => `${SITE_URL}${path.endsWith('/') ? path : path + '/'}`;

/** One identity for the business, which every other block points at. */
const ORG = `${SITE_URL}/#organization`;
const SITE = `${SITE_URL}/#website`;

const publisher = {
  '@type': 'Organization',
  '@id': ORG,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: LOGO_URL },
};

const organisation = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG,
  name: SITE_NAME,
  alternateName: ['Art Engine', 'Art Engine My'],
  url: `${SITE_URL}/`,
  logo: LOGO_URL,
  image: OG_IMAGE,
  description: metaForPath('/').description,
  email: legal.email,
  telephone: legal.phoneE164,
  foundingDate: String(company.founded),
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kuala Lumpur',
    addressCountry: 'MY',
  },
  areaServed: company.countries.map((name) => ({ '@type': 'Country', name })),
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: legal.email,
    telephone: legal.phoneE164,
    areaServed: 'MY',
  },
  knowsAbout: services.map((s) => s.title),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, url: absolute(`/services/${s.slug}`) },
    })),
  },
};

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'en-MY',
  publisher: { '@id': ORG },
};

const faqPage = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const packageList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Website packages and monthly plans',
  itemListElement: products.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Service',
      name: p.name,
      description: p.tagline,
      url: `${absolute('/packages')}#${p.slug}`,
      provider: { '@id': ORG },
      areaServed: 'MY',
      offers: {
        '@type': 'Offer',
        price: (p.amountSen / 100).toFixed(2),
        priceCurrency: 'MYR',
        ...(p.interval && {
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: (p.amountSen / 100).toFixed(2),
            priceCurrency: 'MYR',
            unitCode: 'MON',
          },
        }),
      },
    },
  })),
};

/** Section a nested page hangs off, for the breadcrumb trail. */
const SECTIONS: Record<string, { path: string; name: string }> = {
  services: { path: '/services', name: 'Services' },
  work: { path: '/work', name: 'Our Work' },
  insights: { path: '/insights', name: 'Insights' },
};

/** Where the search title is longer than the page's own name. */
const NAMES: Record<string, string> = { '/services': 'Services', '/packages': 'Packages & Prices', '/faq': 'Questions' };

function breadcrumbs(path: string) {
  if (path === '/') return null;

  const trail: { name: string; item: string }[] = [{ name: 'Home', item: `${SITE_URL}/` }];
  const [section, slug] = path.replace(/^\//, '').split('/');
  const parent = SECTIONS[section];

  if (slug && parent) {
    trail.push({ name: parent.name, item: absolute(parent.path) });
  }

  const service = services.find((s) => path === `/services/${s.slug}`);
  const leaf = service?.title ?? NAMES[path] ?? metaForPath(path).title.split(' — ')[0];
  trail.push({ name: leaf, item: absolute(path) });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

/** Every JSON-LD block a given route should carry. */
export function schemasForPath(path: string): unknown[] {
  const blocks: unknown[] = [];

  // On every page, so that one read on its own still says who is speaking.
  blocks.push(organisation, website);

  if (path === '/') blocks.push(faqPage(homeFaqs));
  if (path === '/faq') blocks.push(faqPage(allFaqs));
  if (path === '/packages') blocks.push(packageList);

  const service = services.find((s) => path === `/services/${s.slug}`);
  if (service) {
    const detail = serviceDetails[service.slug];
    blocks.push(
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        serviceType: service.title,
        description: detail.answer,
        url: absolute(path),
        provider: { '@id': ORG },
        areaServed: company.countries.map((name) => ({ '@type': 'Country', name })),
        audience: {
          '@type': 'BusinessAudience',
          name: service.slug === 'marine-technology' ? 'Marine and shipping companies' : 'Small businesses',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: service.title,
          itemListElement: detail.parts.map((part) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: part.title, description: part.body },
          })),
        },
      },
      faqPage(detail.faqs),
    );
  }

  const article = insights.find((a) => `/insights/${a.slug}` === path);
  if (article) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.excerpt,
      articleSection: article.category,
      abstract: article.takeaways.join(' '),
      datePublished: isoDate(article.date),
      dateModified: isoDate(article.updated ?? article.date),
      wordCount: wordCount(article),
      inLanguage: 'en-MY',
      author: publisher,
      publisher,
      image: OG_IMAGE,
      mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(path) },
    });
  }

  const project = projects.find((p) => `/work/${p.slug}` === path);
  if (project) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.name,
      description: project.description,
      genre: project.category,
      dateCreated: project.year,
      creator: publisher,
      image: OG_IMAGE,
      url: absolute(path),
    });
  }

  const crumbs = breadcrumbs(path);
  if (crumbs) blocks.push(crumbs);

  return blocks;
}
