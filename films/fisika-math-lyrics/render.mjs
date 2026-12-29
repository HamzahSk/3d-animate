// Capture frame deterministik: seek(t) per frame di headless Chromium,
// lalu mux ffmpeg jadi video SILENT 1080x1080. Audio referensi dimux
// lokal setelah artifact diunduh — file audio tidak dicommit ke repo
// karena lisensinya. FPS dari env RENDER_FPS (default 12 test; 30 final
// hanya setelah disetujui). Mode --stills untuk QC cepat.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd();
const FPS = Number(process.env.RENDER_FPS || 12);
const DURATION = 30.7;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json',
  '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
    if (!path.startsWith(ROOT)) throw new Error('forbidden');
    const data = await readFile(path === ROOT ? join(ROOT, 'index.html') : path);
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--disable-dev-shm-usage', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
await page.goto(url);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });

await mkdir('out/frames', { recursive: true });
const stillsArg = process.argv.indexOf('--stills');
if (stillsArg >= 0) {
  const times = (process.argv[stillsArg + 1] || '1,3,5.5,7,9.5,11,13.5,16.5,20,24,27.5,29.5').split(',').map(Number);
  for (const t of times) {
    await page.evaluate(tt => window.__dolly.seek(tt), t);
    await page.screenshot({ path: `out/still-${t.toFixed(2)}.png` });
    console.log('still', t);
  }
} else {
  const frames = Math.round(FPS * DURATION);
  for (let f = 0; f < frames; f++) {
    await page.evaluate(tt => window.__dolly.seek(tt), f / FPS);
    await page.screenshot({ path: `out/frames/f${String(f).padStart(4, '0')}.jpg`,
      type: 'jpeg', quality: 92 });
    if (f % 60 === 0) console.log(`frame ${f}/${frames}`);
  }
  const out = `out/fisika-math-silent-${FPS}fps.mp4`;
  execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', 'out/frames/f%04d.jpg',
    '-t', String(DURATION), '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20',
    '-maxrate', '4000k', '-bufsize', '8000k', '-pix_fmt', 'yuv420p',
    '-r', String(FPS), '-movflags', '+faststart', out], { stdio: 'inherit' });
  // contact sheet QC 1 fps (31 frame, tile 6x6)
  execFileSync('ffmpeg', ['-y', '-i', out,
    '-vf', 'fps=1,scale=270:270,tile=6x6:margin=4:padding=4',
    '-frames:v', '1', 'out/contact.jpg'], { stdio: 'inherit' });
  if (!existsSync(out)) throw new Error('mp4 tidak terbentuk');
  await rm('out/frames', { recursive: true, force: true });
  console.log('done', out);
}
await browser.close();
server.close();
