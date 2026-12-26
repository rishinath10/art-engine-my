/**
 * Photographs the glass city for the still picture shown before (or instead of)
 * the moving one, and prints where each name stands for city/places.ts.
 *
 *   npx vite --port 4330     in one terminal
 *   node scripts/city-stills.mjs [playwright module] [folder]
 */
import { writeFileSync } from 'node:fs';
const { default: pw } = await import(process.argv[2] ?? 'playwright');
const folder = process.argv[3] ?? '.';
const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const shapes = [['wide', 1000, 1.2, 16], ['tall', 390, 0.9, 10]];
await Promise.all(
  shapes.map(async ([name, width, ratio, font]) => {
    const page = await browser.newPage({ viewport: { width, height: Math.round(width / ratio) }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto('http://localhost:4330/privacy', { waitUntil: 'load' });
    const made = await page.evaluate(async ({ width, ratio, font }) => {
      const { createCity } = await import('/src/components/city/city.js');
      const box = document.createElement('div');
      box.style.cssText = `position:fixed;inset:0 auto auto 0;width:${width}px;height:${width / ratio}px`;
      const canvas = box.appendChild(document.createElement('canvas'));
      document.body.append(box);
      const titles = { 'digital-transformation': 22, 'agentic-ai-solutions': 20, 'creative-digital-experiences': 28, 'strategy-consulting': 21, 'technology-solutions': 20, 'business-digitalization': 23 };
      const labels = {};
      for (const [slug, letters] of Object.entries(titles)) {
        labels[slug] = box.appendChild(document.createElement('i'));
        labels[slug].style.cssText = `position:absolute;display:block;width:${letters * font * 0.52 + font * 2}px`;
      }
      const started = performance.now();
      const city = await createCity({ canvas, labels, small: ratio < 1 });
      city.draw(4);
      const picture = canvas.toDataURL('image/png');
      const h = width / ratio;
      const places = Object.fromEntries(
        Object.entries(labels).map(([slug, el]) => {
          const [x, y] = el.style.transform.match(/-?[\d.]+px/g).map(parseFloat);
          return [slug, [+((x / width) * 100).toFixed(1), +((y / h) * 100).toFixed(1)]];
        }),
      );
      return { picture, places, info: city.info(), took: Math.round(performance.now() - started) };
    }, { width, ratio, font });
    writeFileSync(`${folder}/city-${name}.png`, Buffer.from(made.picture.split(',')[1], 'base64'));
    console.log(name, JSON.stringify(made.places), JSON.stringify(made.info), `${made.took} ms`);
  }),
);
await browser.close();
