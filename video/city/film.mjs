/**
 * Films the city for the homepage.
 *
 *   node city/film.mjs shoot master.mp4   draws every frame (needs `npm run preview`)
 *   node city/film.mjs cut master.mp4 1   makes public/city/night-1*: two sizes and their first frames
 *
 * The site lets browsers keep these files for a year, so a changed film needs the next number.
 * Needs Playwright and ffmpeg. Set PLAYWRIGHT to its path if it is not installed here.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FPS = 60;
const HANDS = 3;
const SIZE = { width: 1440, height: 1200 };
const COLOUR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
const [job, master, number] = process.argv.slice(2);
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });

async function shoot() {
  const { default: playwright } = await import(process.env.PLAYWRIGHT ?? 'playwright');
  const work = mkdtempSync(join(tmpdir(), 'city-'));
  const began = Date.now();
  let done = 0;
  async function draw(hand) {
    const file = join(work, `${hand}.mp4`);
    const browser = await playwright.chromium.launch({
      executablePath: process.env.CHROMIUM,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    });
    const page = await browser.newPage({ viewport: SIZE });
    page.on('pageerror', (e) => {
      console.error(e.message);
      process.exit(1);
    });
    await page.goto('http://localhost:4310/video/city/index.html');
    await page.waitForFunction('window.ready', null, { timeout: 120_000 });
    const frames = (await page.evaluate('window.LOOP')) * FPS;
    const to = Math.floor((frames * (hand + 1)) / HANDS);
    const tape = spawn(
      'ffmpeg',
      ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '8', ...COLOUR, file],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const closed = once(tape, 'close');
    for (let i = Math.floor((frames * hand) / HANDS); i < to; i++) {
      const image = await page.evaluate((t) => window.frame(t), i / FPS);
      if (!tape.stdin.write(Buffer.from(image.split(',')[1], 'base64'))) await once(tape.stdin, 'drain');
      if (++done % 60 === 0) console.log(`${done}/${frames} frames, about ${Math.ceil(((frames - done) * (Date.now() - began)) / done / 60_000)} min left`);
    }
    tape.stdin.end();
    const [code] = await closed;
    if (code) throw new Error(`ffmpeg stopped with ${code}`);
    await browser.close();
    return file;
  }
  const pieces = await Promise.all(Array.from({ length: HANDS }, (_, i) => draw(i)));
  const list = join(work, 'list.txt');
  writeFileSync(list, pieces.map((f) => `file '${f}'`).join('\n'));
  ffmpeg('-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', master);
  rmSync(work, { recursive: true });
}

function cut() {
  // Starts five seconds in, where the camera rests before it turns back: some
  // phones pause for a blink when a film repeats, and there it cannot be seen.
  const turned = '[0]split[a][b];[a]trim=start=5,setpts=PTS-STARTPTS[a];[b]trim=end=5,setpts=PTS-STARTPTS[b];[a][b]concat';
  const folder = join(import.meta.dirname, '../../public/city');
  mkdirSync(folder, { recursive: true });
  for (const [name, width, crf] of [['', 1440, 25], ['-small', 960, 25]]) {
    const file = join(folder, `night-${number}${name}`);
    // Extra care for dark areas, where the night would otherwise show bands.
    ffmpeg('-i', master, '-an', '-filter_complex', `${turned},scale=${width}:-2:flags=lanczos`, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', String(crf), '-x264-params', 'aq-mode=3:aq-strength=1.1:keyint=240', '-pix_fmt', 'yuv420p', ...COLOUR, '-movflags', '+faststart', `${file}.mp4`);
    ffmpeg('-i', `${file}.mp4`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', `${file}.webp`);
  }
}

await { shoot, cut }[job]();
