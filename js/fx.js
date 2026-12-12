// مؤثرات الكمبيوتر برك (ماوس دقيق، وبلا «تقليل الحركة»): مؤشّر حيّ، أزرار مغناطيسية، بطاقات ثلاثية الأبعاد.
// يتحمّل وحدو من app.js وقت اللزوم (code splitting)، والتليفون ما يحمّلوش أصلًا.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;

let dot, ring, label, x = -100, y = -100, rx = -100, ry = -100, raf = 0;

function loop() {
  rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
  dot.style.transform = `translate3d(${x}px,${y}px,0)`;
  ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
  raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(loop) : 0;
}

function cursor() {
  dot = document.createElement('div'); dot.className = 'cur-dot';
  ring = document.createElement('div'); ring.className = 'cur-ring'; label = document.createElement('span'); ring.appendChild(label);
  [dot, ring].forEach((e) => { e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; html.classList.add('cur-on');
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('pointerleave', () => html.classList.remove('cur-on'));
  document.addEventListener('pointerover', (e) => {
    const lab = e.target.closest?.('[data-cursor]');
    const hov = e.target.closest?.('a,button,[role="button"],.skill');
    if (lab && !hov) { label.textContent = lab.dataset.cursor; ring.className = 'cur-ring lbl'; }
    else ring.className = hov ? 'cur-ring hov' : 'cur-ring';
  });
  // داخل صفحة اللعبة (top layer) المؤشّر يتخبّى باش ما يتغطّاش
  document.getElementById('gpage')?.addEventListener('pointerenter', () => html.classList.remove('cur-on'));
}

// أزرار مغناطيسية
function magnetic(el) {
  if (el.dataset.mag) return; el.dataset.mag = '1';
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${dx * 0.22}px,${dy * 0.3}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}

// بطاقة حيّة: ميلان + لمعة تتبع الماوس
function tilt(c, max = 7) {
  if (c.dataset.tilt) return; c.dataset.tilt = '1';
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * max}deg) rotateX(${(0.5 - py) * max}deg) translateY(-6px)`;
    c.style.setProperty('--gx', `${px * 100}%`); c.style.setProperty('--gy', `${py * 100}%`);
    c.style.setProperty('--sheen', `${100 - px * 100}%`);
  });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; });
}

export function refresh() {
  $$('.magnetic').forEach(magnetic);
  $$('.card:not(.secret),.dev-card').forEach((c) => tilt(c, c.classList.contains('dev-card') ? 9 : 7));
}

export function init() {
  cursor();
  refresh();
}
