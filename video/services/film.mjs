/**
 * Films the six scenes for the cards on the Services page.
 *
 *   node services/film.mjs shoot masters         draws every frame (needs `npm run preview`)
 *   node services/film.mjs cut masters 1         makes public/services/*-1: the films and their first frames
 *
 * Add names at the end to do only some of them. The site lets browsers keep
 * these files for a year, so changed films need the next number.
 * Needs Playwright and ffmpeg. Set PLAYWRIGHT to its path if it is not installed here.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { once } from 'node:events';
import { join } from 'node:path';

const FPS = 60;
const HANDS = 3;
const SIZE = { width: 1200, height: 750 };
/** Each film begins here, at its best moment: that frame is the picture people see first. */
const BEGIN = 5.2;
const COLOUR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
const SLUGS = {
  transformation: 'digital-transformation',
  agents: 'agentic-ai-solutions',
  creative: 'creative-digital-experiences',
  strategy: 'strategy-consulting',
  technology: 'technology-solutions',
  digitalization: 'business-digitalization',
};
const [job, masters, ...rest] = process.argv.slice(2);
const number = job === 'cut' ? rest.shift() : null;
const names = rest.length ? rest : Object.keys(SLUGS);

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
      const page = await browser.newPage({ viewport: SIZE });
      page.on('pageerror', (e) => {
        console.error(name, e.message);
        process.exit(1);
      });
      await page.goto(`http://localhost:4310/video/services/index.html?${name}`);
      await page.waitForFunction('window.ready', null, { timeout: 120_000 });
      const frames = (await page.evaluate('window.LOOP')) * FPS;
      const tape = spawn(
        'ffmpeg',
        ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '8', ...COLOUR, join(masters, `${name}.mp4`)],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      );
      const closed = once(tape, 'close');
      for (let i = 0; i < frames; i++) {
        const image = await page.evaluate((t) => window.frame(t), i / FPS + BEGIN);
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
  const folder = join(import.meta.dirname, '../../public/services');
  mkdirSync(folder, { recursive: true });
  const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  for (const name of names) {
    const file = join(folder, `${SLUGS[name]}-${number}`);
    // Extra care for dark areas, where the night would otherwise show bands.
    ffmpeg('-i', join(masters, `${name}.mp4`), '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', '26', '-x264-params', 'aq-mode=3:aq-strength=1.1:keyint=240', '-pix_fmt', 'yuv420p', ...COLOUR, '-movflags', '+faststart', `${file}.mp4`);
    ffmpeg('-i', `${file}.mp4`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', `${file}.webp`);
  }
}

await { shoot, cut }[job]();
