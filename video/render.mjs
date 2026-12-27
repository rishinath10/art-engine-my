/**
 * Saves the film as a video file.
 *
 *   node render.mjs wide out.mp4        1920 x 1080
 *   node render.mjs tall out.mp4        1080 x 1920
 *   add --from 49.2 or --to 49.2 to film only from, or up to, that moment
 *   add --size 960 for a small, quick draft, --fps 15 for a rough one
 *
 * Needs the preview running (npx vite --config vite.config.js), Playwright, and ffmpeg.
 * Set PLAYWRIGHT to its path if it is not installed here.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DURATION } from './timing.js';

const { default: playwright } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const [shape, out, ...rest] = process.argv.slice(2);
const option = (name, fallback) => (rest.includes(name) ? Number(rest[rest.indexOf(name) + 1]) : fallback);
const long = option('--size', 1920);
const fps = option('--fps', 30);
const hands = option('--workers', 3);
const short = Math.round((long * 9) / 32) * 2;
const viewport = shape === 'tall' ? { width: short, height: long } : { width: long, height: short };
const first = Math.round(option('--from', 0) * fps);
const frames = Math.round(option('--to', DURATION) * fps) - first;

const work = mkdtempSync(join(tmpdir(), 'film-'));
const music = join(work, 'music.wav');
execFileSync('python3', [join(import.meta.dirname, 'music.py'), music]);

let done = 0;
const began = Date.now();
async function draw(hand) {
  const from = first + Math.floor((frames * hand) / hands);
  const to = first + Math.floor((frames * (hand + 1)) / hands);
  const file = join(work, `${hand}.mp4`);
  const browser = await playwright.chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => {
    console.error(e.message);
    process.exit(1);
  });
  await page.goto('http://localhost:4310/video/index.html');
  await page.waitForFunction('window.ready');
  const ffmpeg = spawn('ffmpeg', [
    '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
    // A trace of grain keeps the soft backgrounds from showing bands.
    '-vf', 'noise=alls=2:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    file,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  for (let i = from; i < to; i++) {
    await page.evaluate((t) => window.draw(t), i / fps);
    const image = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!ffmpeg.stdin.write(image)) await once(ffmpeg.stdin, 'drain');
    if (++done % 60 === 0) {
      const each = (Date.now() - began) / done;
      console.log(`${done}/${frames} frames, about ${Math.ceil(((frames - done) * each) / 60000)} min left`);
    }
  }
  ffmpeg.stdin.end();
  const [code] = await closed;
  if (code) throw new Error(`ffmpeg stopped with ${code}`);
  await browser.close();
  return file;
}

const pieces = await Promise.all(Array.from({ length: hands }, (_, i) => draw(i)));
const list = join(work, 'list.txt');
writeFileSync(list, pieces.map((f) => `file '${f}'`).join('\n'));
execFileSync('ffmpeg', [
  '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-ss', String(first / fps), '-i', music,
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out,
], { stdio: 'inherit' });
rmSync(work, { recursive: true });
console.log(`Saved ${out}`);
