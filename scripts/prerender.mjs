import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrEntry = pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href;

const {
  render,
  staticPaths,
  errorPath,
  clientPaths,
  metaForPath,
  schemasForPath,
  products,
  formatPrice,
  services,
  projects,
  insights,
  company,
  legal,
  SITE_URL,
  SITE_NAME,
  OG_IMAGE,
} = await import(ssrEntry);

const template = readFileSync(join(dist, 'index.html'), 'utf8');

const escape = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Absolute URL for a route. Search engines and link unfurlers both need one. */
/**
 * Absolute URL for a route, with the trailing slash the server actually
 * serves. Each page is a directory with an index.html, so a request for
 * "/about" is redirected to "/about/" by the web server — pointing canonical
 * tags and the sitemap at the unslashed form made every one of them a hop
 * through a 301. This is also what nginx will do, so it survives the move
 * off Apache.
 */
const absolute = (path) => `${SITE_URL}${path.endsWith('/') ? path : path + '/'}`;

/**
 * The typefaces the first screen actually paints in: the display face at 300
 * in both roman and italic, and the body sans. Preloading exactly these starts
 * the download alongside the stylesheet instead of after it; preloading the
 * whole family would compete with them for bandwidth.
 */
function criticalFontHrefs() {
  const cssFile = readdirSync(join(dist, 'assets')).find((f) => f.endsWith('.css'));
  if (!cssFile) return [];
  const css = readFileSync(join(dist, 'assets', cssFile), 'utf8');

  const wanted = [
    { family: 'Cormorant Garamond', weight: '300', style: 'normal' },
    { family: 'Cormorant Garamond', weight: '300', style: 'italic' },
    { family: 'Jost', weight: '300', style: 'normal' },
  ];

  const hrefs = [];
  for (const block of css.match(/@font-face\s*\{[^}]*\}/g) ?? []) {
    const family = block.match(/font-family:\s*['"]?([^;'"]+)/)?.[1]?.trim();
    const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
    const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? 'normal';
    const url = block.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if (!url) continue;
    if (wanted.some((w) => w.family === family && w.weight === weight && w.style === style)) {
      hrefs.push(url);
    }
  }
  return hrefs;
}

const fontPreloads = criticalFontHrefs()
  .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`)
  .join('');

function buildHead(path, meta, { indexable }) {
  const url = absolute(path);
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    indexable
      ? '<meta name="robots" content="index, follow, max-image-preview:large" />'
      : '<meta name="robots" content="noindex, follow" />',
    `<meta property="og:site_name" content="${escape(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_MY" />`,
    `<meta property="og:type" content="${path.startsWith('/insights/') ? 'article' : 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escape(SITE_NAME)} — Creativity. Technology. Digitalization." />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(meta.title)}" />`,
    `<meta name="twitter:description" content="${escape(meta.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  ];
  for (const schema of schemasForPath(path)) {
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }
  return tags.join('');
}

function writePage(path, { indexable = true } = {}) {
  const meta = metaForPath(path);
  let page = template.replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`);

  page = page
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta name="description" content="${escape(meta.description)}" />`,
    )
    .replace(
      'name="theme-color" content="#F8F8FA"',
      path === '/' ? 'name="theme-color" content="#08051e"' : '$&',
    )
    .replace('</head>', `${fontPreloads}${buildHead(path, meta, { indexable })}</head>`);

  return page;
}

let written = 0;

for (const path of staticPaths) {
  const outDir = path === '/' ? dist : join(dist, path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), writePage(path));
  written += 1;
}

// The server's ErrorDocument. Kept out of the sitemap and marked noindex.
writeFileSync(join(dist, '404.html'), writePage(errorPath, { indexable: false }));

// Account and checkout pages: real files so a direct visit and Stripe's
// redirect both resolve, but noindex and absent from the sitemap.
for (const path of clientPaths) {
  const outDir = join(dist, path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), writePage(path, { indexable: false }));
  written += 1;
}

// --- sitemap.xml -----------------------------------------------------------
// Priority follows the hub-and-spoke shape of the site: the hub, then the six
// destinations, then the individual case studies and articles.
const lastmod = new Date().toISOString().slice(0, 10);
const priorityFor = (path) => {
  if (path === '/') return '1.0';
  return path.split('/').length > 2 ? '0.6' : '0.8';
};

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  staticPaths
    .map(
      (path) =>
        `  <url>\n` +
        `    <loc>${absolute(path)}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>${path === '/' ? 'weekly' : 'monthly'}</changefreq>\n` +
        `    <priority>${priorityFor(path)}</priority>\n` +
        `  </url>`,
    )
    .join('\n') +
  `\n</urlset>\n`;

writeFileSync(join(dist, 'sitemap.xml'), sitemap);

// --- robots.txt ------------------------------------------------------------
// Everyone is welcome. The AI assistants are named because some of them look
// for their own name before they read a site.
const assistants = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
];
writeFileSync(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\n` +
    `${assistants.map((name) => `User-agent: ${name}`).join('\n')}\nAllow: /\n\n` +
    `# Plain text versions: ${SITE_URL}/llms.txt and ${SITE_URL}/llms-full.txt\n` +
    `Sitemap: ${SITE_URL}/sitemap.xml\n`,
);

// --- llms.txt and llms-full.txt --------------------------------------------
// The site as plain text, for AI assistants: a short guide with links, and every
// page in full. The second is read back from the pages just written, so it
// always says what they say.
const unescape = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

function plainText(html) {
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  return unescape(
    main
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|svg|nav|footer|button|form)\b[\s\S]*?<\/\1>/g, '')
      // what a screen reader is not told is decoration here too
      .replace(/<(span|p)\b[^>]*aria-hidden="true"[^>]*>[^<]*<\/\1>/g, '')
      .replace(/<br[^>]*>/g, ' ')
      .replace(
        /<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/g,
        (_, level, inner) => `\n\n${'#'.repeat(+level + 1)} ${inner.replace(/\s+/g, ' ')}\n\n`,
      )
      .replace(
        /<tr\b[^>]*>([\s\S]*?)<\/tr>/g,
        (_, row) =>
          `\n- ${(row.match(/<t[hd]\b[\s\S]*?<\/t[hd]>/g) ?? [])
            .map((cell) => cell.replace(/<[^>]+>/g, ' ').trim())
            .filter(Boolean)
            .join(' | ')}\n`,
      )
      .replace(/<li\b[^>]*>/g, '\n- ')
      .replace(
        /<\/?(p|div|section|article|header|ul|ol|li|dl|dt|dd|a|summary|details|table|thead|tbody)\b[^>]*>/g,
        '\n',
      )
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/^-\n+(?=[^\n#-])/gm, '- ')
    .replace(/^-\n+(?=#)/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// The server sends text files without naming their character set, so browsers can
// garble anything fancier than plain punctuation.
const ascii = (text) =>
  text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s*\u2014\s*/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00b7/g, '|')
    .replace(/\u00a9/g, '(c)')
    .replace(/\u00a0/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const link = (title, path, about) => `- [${title}](${absolute(path)}): ${about}`;
const priceOf = (p) => `${formatPrice(p.amountSen)}${p.interval ? ' a month' : ' one-off'}`;
const intro =
  `# ${SITE_NAME}\n\n` +
  `> ${SITE_NAME} (also called Art Engine, or Art Engine My) is a creative technology studio in Kuala Lumpur, Malaysia, working since ${company.founded}. It designs websites and brands, builds AI agents and automation, and helps small businesses move from paper and spreadsheets to simple digital systems. For the marine industry, it builds AIS vessel tracking and reporting systems and provides full IT support on board and ashore.\n\n`;

writeFileSync(
  join(dist, 'llms.txt'),
  ascii(
    intro +
      [
        `- Based in: ${legal.address}`,
        `- Email: ${legal.email}`,
        `- WhatsApp: ${legal.phone}`,
        `- Experience: ${company.projects} projects for ${company.clients} clients since ${company.founded}`,
        `- Countries served: ${company.countries.join(', ')}`,
        `- Prices are in Malaysian ringgit (RM). No tax is added at checkout.`,
      ].join('\n') +
      `\n\n## Services\n\n${services.map((s) => link(s.title, `/services/${s.slug}`, s.tagline)).join('\n')}` +
      `\n\n## Packages and prices\n\n${products.map((p) => `- ${p.name}: ${priceOf(p)}. ${p.tagline}`).join('\n')}\n` +
      link(
        'Compare the packages',
        '/packages',
        'what each one includes, and what happens after you order',
      ) +
      `\n\n## About and help\n\n` +
      [
        link('About us', '/about', 'vision, mission, values and how we work'),
        link(
          'Questions and answers',
          '/faq',
          'prices, payment, timing, ownership, cancelling and support',
        ),
        link('Contact', '/contact', 'email, WhatsApp and a short form'),
        link(
          'Start a project',
          '/start-a-project',
          'tell us what you need and get a reply within one business day',
        ),
      ].join('\n') +
      `\n\n## Work\n\n${projects.map((p) => link(p.name, `/work/${p.slug}`, p.description)).join('\n')}` +
      `\n\n## Articles\n\n${insights.map((a) => link(a.title, `/insights/${a.slug}`, a.excerpt)).join('\n')}` +
      `\n\n## Optional\n\n` +
      [
        `- [Everything on this site in one text file](${SITE_URL}/llms-full.txt)`,
        link('Terms of sale', '/terms', 'what you get, cancelling and refunds'),
        link('Privacy notice', '/privacy', 'what the site collects'),
      ].join('\n') +
      '\n',
  ),
);

const forms = ['/start-a-project', '/contact'];
writeFileSync(
  join(dist, 'llms-full.txt'),
  ascii(
    intro +
      staticPaths
        .filter((path) => !forms.includes(path))
        .map((path) => {
          const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
          return `---\n\nPage: ${absolute(path)}\n\n${plainText(html)}\n`;
        })
        .join('\n'),
  ),
);

// --- api/_catalogue.php ----------------------------------------------------
// The checkout reads its prices from here, never from the browser. Generated
// from the same list the cards are drawn from, so the two cannot disagree.
const catalogue = products.map(({ slug, name, kind, amountSen, interval, tagline }) => ({
  slug,
  name,
  kind,
  amountSen,
  interval,
  tagline,
}));
writeFileSync(
  join(dist, 'api', '_catalogue.php'),
  `<?php\nreturn json_decode(<<<'JSON'\n${JSON.stringify(catalogue, null, 2)}\nJSON, true);\n`,
);

rmSync(join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(
  `prerendered ${written} pages + 404.html, sitemap.xml, robots.txt, llms.txt, llms-full.txt`,
);
