// KOSAY STUDIO — الموقع يتبنى من data/projects.json و data/updates.json
import { STRINGS } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* خاص */ } } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;

let lang = (new URLSearchParams(location.search).get('lang') || store.get('ks:lang') || 'ar');
if (!STRINGS[lang]) lang = 'ar';
const t = (k) => STRINGS[lang][k] ?? STRINGS.ar[k] ?? k;
const L = (o) => (o && (o[lang] || o.ar || o.en)) || '';
let DATA = { projects: [], updates: [] };

// ---------- الشعار (نفس kosay-studio.js) ----------
const MARK = `<svg class="ks-mark" viewBox="0 0 120 120" aria-hidden="true"><rect class="ks-badge" x="10" y="10" width="100" height="100" rx="28"/><path class="ks-k k1" d="M44 34 L44 86"/><path class="ks-k k2" d="M78 34 L50 60"/><path class="ks-k k3" d="M58 54 L80 86"/><path class="ks-spark" d="M98 4 L102 16 L114 20 L102 24 L98 36 L94 24 L82 20 L94 16 Z"/><circle class="ks-dot" cx="88" cy="88" r="5"/></svg>`;
function heroLogo() {
  const word = 'KOSAY'.split('').map((ch, i) => `<span style="animation-delay:${0.7 + i * 0.07}s">${ch}</span>`).join('');
  $('#heroLogo').innerHTML = `<div class="ks-logo ${reduced ? '' : 'play'}"><div class="mk">${MARK}</div><div class="ks-word">${word}</div><div class="ks-sub">STUDIO</div></div>`;
}
$$('[data-logo-mark]').forEach((e) => { e.innerHTML = MARK; });

// ---------- الزخارف الطايرة ----------
function floaters() {
  const box = $('#floaters'); if (!box || reduced) return;
  const items = [[8, 18, 120, '', -14], [86, 12, 64, 'y', 12], [80, 62, 90, '', 18], [12, 70, 54, 'r', 24], [64, 30, 34, 'y', -8]];
  box.innerHTML = items.map(([x, y, s, c, r], i) => `<i class="${c}" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;transform:rotate(${r}deg);--rot2:${r + 12}deg;animation-delay:${i * -1.7}s"></i>`).join('')
    + [[78, 40, 26], [20, 46, 18], [92, 74, 16], [40, 14, 14]].map(([x, y, s], i) => `<svg viewBox="0 0 32 32" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${i * .8}s"><path d="M16 0 L20 12 L32 16 L20 20 L16 32 L12 20 L0 16 L12 12 Z"/></svg>`).join('');
}

// ---------- اللغة ----------
function applyStrings() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('meta.title');
  $('meta[name="description"]').setAttribute('content', t('meta.desc'));
  $$('[data-i18n]').forEach((e) => { e.innerHTML = t(e.dataset.i18n); });
}
function setLang(l) {
  lang = l; store.set('ks:lang', l);
  const u = new URL(location.href); u.searchParams.set('lang', l);
  if (!$('#modal').open) u.searchParams.delete('p');
  history.replaceState(null, '', u);
  applyStrings(); renderData();
}

// ---------- البطاقات ----------
const visible = (p) => !p.hidden;
const SECTIONS = {
  games: (p) => p.type === 'game' && p.status !== 'soon',
  apps: (p) => p.type === 'app' && p.status !== 'soon',
  projects: (p) => p.type === 'web' && p.status !== 'soon',
  soon: (p) => p.status === 'soon' || p.status === 'dev',
};
function actionBtn(p, size = 'sm') {
  if (!p.url) return `<span class="btn ghost ${size}" aria-disabled="true">${p.secret ? '🔒 ' + t('card.secret') : '⏳ ' + t('card.soon')}</span>`;
  const ext = /^https?:/.test(p.url);
  const label = p.type === 'game' ? '▶ ' + t('card.play') : '↗ ' + t('card.open');
  return `<a class="btn primary ${size}" href="${esc(p.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
}
function card(p) {
  const img = p.cover ? `<img src="${esc(p.cover)}" alt="${esc(L(p.title))}" loading="lazy" decoding="async" width="1280" height="720">` : '<span class="q">?</span>';
  return `<article class="card reveal ${p.secret ? 'secret' : ''}" style="--ac:${esc(p.accent || '#FFDA35')}" data-id="${esc(p.id)}">
    <div class="img">${img}<div class="badges"><span class="badge ${esc(p.status)}">${t('status.' + p.status)}</span><span class="badge">${t('type.' + p.type)}</span></div></div>
    <div class="bd"><h3>${esc(L(p.title))}</h3><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
      ${p.tags?.length ? `<div class="tags">${p.tags.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="act">${actionBtn(p)}${p.secret ? '' : `<button class="btn ghost sm" type="button" data-open="${esc(p.id)}">${t('card.details')}</button>`}</div></div>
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
  box.innerHTML = `<article class="feat reveal" style="--ac:${esc(p.accent)}">
    <div class="feat-img"><img src="${esc(p.cover)}" alt="${esc(L(p.title))}" width="1280" height="720" decoding="async"></div>
    <div class="feat-txt"><p class="kicker">★ ${t('featured.label')}</p><h3>${esc(L(p.title))}</h3><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
      <div class="row">${actionBtn(p, '')}<button class="btn ghost" type="button" data-open="${esc(p.id)}">${t('card.details')}</button></div></div>
  </article>`;
  const hp = $('#heroPlay'); if (hp && p.url) hp.href = p.url;
}
function renderStats() {
  const ps = DATA.projects.filter(visible);
  const n = { games: ps.filter((p) => p.type === 'game' && p.status === 'live').length, projects: ps.filter((p) => !p.secret).length, soon: ps.filter((p) => SECTIONS.soon(p)).length };
  $('#stats').innerHTML = ['games', 'projects', 'soon'].map((k) => `<div><dt data-count="${n[k]}">${reduced ? n[k] : 0}</dt><dd>${t('stats.' + k)}</dd></div>`).join('');
  if (!reduced) $$('#stats dt').forEach((dt) => { const end = +dt.dataset.count, t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / 1100); dt.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; setTimeout(() => requestAnimationFrame(step), 900); });
}
function renderTimeline() {
  const ups = [...DATA.updates].sort((a, b) => (a.date < b.date ? 1 : -1));
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#timeline').innerHTML = ups.map((u) => {
    const p = u.project && DATA.projects.find((x) => x.id === u.project && !x.secret);
    return `<li class="reveal"><time datetime="${esc(u.date)}">${esc(fmt(u.date))}</time><h3>${esc(L(u.title))}</h3><p>${esc(L(u.body))}</p>${p ? `<button class="lnk" type="button" data-open="${esc(p.id)}">${esc(L(p.title))} ←</button>` : ''}</li>`;
  }).join('');
}
const KIT = [
  ['brand.main', 'kosay-studio-banner-1920x1080', '1920×1080'],
  ['brand.yt', 'kosay-studio-banner-youtube-2560x1440', '2560×1440'],
  ['brand.x', 'kosay-studio-header-1500x500', '1500×500'],
  ['brand.og', 'og-1200x630', '1200×630'],
];
function renderKit() {
  $('#brandkit').innerHTML = KIT.map(([k, f, s]) => `<div class="bk reveal"><div class="th"><img src="/assets/brand/${f}.webp" alt="${esc(t(k))}" loading="lazy" decoding="async"></div><div class="meta"><div><b>${t(k)}</b><small>${s} · PNG</small></div><a href="/assets/brand/${f}.png" download>⬇ ${t('brand.dl')}</a></div></div>`).join('');
}
function renderData() { renderStats(); renderFeatured(); renderLists(); renderTimeline(); renderKit(); observeReveal(); bindTilt(); }

// ---------- النافذة ----------
const modal = $('#modal');
function openProject(id, push = true) {
  const p = DATA.projects.find((x) => x.id === id); if (!p || p.secret) return;
  $('#mBody').innerHTML = `<div class="m-img">${p.cover ? `<img src="${esc(p.cover)}" alt="${esc(L(p.title))}">` : ''}</div>
    <div class="m-txt" style="--ac:${esc(p.accent)}"><div class="badges" style="display:flex;gap:6px"><span class="badge ${esc(p.status)}">${t('status.' + p.status)}</span><span class="badge">${t('type.' + p.type)}</span></div>
      <h3 id="mTitle">${esc(L(p.title))}</h3><div class="tg">${esc(L(p.tagline))}</div><p>${esc(L(p.description))}</p>
      <div class="m-facts">${p.platforms?.length ? `<div><b>${t('modal.platforms')}</b>${p.platforms.map(esc).join(' · ')}</div>` : ''}<div><b>${t('modal.year')}</b>${esc(p.year)}</div></div>
      ${p.tags?.length ? `<div class="tags">${p.tags.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="row">${actionBtn(p, '')}</div>${p.url ? '' : `<p class="note">${t('modal.notyet')}</p>`}</div>`;
  if (!modal.open) modal.showModal();
  if (push) { const u = new URL(location.href); u.searchParams.set('p', id); history.replaceState(null, '', u); }
}
modal.addEventListener('close', () => { const u = new URL(location.href); u.searchParams.delete('p'); history.replaceState(null, '', u); });
modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]'); if (b) { e.preventDefault(); openProject(b.dataset.open); return; }
  const c = e.target.closest('.card[data-id]:not(.secret)');
  if (c && !e.target.closest('a,button')) openProject(c.dataset.id);
});

// ---------- الشريط والتنقّل ----------
const nav = $('#nav'), links = $('#links'), burger = $('#burger');
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  const bs = $('#bannerShow');
  if (bs && !reduced && innerWidth > 560) { const r = bs.getBoundingClientRect(); const k = Math.max(0, Math.min(1, 1 - r.top / innerHeight)); bs.style.setProperty('--tilt', `${8 - 8 * Math.min(1, k * 1.6)}deg`); bs.style.setProperty('--sc', `${0.96 + 0.04 * Math.min(1, k * 1.6)}`); }
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
burger.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); });
links.addEventListener('click', (e) => { if (e.target.closest('a')) { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && links.classList.contains('open')) { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
$('#lang').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
const spy = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) $$('.links a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => { if (s.id !== 'featured') spy.observe(s); });

// ---------- حركة الظهور ----------
const rev = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function observeReveal() {
  $$('.reveal:not(.in)').forEach((el, i) => { if (!rev || reduced) { el.classList.add('in'); return; } el.style.transitionDelay = `${(i % 4) * 70}ms`; rev.observe(el); });
}
function bindTilt() {
  if (!finePointer || reduced) return;
  $$('.card:not([data-tilt])').forEach((c) => {
    c.dataset.tilt = '1';
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

// ---------- البداية ----------
$('#year').textContent = new Date().getFullYear();
applyStrings(); heroLogo(); floaters(); observeReveal();
Promise.all(['/data/projects.json', '/data/updates.json'].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); })))
  .then(([pj, up]) => {
    DATA = { projects: pj.projects || [], updates: up.updates || [] };
    renderData();
    const pid = new URLSearchParams(location.search).get('p'); if (pid) openProject(pid, false);
  })
  .catch((err) => { console.error(err); $$('[data-list]').forEach((b) => { b.innerHTML = `<div class="empty"><span class="e">⚠️</span><span>${t('empty.generic')}</span></div>`; }); });
