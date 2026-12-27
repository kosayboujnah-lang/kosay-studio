// npm test — يثبّت البيانات والنصوص والروابط قبل كل نشر
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const walk0 = () => walk('.');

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
  if (p.genre) bi(p.genre, w + '.genre');
  if (p.play) bi(p.play, w + '.play');
  for (const k of ['howto', 'features']) if (p[k]) {
    if (!Array.isArray(p[k].ar) || !Array.isArray(p[k].en) || !p[k].ar.length) fail(`${w}.${k}: لازم قائمة بالعربي والإنجليزي`);
    else if (p[k].ar.length !== p[k].en.length) fail(`${w}.${k}: عدد العناصر موش نفسو في اللغتين`);
  }
  for (const f of p.download?.files || []) {
    if (!['windows', 'android'].includes(f.os)) fail(`${w}.download: os لازم windows ولّا android`);
    if (!/^https:\/\//.test(f.url || '')) fail(`${w}.download: url لازم https`);
    bi(f.info, w + '.download.info'); bi(f.after, w + '.download.after');
  }
  for (const sh of p.shots || []) if (!exists(sh)) fail(`${w}: صورة معاينة مش موجودة: ${sh}`);
  if (p.released && (!/^\d{4}-\d{2}-\d{2}$/.test(p.released) || isNaN(new Date(p.released)))) fail(`${w}: released لازم YYYY-MM-DD`);
  if (p.released && p.status !== 'live') fail(`${w}: released برك للمشاريع live`);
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

// 2ب) المسيرة
let JR;
try { JR = JSON.parse(read('data/journey.json')); } catch (e) { fail('data/journey.json: JSON غالط — ' + e.message); }
for (const [i, x] of (JR?.levels || []).entries()) {
  const w = `journey[${i}]`;
  if (!['done', 'now', 'locked'].includes(x.state)) fail(`${w}: state لازم done ولّا now ولّا locked`);
  bi(x.title, w + '.title'); bi(x.body, w + '.body');
  if (x.project && !ids.has(x.project)) fail(`${w}: project "${x.project}" مش موجود`);
  if (x.date && isNaN(new Date(x.date))) fail(`${w}: date غالط`);
}

// 3) النصوص: نفس المفاتيح في اللغتين، وكل data-i18n موجود
const { STRINGS } = await import(pathToFileURL(path.join(ROOT, 'js/i18n.js')).href);
const ka = Object.keys(STRINGS.ar), ke = Object.keys(STRINGS.en);
for (const k of ka) if (!(k in STRINGS.en)) fail(`i18n: "${k}" ناقص بالإنجليزي`);
for (const k of ke) if (!(k in STRINGS.ar)) fail(`i18n: "${k}" ناقص بالعربي`);
const html = read('index.html'); const app = read('js/app.js');
for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) if (!(m[1] in STRINGS.ar)) fail(`index.html: data-i18n="${m[1]}" مش معرّف`);
for (const m of app.matchAll(/(?<![\w.$])t\('([a-z0-9.]+)'\)/g)) if (!(m[1] in STRINGS.ar)) fail(`app.js: t('${m[1]}') مش معرّف`);
for (const m of (app.match(/const ACH = \[(.*)\];/)?.[1] || '').matchAll(/\['([a-z]+)', '[^']+'\]/g)) for (const k of ['ach.' + m[1], 'ach.' + m[1] + '.d']) if (!(k in STRINGS.ar)) fail(`app.js: الإنجاز ${m[1]} ناقصو النصّ ${k}`);
for (const st of ['done', 'now', 'locked']) if (!STRINGS.ar['dev.state.' + st]) fail(`i18n: dev.state.${st} ناقص`);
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

// 4ب) روابط فارغة واسم الاستوديو
for (const f of walk0().filter((f) => /\.(js|html|json|css)$/.test(f) && !f.startsWith('brand'))) {
  const src = read(f);
  if (/href="#"|href=""|javascript:void/.test(src)) fail(`${f}: رابط فارغ`);
  if (/Qusay|Kousay|Kosai\b/i.test(src)) fail(`${f}: اسم الاستوديو مكتوب غالط (لازم Kosay Studio)`);
}
for (const m of html.matchAll(/href="(https?:[^"]+)"/g)) if (!/^https:\/\//.test(m[1])) fail(`index.html: رابط موش https: ${m[1]}`);
const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
try { if (ld) JSON.parse(ld[1]); else fail('index.html: ناقص JSON-LD'); } catch { fail('index.html: JSON-LD غالط'); }

// 4ج) كتابة ملفات JS سليمة
for (const f of walk0().filter((f) => /\.m?js$/.test(f))) { try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' }); } catch (e) { fail(`${f}: خطأ في الكتابة\n${e.stderr}`); } }

// 4د) الأيقونة الرسمية في كل الصفحات
for (const f of ['index.html', '404.html']) {
  const h = read(f);
  for (const need of ['href="/favicon.ico"', 'sizes="16x16"', 'sizes="32x32"', 'sizes="48x48"', 'rel="apple-touch-icon" sizes="180x180"']) if (!h.includes(need)) fail(`${f}: ناقص الأيقونة ${need}`);
}
for (const p of ['favicon.ico', 'apple-touch-icon.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png']) if (!exists(p)) fail(`الأيقونة ناقصة: ${p}`);
for (const ic of JSON.parse(read('site.webmanifest')).icons || []) if (!exists(ic.src)) fail(`site.webmanifest: ${ic.src} ناقص`);

// 5) ما فماش أسرار
const SECRET = /(api[_-]?key|secret[_-]?key|password|token)\s*[:=]\s*['"][^'"]{8,}/i;
for (const f of walk('.').filter((f) => /\.(js|mjs|json|html|css|md)$/.test(f))) if (SECRET.test(read(f))) fail(`${f}: يشبه لمفتاح سرّي — نحّيه`);

if (errors.length) { console.error(`✗ ${errors.length} مشكلة:\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✓ كل شي مريغل: ${PJ.projects.length} مشاريع، ${UP.updates.length} تحديثات، ${ka.length} نصّ بلغتين.`);
