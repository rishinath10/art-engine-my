import { projects } from './projects';
import { insights } from './insights';
import { serviceDetails } from './service-details';

export interface PageMeta {
  title: string;
  description: string;
}

const SITE = 'Art Engine My';

const staticMeta: Record<string, PageMeta> = {
  '/': {
    title: `Website Design, Branding & AI in Kuala Lumpur — ${SITE}`,
    description:
      'A creative technology studio in Kuala Lumpur since 2018. Websites from RM 750, branding, AI agents and automation for small businesses in Malaysia.',
  },
  '/about': {
    title: `About Us — ${SITE}`,
    description:
      'The vision, mission and values of Art Engine My Solutions, a creative technology partner in Kuala Lumpur since 2018, and how we work with our clients.',
  },
  '/services': {
    title: `Web Design, AI & Digitalization Services in KL — ${SITE}`,
    description:
      'Websites and branding, AI agents, digitalization, custom software, digital strategy, and marine vessel tracking and IT support, from one team in Kuala Lumpur.',
  },
  '/packages': {
    title: `Website Packages & Prices in Malaysia — ${SITE}`,
    description:
      'Websites from RM 750, business websites at RM 1,500, online stores at RM 2,500 and monthly care from RM 150. Compare what each package includes.',
  },
  '/faq': {
    title: `Questions & Answers — ${SITE}`,
    description:
      'How much a website costs, how to pay, what we need from you, who owns the work and how to cancel. Plain answers from Art Engine My Solutions.',
  },
  '/work': {
    title: `Our Work — ${SITE}`,
    description:
      'Selected projects across branding, platforms, AI automation and digital campaigns — and the outcomes they delivered.',
  },
  '/insights': {
    title: `Insights — ${SITE}`,
    description:
      'Perspectives on agentic AI, digitalization and the craft of building digital experiences that last.',
  },
  '/contact': {
    title: `Contact — ${SITE}`,
    description:
      'Have a project in mind? Talk to Art Engine My Solutions in Kuala Lumpur about what you want to build.',
  },
  '/privacy': {
    title: `Privacy Notice — ${SITE}`,
    description:
      'What artenginemy.com collects, what we do with it, and how to have it corrected or removed under the Personal Data Protection Act 2010.',
  },
  '/terms': {
    title: `Terms of Sale — ${SITE}`,
    description:
      'What each package includes, how payment works, how to cancel a monthly plan, and when we refund.',
  },
  '/account': {
    title: `Your Account — ${SITE}`,
    description: 'Manage a monthly plan, or get help with something you bought.',
  },
  '/checkout/success': {
    title: `Thank You — ${SITE}`,
    description: 'Your payment went through.',
  },
  '/404': {
    title: `Page Not Found — ${SITE}`,
    description: 'That address does not lead anywhere on this site.',
  },
  '/start-a-project': {
    title: `Start a Project — ${SITE}`,
    description:
      'Tell us what you are looking to build and we will come back to you within one business day.',
  },
};

const fallback: PageMeta = staticMeta['/'];

export function metaForPath(pathname: string): PageMeta {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  if (staticMeta[path]) return staticMeta[path];

  const detail = path.startsWith('/services/') && serviceDetails[path.slice('/services/'.length)];
  if (detail) return { title: `${detail.metaTitle} — ${SITE}`, description: detail.metaDescription };

  const project = projects.find((p) => `/work/${p.slug}` === path);
  if (project) {
    return {
      title: `${project.name} — ${SITE}`,
      description: project.description,
    };
  }

  const article = insights.find((p) => `/insights/${p.slug}` === path);
  if (article) {
    return { title: `${article.title} — ${SITE}`, description: article.excerpt };
  }

  return fallback;
}
