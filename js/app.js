// Kosay Studio — الموقع يتبنى من data/projects.json و data/updates.json و data/journey.json
// بلا مكتبات. المؤثرات الثقيلة (مؤشّر الماوس، المغناطيس، الأصوات) تتحمّل وقت اللزوم برك.
import { STRINGS } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* وضع خاص */ } },
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

let lang = new URLSearchParams(location.search).get('lang') || store.get('ks:lang') || 'ar';
if (!STRINGS[lang]) lang = 'ar';
const t = (k) => STRINGS[lang][k] ?? STRINGS.ar[k] ?? k;
const L = (o) => (o && (o[lang] || o.ar || o.en)) || '';
const LA = (o) => (o && (o[lang] || o.ar || o.en)) || [];
let DATA = { projects: [], updates: [], journey: [] };
const byId = (id) => DATA.projects.find((x) => x.id === id);

// ---------- الشعار والعلم ----------
const MARK = '<svg class="ks-mark" viewBox="0 0 120 120" aria-hidden="true"><rect class="ks-badge" x="10" y="10" width="100" height="100" rx="28"/><path class="ks-k k1" d="M44 34 L44 86"/><path class="ks-k k2" d="M78 34 L50 60"/><path class="ks-k k3" d="M58 54 L80 86"/><path class="ks-spark" d="M98 4 L102 16 L114 20 L102 24 L98 36 L94 24 L82 20 L94 16 Z"/><circle class="ks-dot" cx="88" cy="88" r="5"/></svg>';
const FLAG = '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#E70013"/><circle cx="15" cy="10" r="5" fill="#fff"/><circle cx="15" cy="10" r="3.75" fill="#E70013"/><circle cx="15.95" cy="10" r="3" fill="#fff"/><polygon fill="#E70013" points="13.9,10 15.35,9.53 15.35,8 16.25,9.24 17.7,8.77 16.8,10 17.7,11.23 16.25,10.76 15.35,12 15.35,10.47"/></svg>';
const STAR = '<svg viewBox="0 0 32 32"><path d="M16 0 L20 12 L32 16 L20 20 L16 32 L12 20 L0 16 L12 12 Z"/></svg>';
const KHATEM = '<svg viewBox="0 0 40 40"><rect x="10" y="10" width="20" height="20"/><rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)"/></svg>';
$$('[data-logo-mark]').forEach((e) => { e.innerHTML = MARK; });
const fillFlags = () => $$('[data-flag]').forEach((e) => { e.classList.add('flag'); e.innerHTML = FLAG; });
fillFlags();

function heroLogo() {
  const word = 'KOSAY'.split('').map((ch, i) => `<span style="animation-delay:${0.7 + i * 0.07}s">${ch}</span>`).join('');
  $('#heroLogo').innerHTML = `<div class="ks-logo ${reduced ? '' : 'wait'}"><div class="mk" data-egg="logo">${MARK}</div><div class="ks-word">${word}</div><div class="ks-sub">STUDIO</div></div>`;
}

// ---------- الكتابة المتحرّكة: كل كلمة في span ----------
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = p;
          w.appendChild(wi); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
}

// ---------- الزخارف الطايرة (مع عمق للـ parallax) ----------
function floaters() {
  const box = $('#floaters'); if (!box || reduced) return;
  const sq = [[7, 18, 120, '', -14, 26], [87, 12, 66, 'y', 12, 40], [82, 64, 92, 'b', 18, 22], [11, 72, 56, 'r', 24, 34], [64, 26, 34, 'y', -8, 50]];
  const sp = [[78, 40, 26, 'spk', 30], [20, 46, 18, 'spk', 44], [92, 78, 16, 'spk', 18], [38, 13, 14, 'spk', 60], [30, 82, 30, 'star', 28], [70, 86, 22, 'star', 46], [52, 8, 24, 'star', 20]];
  box.innerHTML = sq.map(([x, y, s, c, r, d], i) => `<div class="${c}" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;--d:${d}px"><i style="transform:rotate(${r}deg);--rot2:${r + 12}deg;animation-delay:${i * -1.7}s"></i></div>`).join('')
    + sp.map(([x, y, s, c, d], i) => `<div class="${c}" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;--d:${d}px">${c === 'spk' ? STAR : KHATEM}</div>`.replace('<svg', `<svg style="animation-delay:${i * 0.8}s"`)).join('');
}

// ---------- اللغة ----------
function applyStrings() {
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('meta.title');
  $('meta[name="description"]').setAttribute('content', t('meta.desc'));
  $$('[data-i18n]').forEach((e) => { e.innerHTML = t(e.dataset.i18n); });
  splitWords($('#heroTitle'));
  $$('.split').forEach(splitWords);
  syncSound();
}
function setLang(l) {
  lang = l; store.set('ks:lang', l);
  const u = new URL(location.href); u.searchParams.set('lang', l);
  if (!gpage.open) u.searchParams.delete('p');
  history.replaceState(null, '', u);
  applyStrings(); renderData();
  if (gpage.open && current) renderPage(current);
  unlock('polyglot');
}

// ---------- البطاقات ----------
const visible = (p) => !p.hidden;
const SECTIONS = {
  games: (p) => p.type === 'game' && p.status !== 'soon',
  apps: (p) => p.type === 'app' && p.status !== 'soon',
  projects: (p) => p.type === 'web' && p.status !== 'soon',
  soon: (p) => p.status === 'soon' || p.status === 'dev',
};
function playBtn(p, size = 'sm') {
  if (!p.url) return `<span class="btn ghost ${size}" aria-disabled="true">${p.secret ? '🔒 ' + t('card.secret') : '⏳ ' + t('card.soon')}</span>`;
  const ext = /^https?:/.test(p.url);
  const label = p.type === 'game' ? `<i aria-hidden="true">▶</i> ${t('card.play')}` : `<i aria-hidden="true">↗</i> ${t('card.open')}`;
  const href = ext ? `${p.url}${p.url.includes('?') ? '&' : '/?'}ref=kosay-studio` : p.url;
  return `<a class="btn primary ${size}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-play="${esc(p.id)}">${label}</a>`;
}
// optional direct download (e.g. a Windows installer): p.download = { url, label: {ar, en} }
// p.download.files = [{ os, url, info, after }] opens a chooser and downloads the file directly
const dlBtn = (p, size = 'sm') => (p.download?.files?.length ? `<button class="btn ghost ${size}" type="button" data-choose="${esc(p.id)}" aria-haspopup="dialog"><i aria-hidden="true">⬇</i> ${esc(L(p.download.label))}</button>` : p.download?.url ? `<a class="btn ghost ${size}" href="${esc(p.download.url)}" rel="noopener" data-dl="${esc(p.id)}"><i aria-hidden="true">⬇</i> ${esc(L(p.download.label))}</a>` : '');
const moreBtn = (p, size = 'sm') => (p.secret ? '' : `<button class="btn ghost ${size}" type="button" data-open="${esc(p.id)}">${t('card.more')}</button>`);
const shotsHtml = (p) => (p.shots || []).map((s, i) => `<img src="${esc(s)}" alt="" loading="lazy" decoding="async"${i === 0 ? ' class="on"' : ''}>`).join('');
const byChip = () => `<span class="chip by"><span class="flag">${FLAG}</span>${t('card.by')} Kosay Studio</span>`;
function card(p) {
  const img = p.cover ? `<img src="${esc(p.cover)}" alt="${esc(L(p.title))}" loading="lazy" decoding="async" width="1280" height="720">` : '<span class="q" aria-hidden="true">?</span>';
  const peek = p.shots?.length ? `<div class="peek" aria-hidden="true"><div class="scr">${shotsHtml(p)}</div></div>` : '';
  const how = p.play ? `<div class="how"><div><b>${t('card.how')}</b><span>${esc(L(p.play))}</span></div></div>` : '';
  const building = p.status === 'dev' ? `<span class="building-l">${t('soon.building')}</span><div class="building" aria-hidden="true"><i></i></div>` : '';
  return `<article class="card reveal ${p.secret ? 'secret' : ''} ${peek ? 'has-peek' : ''}" style="--ac:${esc(p.accent || '#FFDA35')}" data-id="${esc(p.id)}"${p.secret ? '' : ` data-cursor="${esc(p.type === 'game' && p.url ? t('card.play') : t('card.more'))}"`}>
    <div class="glare" aria-hidden="true"></div>
    <div class="img">${img}${peek}<div class="badges"><span class="badge ${esc(p.status)}">${t('status.' + p.status)}</span>${p.genre ? `<span class="badge">${esc(L(p.genre))}</span>` : `<span class="badge">${t('type.' + p.type)}</span>`}</div></div>
    <div class="bd"><h3>${esc(L(p.title))}</h3><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
      ${building}${how}
      <div class="meta">${p.secret ? '' : byChip()}${p.tags?.length ? p.tags.map((x) => `<span class="chip">${esc(x)}</span>`).join('') : ''}</div>
      <div class="act">${playBtn(p)}${dlBtn(p)}${moreBtn(p)}</div></div>
  </article>`;
}
function renderLists() {
  $$('[data-list]').forEach((box) => {
    const items = DATA.projects.filter(visible).filter(SECTIONS[box.dataset.list]);
    box.innerHTML = items.length ? items.map(card).join('')
      : `<div class="empty reveal"><span class="e">🚧</span><span>${t(box.dataset.empty || 'empty.generic')}</span></div>`;
  });
}
function renderFeatured() {
  const p = DATA.projects.find((x) => x.featured && x.status === 'live');
  const box = $('#featured'); if (!p) { box.innerHTML = ''; return; }
  const shots = p.shots || [];
  const ph = (list, cls) => `<div class="phone ${cls}"><div class="scr">${list.map((s, i) => `<img src="${esc(s)}" alt="" decoding="async"${i === 0 ? ' class="on"' : ''}>`).join('')}</div></div>`;
  box.innerHTML = `<article class="feat reveal" style="--ac:${esc(p.accent)}">
    <div class="feat-stage" aria-label="${esc(t('featured.preview'))}" role="img">
      <img class="cover" src="${esc(p.cover)}" alt="" width="1280" height="720" decoding="async">
      ${shots.length > 1 ? ph([...shots.slice(2), ...shots.slice(0, 2)], 'p2') : ''}${shots.length ? ph(shots, 'p1') : ''}
      <span class="tag">${t('featured.preview')}</span>
    </div>
    <div class="feat-txt"><p class="kicker">★ ${t('featured.kicker')}</p><h3>${esc(L(p.title))}</h3><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
      <div class="meta">${byChip()}${p.genre ? `<span class="chip">🎮 ${esc(L(p.genre))}</span>` : ''}</div>
      <div class="row">${playBtn(p, 'lg')}${dlBtn(p, 'lg')}${moreBtn(p, 'lg')}</div></div>
  </article>`;
}
function renderReleases() {
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const list = DATA.projects.filter((p) => visible(p) && p.released && p.status === 'live').sort((a, b) => (a.released < b.released ? 1 : -1));
  $('#releasesList').innerHTML = list.map((p) => `<button class="rel reveal" type="button" data-open="${esc(p.id)}"><img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async" width="1280" height="720"><span><b>${esc(L(p.title))}</b><small>${t('type.' + p.type)} · <time datetime="${esc(p.released)}">${esc(fmt(p.released))}</time></small></span><span class="go" aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span></button>`).join('')
    || `<div class="empty"><span>${t('empty.generic')}</span></div>`;
}
function renderStats() {
  const ps = DATA.projects.filter(visible);
  const n = { games: ps.filter((p) => p.type === 'game' && p.status === 'live').length, projects: ps.filter((p) => !p.secret).length, soon: ps.filter((p) => SECTIONS.soon(p)).length };
  $('#stats').innerHTML = ['games', 'projects', 'soon'].map((k) => `<div><dt data-count="${n[k]}">${reduced || introDone ? n[k] : 0}</dt><dd>${t('stats.' + k)}</dd></div>`).join('');
  if (!reduced && !introDone) countUp();
}
function countUp() {
  if (!introStarted) return;
  $$('#stats dt').forEach((dt) => { const end = +dt.dataset.count, t0 = performance.now() + 700; const step = (now) => { const k = Math.max(0, Math.min(1, (now - t0) / 1100)); dt.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
}
function renderTimeline() {
  const ups = [...DATA.updates].sort((a, b) => (a.date < b.date ? 1 : -1));
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#timeline').innerHTML = ups.map((u) => {
    const p = u.project && DATA.projects.find((x) => x.id === u.project && !x.secret);
    return `<li class="reveal"><time datetime="${esc(u.date)}">${esc(fmt(u.date))}</time><h3>${esc(L(u.title))}</h3><p>${esc(L(u.body))}</p>${p ? `<button class="lnk" type="button" data-open="${esc(p.id)}">${esc(L(p.title))} ${lang === 'ar' ? '←' : '→'}</button>` : ''}</li>`;
  }).join('');
}
const KIT = [
  ['brand.main', 'kosay-studio-banner-1920x1080', '1920×1080'],
  ['brand.og', 'og-1200x630', '1200×630'],
];
function renderKit() {
  $('#brandkit').innerHTML = KIT.map(([k, f, s]) => `<div class="bk reveal"><div class="th"><img src="/assets/brand/${f}.webp" alt="${esc(t(k))}" loading="lazy" decoding="async" width="1920" height="1080"></div><div class="mt"><div><b>${t(k)}</b><small>${s} · PNG</small><p>${t(k + '.d')}</p></div><a href="/assets/brand/${f}.png" download>⬇ ${t('brand.dl')}</a></div></div>`).join('');
}
function renderFootGames() {
  $('#footGames').innerHTML = DATA.projects.filter((p) => visible(p) && p.type === 'game' && !p.secret)
    .map((p) => `<a href="?p=${esc(p.id)}" data-open="${esc(p.id)}">${esc(L(p.title))}</a>`).join('');
}

// ---------- المطوّر ----------
const ALL = ['tfadlika', 'kosay-studio', 'durus-revision'];
const SKILLS = [
  { i: '🧱', n: { ar: 'HTML5', en: 'HTML5' }, used: ALL },
  { i: '🎨', n: { ar: 'CSS والحركة', en: 'CSS & animation' }, used: ALL },
  { i: '⚙️', n: { ar: 'JavaScript', en: 'JavaScript' }, used: ALL },
  { i: '✏️', n: { ar: 'رسم وتحريك SVG', en: 'SVG & motion' }, used: ['tfadlika', 'kosay-studio'] },
  { i: '🔊', n: { ar: 'Web Audio API', en: 'Web Audio API' }, used: ['tfadlika', 'kosay-studio'] },
  { i: '📶', n: { ar: 'PWA وبلا إنترنت', en: 'PWA & offline' }, used: ['tfadlika', 'durus-revision'] },
  { i: '🎮', n: { ar: 'تصميم الألعاب', en: 'Game design' }, used: ['tfadlika'] },
  { i: '🟩', n: { ar: 'Node.js', en: 'Node.js' }, used: ['tfadlika', 'kosay-studio'] },
  { i: '🌿', n: { ar: 'Git و GitHub', en: 'Git & GitHub' }, used: ['tfadlika', 'kosay-studio'] },
  { i: '▲', n: { ar: 'النشر على Vercel', en: 'Deploying on Vercel' }, used: ['tfadlika', 'kosay-studio'] },
  { i: '🎬', n: { ar: 'فيديو وتعليق صوتي', en: 'Video & voice-over' }, used: ['@video'] },
];
function renderDev() {
  const lv = DATA.journey; const done = lv.filter((x) => x.state === 'done').length;
  $('#devCard').innerHTML = `<div class="dc-top"><div class="dc-av">${MARK}</div><div><div class="dc-name">Kosay</div><div class="dc-role">${t('dev.role')}</div>
      <span class="dc-lvl">⭐ ${t('dev.cleared')}: ${done}/${lv.length}</span></div></div>
    <dl class="dc-stats">
      <div><dt>${t('dev.card.class')}</dt><dd>🎮 ${t('dev.card.class.v')}</dd></div>
      <div><dt>${t('dev.card.origin')}</dt><dd><span class="flag">${FLAG}</span>${t('dev.card.origin.v')}</dd></div>
      <div><dt>${t('dev.card.studio')}</dt><dd><span class="brand-mark" style="width:22px;height:22px">${MARK}</span>Kosay Studio</dd></div>
      <div><dt>${t('dev.card.quest')}</dt><dd>🗺️ ${t('dev.card.quest.v')}</dd></div>
    </dl>`;
  $('#skills').innerHTML = SKILLS.map((s, i) => `<button class="skill" type="button" role="listitem" data-skill="${i}"><span aria-hidden="true">${s.i}</span>${esc(L(s.n))}</button>`).join('');
  $('#skillOut').innerHTML = '';
  $('#journey').innerHTML = lv.map((x, i) => {
    const p = x.project && byId(x.project);
    const fmt = x.date ? new Date(x.date + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'en-GB', { month: 'long', year: 'numeric' }) : '';
    return `<li class="${esc(x.state)} reveal"><span class="node" aria-hidden="true">${x.state === 'done' ? '✓' : esc(x.icon)}</span>
      <span class="lv">${t('dev.level')} ${i + 1}</span><b>${esc(L(x.title))}</b><p>${esc(L(x.body))}</p>
      ${fmt ? `<time datetime="${esc(x.date)}">${esc(fmt)}</time>` : ''}<span class="st">${t('dev.state.' + x.state)}</span>
      ${p && !p.secret ? `<br><button class="lk" type="button" data-open="${esc(p.id)}">${t('card.more')} ${lang === 'ar' ? '←' : '→'}</button>` : ''}</li>`;
  }).join('');
  const nowIdx = lv.findIndex((x) => x.state !== 'done');
  $('#journey').dataset.jp = lv.length > 1 ? String((nowIdx < 0 ? lv.length - 1 : nowIdx) / (lv.length - 1)) : '0';
}
function showSkill(i) {
  const s = SKILLS[i]; if (!s) return;
  $$('.skill').forEach((b) => b.classList.toggle('on', b.dataset.skill === String(i)));
  const names = s.used.map((id) => (id === '@video' ? esc(t('dev.video')) : (byId(id) ? `<button type="button" data-open="${esc(id)}">${esc(L(byId(id).title))}</button>` : ''))).filter(Boolean);
  $('#skillOut').innerHTML = `<b>${esc(L(s.n))}</b> · ${t('dev.used')}: ${names.join('، ')}`;
}
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('.skill'); if (b && finePointer) showSkill(+b.dataset.skill); });
document.addEventListener('focusin', (e) => { const b = e.target.closest?.('.skill'); if (b) showSkill(+b.dataset.skill); });

function renderData() {
  renderStats(); renderFeatured(); renderLists(); renderReleases(); renderTimeline(); renderKit(); renderFootGames(); renderDev();
  fillFlags(); observeAll(); fx?.refresh?.();
}

// =========================================================
// صفحة اللعبة (تجربة كاملة) + انتقال بستارة الخاتم
// =========================================================
const gpage = $('#gpage');
const OS = {
  windows: ['Windows', '<path d="M3 5.6 10.6 4.5v7H3zM11.6 4.4 21 3v8.5h-9.4zM3 12.5h7.6v7L3 18.4zM11.6 12.5H21V21l-9.4-1.4z"/>'],
  android: ['Android', '<path d="M6 9h12v8.2c0 .7-.6 1.3-1.3 1.3H16v2.7a1.2 1.2 0 0 1-2.4 0v-2.7h-3.2v2.7a1.2 1.2 0 0 1-2.4 0v-2.7h-.7c-.7 0-1.3-.6-1.3-1.3zM3.7 9a1.2 1.2 0 0 1 1.2 1.2v5a1.2 1.2 0 0 1-2.4 0v-5A1.2 1.2 0 0 1 3.7 9zm16.6 0a1.2 1.2 0 0 1 1.2 1.2v5a1.2 1.2 0 0 1-2.4 0v-5A1.2 1.2 0 0 1 20.3 9zM6 8a6 6 0 0 1 3-5.1L8 1.3l.8-.5 1 1.7a6.3 6.3 0 0 1 4.4 0l1-1.7.8.5-1 1.6A6 6 0 0 1 18 8zM9.4 5.1a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm5.2 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z"/>'],
};
const dlg = $('#dlg');
function openDownload(id) {
  const p = byId(id); if (!p?.download?.files) return;
  const mine = /Android/i.test(navigator.userAgent) ? 'android' : /Windows/i.test(navigator.userAgent) ? 'windows' : '';
  $('#dlgBody').innerHTML = `<h2 id="dlgTitle">${t('dl.title')}</h2>
    <div class="dl-list">${p.download.files.map((f, i) => `<a class="dl-os${f.os === mine ? ' mine' : ''}" href="${esc(f.url)}" download data-file="${i}"${f.os === mine ? ' autofocus' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${OS[f.os][1]}</svg><span><b>${OS[f.os][0]}</b><small>${esc(L(f.info))}</small></span>${f.os === mine ? `<em>${t('dl.mine')}</em>` : ''}</a>`).join('')}</div>
    <p class="dl-after" role="status"></p>`;
  $$('[data-file]', dlg).forEach((a) => a.addEventListener('click', () => { $('.dl-after', dlg).innerHTML = `<b>${t('dl.started')}</b> ${esc(L(p.download.files[+a.dataset.file].after))}`; }));
  dlg.showModal();
}
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
let current = null;
function renderPage(id) {
  const p = byId(id); if (!p) return;
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const others = DATA.projects.filter((x) => visible(x) && !x.secret && x.id !== id);
  const how = LA(p.howto), feats = LA(p.features);
  $('#gBody').innerHTML = `
    <section class="g-hero" style="--ac:${esc(p.accent)}">${p.cover ? `<div class="bgimg" style="background-image:url('${esc(p.cover)}')"></div>` : ''}
      <div class="wrap g-grid">
        <div class="g-cover">${p.cover ? `<img src="${esc(p.cover)}" alt="${esc(L(p.title))}" width="1280" height="720">` : ''}</div>
        <div class="g-txt"><div class="meta"><span class="badge ${esc(p.status)}">${t('status.' + p.status)}</span>${p.genre ? `<span class="chip">🎮 ${esc(L(p.genre))}</span>` : ''}</div>
          <h2 id="gTitle">${esc(L(p.title))}</h2><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
          <div class="row">${playBtn(p, 'lg')}${dlBtn(p, 'lg')}<a class="btn ghost lg" href="#developer" data-meet>${t('page.meetdev')}</a></div>
          ${p.url ? '' : `<p class="g-note">${t('page.notyet')}</p>`}
          <a class="g-credit" href="#developer" data-meet><span class="brand-mark">${MARK}</span><span>${t('page.credit')}</span><span class="flag">${FLAG}</span></a>
        </div>
      </div>
    </section>
    <div class="wrap">
      ${p.shots?.length ? `<section class="g-sec"><h3>${t('page.gallery')}</h3><div class="gallery">${p.shots.map((s) => `<figure><img src="${esc(s)}" alt="${esc(L(p.title))}" loading="lazy" decoding="async"></figure>`).join('')}</div></section>` : ''}
      ${how.length || feats.length ? `<div class="g-two">
        ${how.length ? `<section class="g-sec"><h3>${t('page.howto')}</h3><ol class="steps">${how.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>` : ''}
        ${feats.length ? `<section class="g-sec"><h3>${t('page.features')}</h3><div class="feats">${feats.map((s) => `<span>${esc(s)}</span>`).join('')}</div></section>` : ''}
      </div>` : ''}
      <section class="g-sec"><h3>${t('page.about')}</h3><dl class="facts">
        ${p.genre ? `<div><dt>${t('page.genre')}</dt><dd>${esc(L(p.genre))}</dd></div>` : ''}
        <div><dt>${t('page.status')}</dt><dd>${t('status.' + p.status)}</dd></div>
        ${p.platforms?.length ? `<div><dt>${t('page.platforms')}</dt><dd>${p.platforms.map(esc).join(' · ')}</dd></div>` : ''}
        ${p.released ? `<div><dt>${t('page.released')}</dt><dd>${esc(fmt(p.released))}</dd></div>` : `<div><dt>${t('page.year')}</dt><dd>${esc(p.year)}</dd></div>`}
        <div><dt>${t('page.dev')}</dt><dd><span class="flag">${FLAG}</span>${esc(p.developer || 'Kosay Studio')}</dd></div>
      </dl></section>
      ${others.length ? `<section class="g-sec"><h3>${t('page.more')}</h3><div class="g-more">${others.map((o) => `<button class="rel" type="button" data-open="${esc(o.id)}">${o.cover ? `<img src="${esc(o.cover)}" alt="" loading="lazy" width="1280" height="720">` : ''}<span><b>${esc(L(o.title))}</b><small>${t('status.' + o.status)} · ${o.genre ? esc(L(o.genre)) : t('type.' + o.type)}</small></span><span class="go" aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span></button>`).join('')}</div></section>` : ''}
    </div>`;
  fillFlags();
  current = id;
}
let busy = false;
async function openProject(id, push = true) {
  const p = byId(id); if (!p || p.secret || busy) return;
  busy = true;
  const wipe = $('#wipe');
  if (!reduced) { sfx('open'); wipe.className = 'wipe in'; await wait(420); }
  renderPage(id);
  if (!gpage.open) gpage.showModal();
  gpage.scrollTop = 0;
  if (push) { const u = new URL(location.href); u.searchParams.set('p', id); history.replaceState(null, '', u); }
  if (!reduced) { wipe.className = 'wipe out'; await wait(500); wipe.className = 'wipe'; }
  busy = false;
  unlock('curious');
}
gpage.addEventListener('close', () => { current = null; const u = new URL(location.href); u.searchParams.delete('p'); history.replaceState(null, '', u); });
gpage.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) { gpage.close(); return; }
  const m = e.target.closest('[data-meet]');
  if (m) { e.preventDefault(); gpage.close(); $('#developer').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
});
$('#gShare').addEventListener('click', async () => {
  const u = new URL(location.origin + '/'); if (current) u.searchParams.set('p', current); if (lang !== 'ar') u.searchParams.set('lang', lang);
  try { await navigator.clipboard.writeText(u.href); toast('🔗', t('page.copied')); } catch { prompt(t('page.share'), u.href); }
});

// ---------- النقرات العامة ----------
document.addEventListener('click', (e) => {
  const ch = e.target.closest('[data-choose]'); if (ch) { openDownload(ch.dataset.choose); return; }
  const o = e.target.closest('[data-open]');
  if (o) { e.preventDefault(); openProject(o.dataset.open); return; }
  const c = e.target.closest('.card[data-id]:not(.secret)');
  if (c && !e.target.closest('a,button')) { openProject(c.dataset.id); return; }
  if (e.target.closest('[data-play]')) { unlock('player'); sfx('play'); return; }
  const sk = e.target.closest('.skill'); if (sk) { showSkill(+sk.dataset.skill); sfx('tap'); return; }
  if (e.target.closest('.btn,.lang,.icon-btn,.links a')) sfx('tap');
});

// =========================================================
// الشريط، التقدّم، التنقّل
// =========================================================
const nav = $('#nav'), links = $('#links'), burger = $('#burger'), progress = $('#progress');
let lastY = scrollY, ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle('scrolled', y > 20);
  const menuOpen = links.classList.contains('open') || !$('#achPanel').hidden;
  nav.classList.toggle('hide', !menuOpen && y > 700 && y > lastY + 4);
  if (y < lastY - 4 || y < 700) nav.classList.remove('hide');
  lastY = y;
  progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
  if (!reduced) $$('.zellige').forEach((z) => z.style.setProperty('--zx', `${(y * 0.25).toFixed(1)}px`));
  const bs = $('#bannerShow');
  if (bs && !reduced && innerWidth > 560) { const r = bs.getBoundingClientRect(); const k = Math.max(0, Math.min(1, 1 - r.top / innerHeight)); bs.style.setProperty('--tilt', `${10 - 10 * Math.min(1, k * 1.5)}deg`); bs.style.setProperty('--sc', `${0.95 + 0.05 * Math.min(1, k * 1.5)}`); }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
const closeMenu = () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
burger.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); });
links.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); closeAch(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('#links,#burger')) closeMenu(); if (!e.target.closest('#achPanel,#achBtn')) closeAch(); });
$('#lang').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
const spy = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) $$('.links a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['home', 'games', 'projects', 'about', 'developer', 'soon', 'updates'].forEach((id) => spy.observe($('#' + id)));

// ---------- الواجهة التفاعلية: parallax + ضوء يكشف النقشة ----------
const hero = $('#home');
if (!reduced) {
  let raf = 0, px = 0, py = 0, mx = 0, my = 0;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1; mx = e.clientX - r.left; my = e.clientY - r.top;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3)); hero.style.setProperty('--mx', mx + 'px'); hero.style.setProperty('--my', my + 'px'); });
  });
}

// ---------- الظهور عند السكرول ----------
let introStarted = false, introDone = false;
const rev = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  const el = en.target; el.classList.add('in'); rev.unobserve(el);
  if (el.id === 'journey') el.style.setProperty('--jp', el.dataset.jp || 0);
  if (el.classList.contains('feat')) cycleIn(el);
}), { rootMargin: '0px 0px -8% 0px' }) : null;
function observeAll() {
  if (!introStarted) return;
  $$('.reveal:not(.in),.split:not(.in),#journey').forEach((el, i) => {
    if (!rev || reduced) { el.classList.add('in'); if (el.id === 'journey') el.style.setProperty('--jp', el.dataset.jp || 0); return; }
    if (el.closest('.hero')) el.style.setProperty('--rd', i * 90);
    else el.style.transitionDelay = `${(i % 4) * 70}ms`;
    rev.observe(el);
  });
}
// تبديل صور المعاينة الحيّة
const cyc = new WeakMap();
function cycle(scope, ms = 2400) {
  if (reduced || cyc.has(scope)) return;
  const tick = () => $$('.scr', scope).forEach((s) => { const im = $$('img', s); if (im.length < 2) return; const i = im.findIndex((x) => x.classList.contains('on')); im[i]?.classList.remove('on'); im[(i + 1) % im.length].classList.add('on'); });
  cyc.set(scope, setInterval(tick, ms));
}
function uncycle(scope) { clearInterval(cyc.get(scope)); cyc.delete(scope); }
function cycleIn(el) { cycle(el, 2600); }
document.addEventListener('pointerover', (e) => { const c = e.target.closest?.('.card.has-peek'); if (c && !cyc.has(c)) { cycle(c, 1300); sfx('hover'); } });
document.addEventListener('pointerout', (e) => { const c = e.target.closest?.('.card.has-peek'); if (c && !c.contains(e.relatedTarget)) uncycle(c); });

// =========================================================
// الإنجازات + الإشعارات
// =========================================================
const ACH = [['explorer', '🧭'], ['polyglot', '🗣️'], ['curious', '🔍'], ['player', '🎮'], ['harissa', '🌶️']];
let got = []; try { got = JSON.parse(store.get('ks:ach') || '[]'); } catch { got = []; }
const achBtn = $('#achBtn'), achPanel = $('#achPanel');
function renderAch() {
  $('#achCount').textContent = `${got.length}/${ACH.length}`;
  achPanel.innerHTML = `<h2>🏆 ${t('ach.title')}</h2><ul>${ACH.map(([id, ic]) => `<li class="${got.includes(id) ? 'on' : 'off'}"><span class="ai" aria-hidden="true">${got.includes(id) ? ic : '🔒'}</span><span><b>${t('ach.' + id)}</b><small>${t('ach.' + id + '.d')}</small></span></li>`).join('')}</ul><p class="hint">${t('ach.note')}</p>`;
}
function unlock(id) {
  if (got.includes(id)) return;
  got.push(id); store.set('ks:ach', JSON.stringify(got)); renderAch();
  const ic = (ACH.find((a) => a[0] === id) || [])[1] || '🏆';
  toast(ic, `${t('ach.unlocked')}<small>${t('ach.' + id)} · ${t('ach.' + id + '.d')}</small>`); sfx('chime');
}
function toast(icon, msg) {
  const box = $('#toasts'); const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<span class="ti" aria-hidden="true">${icon}</span><span>${msg}</span>`;
  box.appendChild(el); setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 400); }, 3600);
}
function closeAch() { if (!achPanel.hidden) { achPanel.hidden = true; achBtn.setAttribute('aria-expanded', 'false'); } }
achBtn.addEventListener('click', () => { renderAch(); const o = achPanel.hidden; achPanel.hidden = !o; achBtn.setAttribute('aria-expanded', String(o)); });
new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) unlock('explorer'); })).observe($('.foot-bottom'));

// ---------- الأصوات (اختيارية، مقفولة بالأساس) ----------
let soundOn = store.get('ks:sound') === '1', audio = null;
function syncSound() {
  const b = $('#soundBtn'); b.setAttribute('aria-pressed', String(soundOn));
  $('#soundLbl').textContent = soundOn ? t('sound.off') : t('sound.on'); b.title = $('#soundLbl').textContent;
}
async function sfx(name) {
  if (!soundOn) return;
  try { audio = audio || await import('./sound.js'); audio.play(name); } catch { /* بلا صوت */ }
}
$('#soundBtn').addEventListener('click', () => { soundOn = !soundOn; store.set('ks:sound', soundOn ? '1' : '0'); syncSound(); sfx('on'); });

// ---------- أسرار تونسية ----------
let typed = '';
document.addEventListener('keydown', (e) => {
  if (e.key.length !== 1 || e.target.closest?.('input,textarea')) return;
  typed = (typed + e.key.toLowerCase()).slice(-12);
  if (typed.endsWith('harissa') || typed.endsWith('هريسة')) { typed = ''; rain('🌶️'); toast('🌶️', t('egg.harissa')); unlock('harissa'); sfx('egg'); }
});
let taps = [];
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-egg="logo"]')) return;
  const now = Date.now(); taps = [...taps.filter((x) => now - x < 2500), now];
  if (taps.length >= 5) { taps = []; rain('🌼'); toast('🌼', t('egg.jasmine')); unlock('harissa'); sfx('egg'); }
});
function rain(ch) {
  if (reduced) return;
  const box = document.createElement('div'); box.className = 'rain'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 34 }, () => `<span style="left:${Math.random() * 100}%;--s:${18 + Math.random() * 26}px;--t:${2 + Math.random() * 1.8}s;--dl:${Math.random() * 1.2}s;--dx:${(Math.random() - 0.5) * 160}px;--rot:${(Math.random() - 0.5) * 720}deg">${ch}</span>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 5200);
}

// =========================================================
// البداية: باب سيدي بوسعيد ← الشعار ← المحتوى
// =========================================================
let fx = null;
function startIntro() {
  if (introStarted) return;
  introStarted = true;
  html.classList.add('loaded');
  const lg = $('#heroLogo .ks-logo'); if (lg && !reduced) { lg.classList.remove('wait'); lg.classList.add('play'); }
  observeAll(); countUp(); setTimeout(() => { introDone = true; }, 2200);
}
async function runLoader(dataReady) {
  const full = html.classList.contains('loading'), quick = html.classList.contains('loading-quick');
  if (!full && !quick) { html.classList.add('no-intro'); startIntro(); return; }
  if (full) $('.loader-mark').classList.add('play');
  let skip; const skipped = new Promise((r) => { skip = r; });
  $('.loader-skip').addEventListener('click', skip, { once: true });
  addEventListener('keydown', skip, { once: true });
  const fonts = Promise.race([document.fonts?.ready || Promise.resolve(), wait(1500)]);
  await Promise.race([Promise.all([wait(full ? 1750 : 150), fonts, Promise.race([dataReady, wait(2500)])]), skipped]);
  html.classList.add('opening');
  setTimeout(startIntro, full ? 260 : 120);
  await wait(full ? 1050 : 800);
  html.classList.remove('loading', 'loading-quick', 'opening');
  try { sessionStorage.setItem('ks:seen', '1'); } catch { /* خاص */ }
}

$('#year').textContent = new Date().getFullYear();
heroLogo(); floaters(); applyStrings(); renderAch();
const dataReady = Promise.all(['/data/projects.json', '/data/updates.json', '/data/journey.json'].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); })))
  .then(([pj, up, jr]) => {
    DATA = { projects: pj.projects || [], updates: up.updates || [], journey: jr.levels || [] };
    renderData();
    const pid = new URLSearchParams(location.search).get('p');
    if (pid && byId(pid)) openProject(pid, false);
  })
  .catch((err) => { console.error(err); $$('[data-list]').forEach((b) => { b.innerHTML = `<div class="empty"><span class="e">⚠️</span><span>${t('empty.generic')}</span></div>`; }); });
if (new URLSearchParams(location.search).get('p')) html.classList.replace('loading', 'loading-quick');
runLoader(dataReady);
if (finePointer && !reduced) import('./fx.js').then((m) => { fx = m; m.init(); }).catch(() => {});
