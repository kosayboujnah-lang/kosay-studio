// أصوات أصلية مصنوعة بالكود (Web Audio API): بلا ملفات صوت، بلا حقوق.
// تتحمّل كان كي الزائر يشعل الأصوات بيدّو.
let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

function tone(freq, dur, { type = 'sine', gain = 0.08, at = 0, to } = {}) {
  const a = ac(), t0 = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, { gain = 0.05, at = 0, from = 400, to = 3000 } = {}) {
  const a = ac(), t0 = a.currentTime + at, n = Math.floor(a.sampleRate * dur);
  const b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(a.destination); s.start(t0);
}

const SOUNDS = {
  tap: () => tone(620, 0.07, { to: 900, gain: 0.06 }),
  hover: () => tone(1250, 0.03, { gain: 0.018 }),
  on: () => { tone(523, 0.09, { gain: 0.06 }); tone(784, 0.12, { gain: 0.06, at: 0.08 }); },
  open: () => noise(0.42, { gain: 0.06, from: 300, to: 2600 }),
  play: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { type: 'triangle', gain: 0.06, at: i * 0.06 })),
  chime: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.25, { type: 'triangle', gain: 0.05, at: i * 0.09 })),
  // «دُم – تَك – تَك»: إيقاع دربوكة صغير
  egg: () => { tone(110, 0.28, { to: 60, gain: 0.22 }); noise(0.06, { gain: 0.09, at: 0.22, from: 2500, to: 4000 }); noise(0.06, { gain: 0.08, at: 0.36, from: 2500, to: 4000 }); tone(110, 0.25, { to: 60, gain: 0.2, at: 0.5 }); },
};

export function play(name) {
  try { if (ac().state === 'suspended') ctx.resume(); SOUNDS[name]?.(); } catch { /* بلا صوت */ }
}
