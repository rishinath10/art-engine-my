/**
 * Single source for the facts that live outside the page content: where the
 * site is served from, where its social profiles are, and what the hero's
 * story button plays. The build reads the same values when it writes canonical
 * tags, the sitemap and robots.txt, so there is one place to change them.
 */

/** Canonical origin. No trailing slash — every consumer appends the path. */
export const SITE_URL = 'https://artenginemy.com';

export const SITE_NAME = 'Art Engine My Solutions';

/** 1200×630 card used by WhatsApp, LinkedIn, X and iMessage previews. */
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

/** Square-ish brand mark, for the search-result knowledge panel. */
export const LOGO_URL = `${SITE_URL}/logo.png`;

export interface SocialLink {
  id: 'linkedin' | 'instagram' | 'youtube';
  label: string;
  /** Empty until the real profile URL is known — an empty entry is not rendered. */
  url: string;
}

/**
 * Add the real profile URLs here and the icons reappear across the site.
 * They stay hidden while blank rather than linking nowhere.
 */
export const socials: SocialLink[] = [
  { id: 'linkedin', label: 'LinkedIn', url: '' },
  { id: 'instagram', label: 'Instagram', url: '' },
  { id: 'youtube', label: 'YouTube', url: '' },
];

export const activeSocials = socials.filter((s) => s.url !== '');

/**
 * The studio's own facts, supplied by the client. Read by the About page and
 * by the structured data the build emits, so the two cannot disagree.
 */
export const company = {
  founded: 2018,
  clients: '100+',
  projects: '1000+',
  countries: ['Malaysia', 'Singapore', 'Qatar', 'Indonesia', 'India', 'Sri Lanka'],
};

/**
 * Details the privacy notice quotes. Confirm these before the notice is
 * treated as final — an empty registration number simply omits that line.
 */
export const legal = {
  entity: 'Art Engine My Solutions',
  registrationNumber: '',
  email: 'hello@artenginemy.com',
  /** As written on the page. */
  phone: '+60 18-929 3609',
  /** Same number, dialable — for tel: links and structured data. */
  phoneE164: '+60189293609',
  /** Digits only, as wa.me expects. */
  whatsapp: '60189293609',
  address: 'Kuala Lumpur, Malaysia',
  /** How long enquiry details are kept once a conversation ends. */
  retention: '24 months',
  /** Last substantive revision of the privacy notice, shown at its head. */
  updated: '24 December 2026',
  /** Same, for the terms page. */
  termsUpdated: '5 September 2026',
  /** Flip to true when analytics goes in — it turns on the measurement section. */
  usesAnalytics: false,
};

/**
 * Embed URL for the brand film behind "Watch Our Story" — a YouTube or Vimeo
 * embed link, or a direct .mp4. While it is blank the button routes to the
 * About page instead of doing nothing.
 */
export const STORY_VIDEO_URL = '/film/story-1.mp4';
/** The upright cut of the same film, for phones. Give a new film a new number:
 *  browsers keep these files for a year. */
export const STORY_VIDEO_TALL_URL = '/film/story-1-tall.mp4';
