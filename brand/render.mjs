// يصنع صور الهوية (البانرات + الأغلفة) من brand/src/brand.html ← assets/brand/
// الاستعمال: npm run dev (في نافذة) ثمّ: node brand/render.mjs [id]
// يحتاج puppeteer-core و Chrome. حدّد المسارات بـ PUPPETEER_FROM و CHROME إذا تبدّلو.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOME = process.env.USERPROFILE || process.env.HOME;
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/Users/SBS/Downloads/Tfadlika Video/recorder/package.json');
const puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME || `${HOME}/.cache/hyperframes/chrome/chrome-headless-shell/win64-158.0.8127.107/chrome-headless-shell-win64/chrome-headless-shell.exe`;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/brand');
const BASE = 'http://localhost:5200/brand/src/brand.html';
const only = process.argv[2];

const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--hide-scrollbars', '--font-render-hinting=none', '--allow-file-access-from-files'] });
const page = await browser.newPage();

// لقطة من موقع Durus Revision المنشور (الموقع الحقيقي)
const DURUS = process.env.DURUS_URL || 'https://durus-revision.vercel.app/';
const shot = path.join(ROOT, 'brand/src/durus-shot.png');
if (!only || only === 'cover-durus') {
  await page.setViewport({ width: 1280, height: 760, deviceScaleFactor: 1 });
  await page.goto(DURUS, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: shot });
  console.log('durus-shot.png');
}

// لقطات من الموقع نفسو (لصورة المشاركة)
if (!only || only === 'og') {
  for (const [name, w, h, sc] of [['site-desktop', 1440, 900, 1], ['site-mobile', 390, 844, 2]]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: sc });
    await page.goto('http://localhost:5200/?lang=ar&noloader', { waitUntil: 'networkidle0' });
    await page.evaluate(() => { localStorage.clear(); });
    await new Promise((res) => setTimeout(res, 2600));
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    await new Promise((res) => setTimeout(res, 900));
    await page.screenshot({ path: path.join(ROOT, 'brand/src/' + name + '.png') });
    console.log(name + '.png');
  }
}

await page.setViewport({ width: 1400, height: 900 });
await page.goto(BASE, { waitUntil: 'networkidle0' });
const list = await page.$$eval('.d', (ds) => ds.map((d) => ({ id: d.id, out: d.dataset.out, w: d.offsetWidth, h: d.offsetHeight })));
for (const d of list) {
  if (only && d.id !== only) continue;
  await page.setViewport({ width: d.w, height: d.h, deviceScaleFactor: 1 });
  await page.goto(`${BASE}?only=${d.id}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('body[data-ready="1"]');
  await new Promise((r) => setTimeout(r, 200));
  const file = path.join(OUT, d.out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: d.w, height: d.h } });
  // أغلفة المشاريع: نسخة webp كذلك (هي اللي يستعملها الموقع)
  if (file.includes(path.join('assets', 'projects'))) await page.screenshot({ path: file.replace(/\.png$/, '.webp'), type: 'webp', quality: 86, clip: { x: 0, y: 0, width: d.w, height: d.h } });
  console.log(path.relative(ROOT, file), `${d.w}x${d.h}`, Math.round(fs.statSync(file).size / 1024) + 'KB');
}
await browser.close();
