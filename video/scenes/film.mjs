/**
 * Films the small scenes for Services, Our Work, Insights and About.
 *
 *   node scenes/film.mjs shoot masters         draws every frame (needs `npm run preview`)
 *   node scenes/film.mjs cut masters 1         makes public/{services,work,insights,about}/*-1: the films and their first frames
 *
 * Add names at the end to do only some of them. The site lets browsers keep
 * these files for a year, so changed films need the next number.
 * Needs Playwright and ffmpeg. Set PLAYWRIGHT to its path if it is not installed here.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { once } from 'node:events';
import { dirname, join } from 'node:path';

const FPS = 60;
const HANDS = 3;
const COLOUR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
/**
 * Where each film goes. It begins at its best moment, in seconds: that frame is
 * the picture people see first. Our Work and Insights show theirs in several
 * shapes, so those are taller and keep everything near the middle.
 */
const SCENES = {
  transformation: { file: 'services/digital-transformation', height: 750 },
  agents: { file: 'services/agentic-ai-solutions', height: 750 },
  creative: { file: 'services/creative-digital-experiences', height: 750 },
  strategy: { file: 'services/strategy-consulting', height: 750 },
  technology: { file: 'services/technology-solutions', height: 750 },
  digitalization: { file: 'services/business-digitalization', height: 750 },
  marine: { file: 'services/marine-technology', height: 750 },
  brand: { file: 'work/premium-lifestyle-brand' },
  invitation: { file: 'work/e-invitation-platform', begin: 4.7 },
  automation: { file: 'work/business-automation' },
  campaign: { file: 'work/digital-campaign' },
  team: { file: 'insights/rise-of-agentic-ai-in-business' },
  cabinet: { file: 'insights/why-digitalization-matters-more-than-ever', begin: 2.2 },
  hourglass: { file: 'insights/creating-digital-experiences-that-last', begin: 2.6 },
  engine: { file: 'about/art-engine', width: 960, height: 1200, begin: 6 },
};
const [job, masters, ...rest] = process.argv.slice(2);
const number = job === 'cut' ? rest.shift() : null;
const names = rest.length ? rest : Object.keys(SCENES);

async function shoot() {
  const { default: playwright } = await import(process.env.PLAYWRIGHT ?? 'playwright');
  mkdirSync(masters, { recursive: true });
  const queue = [...names];
  async function hand() {
    for (let name; (name = queue.shift()); ) {
      const browser = await playwright.chromium.launch({
        executablePath: process.env.CHROMIUM,
        args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
      });
      const page = await browser.newPage({ viewport: { width: SCENES[name].width ?? 1200, height: SCENES[name].height ?? 900 } });
      page.on('pageerror', (e) => {
        console.error(name, e.message);
        process.exit(1);
      });
      await page.goto(`http://localhost:4310/video/scenes/index.html?${name}`);
      await page.waitForFunction('window.ready', null, { timeout: 120_000 });
      const frames = (await page.evaluate('window.LOOP')) * FPS;
      const tape = spawn(
        'ffmpeg',
        ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '8', ...COLOUR, join(masters, `${name}.mp4`)],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      );
      const closed = once(tape, 'close');
      for (let i = 0; i < frames; i++) {
        const image = await page.evaluate((t) => window.frame(t), i / FPS + (SCENES[name].begin ?? 5.2));
        if (!tape.stdin.write(Buffer.from(image.split(',')[1], 'base64'))) await once(tape.stdin, 'drain');
        if (i % 60 === 59) console.log(`${name} ${i + 1}/${frames}`);
      }
      tape.stdin.end();
      const [code] = await closed;
      if (code) throw new Error(`ffmpeg stopped with ${code}`);
      await browser.close();
    }
  }
  await Promise.all(Array.from({ length: HANDS }, hand));
}

function cut() {
  const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  for (const name of names) {
    const file = join(import.meta.dirname, '../../public', `${SCENES[name].file}-${number}`);
    mkdirSync(dirname(file), { recursive: true });
    // Extra care for dark areas, where the night would otherwise show bands.
    ffmpeg('-i', join(masters, `${name}.mp4`), '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', '26', '-x264-params', 'aq-mode=3:aq-strength=1.1:keyint=240', '-pix_fmt', 'yuv420p', ...COLOUR, '-movflags', '+faststart', `${file}.mp4`);
    ffmpeg('-i', `${file}.mp4`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', `${file}.webp`);
  }
}

await { shoot, cut }[job]();
