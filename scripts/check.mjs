// npm test — يثبّت البيانات والنصوص والروابط قبل كل نشر
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p.replace(/^\//, '').split(/[?#]/)[0]));
const bi = (o, where) => { if (!o || typeof o !== 'object' || !o.ar?.trim() || !o.en?.trim()) fail(`${where}: لازم نصّ بالعربي والإنجليزي (ar + en)`); };

// 1) المشاريع
let PJ;
try { PJ = JSON.parse(read('data/projects.json')); } catch (e) { fail('data/projects.json: JSON غالط — ' + e.message); }
const ids = new Set();
for (const [i, p] of (PJ?.projects || []).entries()) {
  const w = `projects[${i}] (${p.id || '?'})`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) fail(`${w}: id لازم يكون حروف صغيرة وأرقام و- برك`);
  if (ids.has(p.id)) fail(`${w}: id مكرّر`); ids.add(p.id);
  if (!PJ.types.includes(p.type)) fail(`${w}: type لازم يكون واحد من ${PJ.types.join(', ')}`);
  if (!PJ.statuses.includes(p.status)) fail(`${w}: status لازم يكون واحد من ${PJ.statuses.join(', ')}`);
  bi(p.title, w + '.title'); bi(p.tagline, w + '.tagline'); bi(p.description, w + '.description');
  if (p.cover && !exists(p.cover)) fail(`${w}: الصورة مش موجودة: ${p.cover}`);
  if (!p.cover && !p.secret) fail(`${w}: لازم cover (ولّا secret: true)`);
  if (p.url && !/^https:\/\//.test(p.url) && p.url !== '/') fail(`${w}: url لازم يبدا بـ https:// (ولّا فارغ)`);
  if (p.status === 'live' && !p.url) fail(`${w}: مشروع live لازمو url`);
  if (p.accent && !/^#[0-9a-fA-F]{6}$/.test(p.accent)) fail(`${w}: accent لازم لون كيف #FFDA35`);
  if (!Number.isInteger(p.year)) fail(`${w}: year لازم رقم`);
}

// 2) التحديثات
let UP;
try { UP = JSON.parse(read('data/updates.json')); } catch (e) { fail('data/updates.json: JSON غالط — ' + e.message); }
for (const [i, u] of (UP?.updates || []).entries()) {
  const w = `updates[${i}]`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(u.date || '') || isNaN(new Date(u.date))) fail(`${w}: date لازم YYYY-MM-DD`);
  bi(u.title, w + '.title'); bi(u.body, w + '.body');
  if (u.project && !ids.has(u.project)) fail(`${w}: project "${u.project}" مش موجود في projects.json`);
}

// 3) النصوص: نفس المفاتيح في اللغتين، وكل data-i18n موجود
const { STRINGS } = await import(pathToFileURL(path.join(ROOT, 'js/i18n.js')).href);
const ka = Object.keys(STRINGS.ar), ke = Object.keys(STRINGS.en);
for (const k of ka) if (!(k in STRINGS.en)) fail(`i18n: "${k}" ناقص بالإنجليزي`);
for (const k of ke) if (!(k in STRINGS.ar)) fail(`i18n: "${k}" ناقص بالعربي`);
const html = read('index.html'); const app = read('js/app.js');
for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) if (!(m[1] in STRINGS.ar)) fail(`index.html: data-i18n="${m[1]}" مش معرّف`);
for (const m of app.matchAll(/(?<![\w.$])t\('([a-z0-9.]+)'\)/g)) if (!(m[1] in STRINGS.ar)) fail(`app.js: t('${m[1]}') مش معرّف`);
for (const st of PJ?.statuses || []) if (!STRINGS.ar['status.' + st]) fail(`i18n: status.${st} ناقص`);
for (const ty of PJ?.types || []) if (!STRINGS.ar['type.' + ty]) fail(`i18n: type.${ty} ناقص`);

// 4) الروابط المحلّية والأنكورات
for (const f of ['index.html', '404.html']) {
  const h = read(f);
  for (const m of h.matchAll(/(?:src|href)="(\/[^"]*)"/g)) if (m[1] !== '/' && !exists(m[1])) fail(`${f}: ملف مش موجود ${m[1]}`);
}
const idsHtml = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!idsHtml.has(m[1])) fail(`index.html: #${m[1]} ما عندو حتى عنصر`);
for (const m of app.matchAll(/'(kosay-studio-[a-z0-9-]+|og-1200x630)'/g)) for (const ext of ['png', 'webp']) if (!exists(`assets/brand/${m[1]}.${ext}`)) fail(`brand kit: assets/brand/${m[1]}.${ext} ناقص`);

// 5) ما فماش أسرار
const SECRET = /(api[_-]?key|secret[_-]?key|password|token)\s*[:=]\s*['"][^'"]{8,}/i;
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk('.').filter((f) => /\.(js|mjs|json|html|css|md)$/.test(f))) if (SECRET.test(read(f))) fail(`${f}: يشبه لمفتاح سرّي — نحّيه`);

if (errors.length) { console.error(`✗ ${errors.length} مشكلة:\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✓ كل شي مريغل: ${PJ.projects.length} مشاريع، ${UP.updates.length} تحديثات، ${ka.length} نصّ بلغتين.`);
