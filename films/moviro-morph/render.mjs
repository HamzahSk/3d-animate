import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd();
const FPS = Number(process.env.RENDER_FPS || 12);
const DURATION = 30;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
};

const server = createServer(async (req, res) => {
  try {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const filePath = normalize(join(ROOT, cleanUrl === '/' ? 'index.html' : cleanUrl));
    if (!filePath.startsWith(ROOT)) throw new Error('forbidden');
    const data = await readFile(filePath);
    res.writeHead(200, { 'content-type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await chromium.launch({
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
    '--no-sandbox',
  ],
});

const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', err => {
  console.error('PAGE ERROR:', err.message);
  process.exitCode = 1;
});

await page.goto(url);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });

await mkdir('out/frames', { recursive: true });
const stillsArg = process.argv.indexOf('--stills');

if (stillsArg >= 0) {
  const raw = process.argv[stillsArg + 1] || '0.5,2.2,3.8,5.8,8.5,11.0,13.8,16.5,19.4,22.2,25.5,28.2,29.6';
  const times = raw.split(',').map(Number);
  for (const t of times) {
    await page.evaluate(tt => window.__morphAnim.seek(tt), t);
    await page.screenshot({ path: `out/still-${t.toFixed(2)}.png` });
    console.log('still', t.toFixed(2));
  }
} else {
  const frames = FPS * DURATION;
  for (let f = 0; f < frames; f++) {
    await page.evaluate(tt => window.__morphAnim.seek(tt), f / FPS);
    await page.screenshot({
      path: `out/frames/f${String(f).padStart(4, '0')}.jpg`,
      type: 'jpeg',
      quality: 92,
    });
    if (f % 60 === 0) console.log(`frame ${f}/${frames}`);
  }

  const out = `out/moviro-morph-silent-${FPS}fps.mp4`;
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate', String(FPS),
      '-i', 'out/frames/f%04d.jpg',
      '-t', String(DURATION),
      '-an',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '20',
      '-maxrate', '6000k',
      '-bufsize', '12000k',
      '-pix_fmt', 'yuv420p',
      '-r', String(FPS),
      '-movflags', '+faststart',
      out,
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', out,
      '-vf', 'fps=1,scale=216:384,tile=6x5:margin=4:padding=4',
      '-frames:v', '1',
      'out/contact.jpg',
    ],
    { stdio: 'inherit' }
  );

  if (!existsSync(out)) throw new Error('MP4 output was not created');
  await rm('out/frames', { recursive: true, force: true });
  console.log('done', out);
}

await browser.close();
server.close();
