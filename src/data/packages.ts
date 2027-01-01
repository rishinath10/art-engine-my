/** What the cards on the services page have no room for. Prices and features stay in shop.ts. */

export const packageNotes: Record<string, { goodFor: string; know: string }> = {
  'single-page-website': {
    goodFor:
      'New businesses, freelancers, cafés and anyone who needs one good page to share. It says who you are, what you offer and how to reach you.',
    know: 'After the first year, the domain and hosting are renewed at a cost we tell you beforehand.',
  },
  'business-website': {
    goodFor:
      'Companies with several services or branches. Each service can have its own page, which helps customers and search engines find the right one.',
    know: 'Hosting is not included in this package. If you do not have any, ask us and we will tell you what it costs.',
  },
  'ecommerce-website': {
    goodFor:
      'Shops and brands ready to take orders online. Customers browse, add to the cart and pay on your own website.',
    know: 'Payment gateways charge their own fee on each sale, and hosting is separate. We explain both before you start.',
  },
  'wordpress-support-business': {
    goodFor: 'Owners who have a WordPress website and would rather not think about updates, backups and security.',
    know: 'Cancel at any time. There is no notice period and no cancellation fee.',
  },
  'wordpress-support-ecommerce': {
    goodFor: 'Online stores, where a broken checkout means lost sales. We also check the store and help with order problems.',
    know: 'Cancel at any time. There is no notice period and no cancellation fee.',
  },
  'social-media-management': {
    goodFor: 'Businesses that want to post regularly but never find the time. We plan, design and publish for you.',
    know: 'Advertising spend is separate, and it is always your decision.',
  },
};

/** The three website packages side by side. true means it is on that package's list. */
export const comparison: { label: string; values: (string | boolean)[] }[] = [
  { label: 'Best for', values: ['Getting online fast', 'Companies with several services', 'Selling products online'] },
  { label: 'Pages', values: ['One', 'Several', 'Store and products'] },
  { label: 'Works on phones', values: [true, true, true] },
  { label: 'Basic search engine setup', values: [true, true, true] },
  { label: 'WordPress, so you can edit it', values: [false, true, true] },
  { label: 'Products and shopping cart', values: [false, false, true] },
  { label: 'Online payment setup', values: [false, false, true] },
  { label: 'Domain and hosting, first year', values: [true, false, false] },
];

export const orderSteps = [
  {
    title: 'Choose',
    body: 'Pick a package, or ask us which one fits. Website packages are paid in full before work begins.',
  },
  {
    title: 'Send',
    body: 'We contact you within one business day and tell you what we need: your text, photos, logo and any access.',
  },
  {
    title: 'Build',
    body: 'We design and build it, and show it to you before anyone else sees it.',
  },
  {
    title: 'Launch',
    body: 'We put it online. From then on the finished work is yours, and a monthly plan can look after it if you wish.',
  },
];
