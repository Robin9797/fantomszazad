// ===== HANGOK ÉS ZENE ===== (minden hang kódból készül, hangfájl nélkül)
'use strict';
let ac = null;
// AU: közös keverő. fx: zörejek, mu: zene, rv: rövid visszhang; a végén kompresszor fogja vissza a tömegcsatát
const AU = { fx: null, mu: null, rv: null, nz: null };
function audioOn() {
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    return;
  }
  const c = ac.createDynamicsCompressor(),
    g0 = v => {
      const n = ac.createGain();
      n.gain.value = v;
      return n;
    };
  c.threshold.value = -16;
  c.ratio.value = 5;
  c.attack.value = 0.004;
  c.release.value = 0.16;
  c.connect(ac.destination);
  AU.fx = g0(0.95);
  AU.mu = g0(0.8);
  AU.rv = g0(0.5);
  AU.fx.connect(c);
  AU.mu.connect(c);
  // egyetlen közös zajminta: lövésenként nem kell újat gyártani
  const n = ac.sampleRate * 2;
  AU.nz = ac.createBuffer(1, n, ac.sampleRate);
  const a = AU.nz.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  const v = ac.createConvolver(),
    m = Math.floor(ac.sampleRate * 0.9),
    b = ac.createBuffer(2, m, ac.sampleRate);
  for (let q = 0; q < 2; q++) {
    const d = b.getChannelData(q);
    for (let i = 0; i < m; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / m, 3.2);
  }
  v.buffer = b;
  AU.rv.connect(v).connect(c);
}
const last = {},
  GAP = { gun: 0.06, flame: 0.13, tesla: 0.1, ice: 0.1, hit: 0.09, rifle: 0.09, zap: 0.09, boom: 0.07, coin: 0.05 };
// zaj: hossz, szűrő eleje és vége, hangerő; o: { ty: szűrő, q, dl: késés, rv: visszhang, at: felfutás }
function nzz(d, f, f2, v, o) {
  o = o || {};
  const t = ac.currentTime + (o.dl || 0),
    q = ac.createBufferSource(),
    l = ac.createBiquadFilter(),
    g = ac.createGain();
  q.buffer = AU.nz;
  l.type = o.ty || 'lowpass';
  l.Q.value = o.q || 0.7;
  l.frequency.setValueAtTime(f, t);
  l.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(o.at ? 0.0008 : v, t);
  if (o.at) g.gain.exponentialRampToValueAtTime(v, t + o.at);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  q.connect(l).connect(g).connect(AU.fx);
  if (o.rv) g.connect(AU.rv);
  q.start(t, Math.random() * 1.2, d + 0.03);
}
// hang: kezdő és záró frekvencia, hossz, hangerő, hullámforma, késés
function tne(f, f2, d, v, ty, dl, rv) {
  const t = ac.currentTime + (dl || 0),
    o = ac.createOscillator(),
    g = ac.createGain(),
    k = 1 + (Math.random() - 0.5) * 0.03;
  o.type = ty || 'triangle';
  o.frequency.setValueAtTime(f * k, t);
  o.frequency.exponentialRampToValueAtTime(f2 * k, t + d);
  g.gain.setValueAtTime(0.0008, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g).connect(AU.fx);
  if (rv) g.connect(AU.rv);
  o.start(t);
  o.stop(t + d + 0.02);
}
// rézfúvós hang a jelzésekhez
const brs = (n, d, v, dl) => {
  const f = 440 * Math.pow(2, (n - 69) / 12);
  tne(f, f, d, v, 'sawtooth', dl, 1);
  tne(f * 1.006, f * 1.006, d, v * 0.7, 'sawtooth', dl);
  tne(f / 2, f / 2, d, v * 0.8, 'triangle', dl);
};
const SFX = {
  gun() {
    nzz(0.07, 3800, 700, 0.09);
    tne(190, 70, 0.06, 0.09);
  },
  rifle() {
    nzz(0.06, 4200, 900, 0.06);
    tne(260, 110, 0.04, 0.045);
  },
  hero() {
    nzz(0.1, 3000, 500, 0.11, { rv: 1 });
    tne(210, 70, 0.08, 0.1);
  },
  hit() {
    nzz(0.05, 1500, 300, 0.1);
    tne(250, 90, 0.07, 0.09);
  },
  zap: () => tne(1500, 500, 0.08, 0.03),
  heal() {
    for (const [i, f] of [659, 880, 1318].entries()) tne(f, f, 0.2, 0.035, 'sine', i * 0.07, 1);
  },
  emp() {
    tne(120, 1100, 0.32, 0.07, 'sawtooth');
    nzz(0.4, 500, 6000, 0.07, { ty: 'bandpass', q: 3 });
  },
  flame: () => nzz(0.24, 700, 1500, 0.09, { ty: 'bandpass', q: 0.8, at: 0.05 }),
  ice() {
    tne(1900, 900, 0.12, 0.035, 'sine');
    nzz(0.1, 7000, 3000, 0.03, { ty: 'highpass' });
  },
  ice2() {
    for (const [i, f] of [2093, 2637, 3136].entries()) tne(f, f * 0.98, 0.22, 0.03, 'sine', i * 0.035, 1);
    nzz(0.2, 6000, 2500, 0.07, { ty: 'highpass' });
  },
  tesla() {
    nzz(0.05, 9000, 5000, 0.13, { ty: 'highpass' });
    nzz(0.16, 5200, 1400, 0.09, { ty: 'bandpass', q: 5 });
    tne(95, 50, 0.16, 0.1, 'sawtooth');
  },
  rail() {
    tne(90, 1700, 0.1, 0.07, 'sawtooth');
    nzz(0.35, 5000, 300, 0.24, { dl: 0.05, rv: 1 });
    tne(260, 36, 0.45, 0.24, 'sine', 0.05);
  },
  beam() {
    tne(1300, 180, 0.9, 0.05, 'sawtooth');
    tne(84, 52, 1.6, 0.2, 'sine');
    nzz(1.2, 400, 3000, 0.08, { ty: 'bandpass', q: 2 });
  },
  thunder() {
    nzz(0.14, 9000, 2500, 0.24, { rv: 1 });
    nzz(1.7, 700, 60, 0.42, { dl: 0.06, rv: 1 });
    tne(66, 28, 1.2, 0.26, 'sine', 0.05);
  },
  wash() {
    nzz(1.3, 600, 2200, 0.2, { ty: 'bandpass', q: 0.5, at: 0.3 });
    nzz(0.9, 1200, 300, 0.16);
  },
  crack() {
    nzz(0.18, 2400, 500, 0.3);
    nzz(1.1, 500, 80, 0.34, { dl: 0.12, rv: 1 });
    tne(62, 28, 1, 0.24, 'sine', 0.4);
  },
  wind0: () => nzz(1.9, 300, 900, 0.14, { ty: 'bandpass', q: 1.4, at: 0.6 }),
  chick() {
    tne(1700, 2500, 0.07, 0.04, 'square');
    tne(1900, 2700, 0.08, 0.04, 'square', 0.12);
  },
  sheep() {
    for (let i = 0; i < 5; i++) tne(330 - i * 8, 300 - i * 8, 0.07, 0.05, 'sawtooth', i * 0.065);
  },
  card() {
    nzz(0.09, 2500, 6000, 0.07, { ty: 'bandpass', q: 1 });
    tne(784, 1175, 0.1, 0.05, 'triangle', 0.03, 1);
  },
  warn() {
    for (const d of [0, 0.13, 0.26]) tne(932, 932, 0.09, 0.05, 'square', d);
  },
  heavy() {
    nzz(0.24, 1700, 200, 0.32);
    tne(170, 42, 0.28, 0.32, 'sine');
  },
  duel() {
    [[50, 0], [57, 0.2], [62, 0.4], [65, 0.6]].forEach(([n, d], i) => brs(n, i === 3 ? 0.8 : 0.24, 0.07, d));
  },
  jet() {
    nzz(1.7, 500, 2600, 0.24, { ty: 'bandpass', q: 0.7, at: 0.7, rv: 1 });
    tne(210, 80, 1.5, 0.05, 'sawtooth');
  },
  combo() {
    for (const [i, f] of [523, 659, 784, 1046].entries()) tne(f, f, 0.16, 0.05, 'triangle', i * 0.055, 1);
  },
  horn() {
    brs(55, 0.18, 0.055, 0);
    brs(60, 0.18, 0.055, 0.14);
    brs(64, 0.18, 0.055, 0.28);
    brs(67, 0.6, 0.07, 0.42);
  },
  wave() {
    brs(57, 0.22, 0.06, 0);
    brs(57, 0.12, 0.06, 0.2);
    brs(64, 0.55, 0.07, 0.32);
    for (const d of [0, 0.2, 0.32]) tne(120, 52, 0.22, 0.2, 'sine', d);
  },
  boom() {
    nzz(0.07, 5200, 1500, 0.2);
    nzz(0.65, 1300, 90, 0.36, { rv: 1 });
    tne(130, 30, 0.45, 0.34, 'sine');
  },
  launch() {
    nzz(0.42, 700, 3600, 0.13, { ty: 'bandpass', q: 1, at: 0.05 });
    tne(140, 60, 0.12, 0.12, 'sine');
  },
  gren() {
    tne(210, 90, 0.1, 0.13, 'sine');
    nzz(0.08, 1400, 500, 0.07);
  },
  dash: () => nzz(0.24, 700, 3400, 0.13, { ty: 'bandpass', q: 1.4, at: 0.06 }),
  // fakopogás: a deszkagombokhoz illik
  ui() {
    tne(620, 380, 0.05, 0.11, 'sine');
    nzz(0.02, 3000, 1500, 0.06, { ty: 'bandpass' });
  },
  build() {
    for (const d of [0, 0.11, 0.22]) {
      nzz(0.05, 2600, 700, 0.15, { dl: d });
      tne(310 + d * 500, 160, 0.07, 0.13, 'triangle', d);
    }
    nzz(0.3, 500, 120, 0.14, { dl: 0.24 });
  },
  coin() {
    tne(1318, 1318, 0.05, 0.028, 'triangle');
    tne(1976, 1976, 0.16, 0.03, 'triangle', 0.045, 1);
  },
  no() {
    tne(196, 176, 0.1, 0.08);
    tne(156, 139, 0.16, 0.08, 'triangle', 0.1);
  },
  win() {
    [[60, 0, 0.16], [60, 0.15, 0.1], [60, 0.25, 0.1], [67, 0.36, 0.3], [64, 0.62, 0.2], [67, 0.8, 0.2], [72, 0.98, 1.1]].forEach(([n, d, l]) => brs(n, l, 0.07, d));
    brs(64, 1.1, 0.045, 0.98);
    brs(67, 1.1, 0.045, 0.98);
    tne(98, 60, 0.6, 0.26, 'sine', 0.98);
    nzz(1.2, 5000, 9000, 0.06, { ty: 'highpass', dl: 0.98, rv: 1 });
  },
  lose() {
    [[55, 0, 0.3], [54, 0.32, 0.3], [53, 0.64, 0.3], [48, 0.98, 1.1]].forEach(([n, d, l]) => brs(n, l, 0.06, d));
    tne(74, 40, 0.9, 0.2, 'sine', 0.98);
  },
  snipe() {
    nzz(0.06, 8000, 3000, 0.22);
    nzz(0.55, 3000, 200, 0.24, { rv: 1 });
    tne(420, 50, 0.24, 0.2, 'sine');
  }
};
function snd(k) {
  if (s.mute || !ac || ac.state !== 'running' || !SFX[k]) return;
  const t = ac.currentTime;
  if (last[k] && t - last[k] < (GAP[k] || 0.04)) return;
  last[k] = t;
  SFX[k]();
}
addEventListener(
  'pointerdown',
  () => {
    if (!ac) audioOn();
    if (ac && ac.state !== 'running') ac.resume();
  },
  true
);

// ---- ZENE ----
// Minden pályának saját dallama van. Hullámok között csak halk kíséret szól, harcban belép a dob és a rézfúvós,
// főellenségnél gyorsul. l: dallam nyolcadokban ('-': kitart, '.': szünet), ch: ütemenként egy akkord, dr: dobminta.
const TUNE = {
  menu: {
    bpm: 104,
    dr: 'march',
    ch: 'C G Am F C G F G',
    l: 'E4 . G4 . C5 - - D5 B4 - - G4 D4 - . . C5 . B4 . A4 - - E4 F4 - A4 - C5 - . . E5 - - D5 C5 - G4 - B4 - D5 - G4 - - . A4 . B4 . C5 . D5 . D5 - - - B4 - . .'
  },
  1: {
    bpm: 118,
    dr: 'march',
    ch: 'G D Em C G D C D',
    l: 'G4 . B4 . D5 - B4 . A4 . F#4 . D4 - . . G4 . B4 . E5 - D5 B4 C5 - - B4 A4 - . . B4 . D5 . G5 - F#5 . A4 . D5 . F#5 - E5 D5 E5 . D5 . C5 . B4 . A4 - - - D4 . F#4 .'
  },
  2: {
    bpm: 108,
    dr: 'desert',
    ch: 'D D Eb D Gm D Cm D',
    l: 'D5 - Eb5 D5 C5 - Bb4 - A4 - - . F#4 G4 A4 . Bb4 - A4 G4 Eb4 - G4 - F#4 - - - . . A4 . Bb4 . D5 . G5 - F5 Eb5 D5 - - C5 A4 - . . C5 Bb4 A4 G4 Eb4 - G4 - F#4 - G4 F#4 D4 - . .'
  },
  3: {
    bpm: 102,
    dr: 'city',
    ch: 'Cm Cm Ab G Cm Fm Ab G',
    l: 'C5 . . G4 . Eb5 - D5 C5 - . . G4 - Bb4 - Ab4 - C5 . Eb5 - - . D5 - B4 - G4 - . . C5 . . G4 . Eb5 - F5 Ab5 - G5 F5 C5 - . . Eb5 . D5 . C5 . Ab4 . B4 - - - D5 - G4 .'
  },
  4: {
    bpm: 130,
    dr: 'drive',
    ch: 'Em C D Em Em C D B',
    l: 'E5 . B4 . E5 F#5 G5 - E5 - C5 - G4 - . . F#5 . D5 . A4 . D5 . E5 - - - B4 - . . G5 . E5 . B4 . E5 . G5 - A5 G5 E5 - C5 - F#5 . A5 . D5 . F#5 . D#5 - - - B4 - . .'
  },
  5: {
    bpm: 114,
    dr: 'heavy',
    ch: 'Am F Dm E Am F E Am',
    l: 'A4 - - E5 - - D5 C5 C5 - A4 - F4 - . . D5 - - F5 - - E5 D5 B4 - G#4 - E4 - . . A4 . C5 . E5 . A5 - A5 - G5 F5 C5 - . . B4 . D5 . G#5 - F5 D5 E5 - C5 - A4 - . .'
  }
};
// dobok nyolcadonként: k: nagydob, s: pergő, h: cintányér, t: tam, r: pergőfutam, kisbetűvel halk
const DRUM = {
  march: 'k h S h k r S h k h S h k r S r',
  desert: 'k t h t k h T h k t h t k T h T',
  city: 'k h S h . k S h k h S h k k S r',
  drive: 'k h S h k h S h k h S h k h S S',
  heavy: 'K . S . K t S t K . S . K T S T'
};
{
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
    ac0 = q => (q === '#' ? 1 : q === 'b' ? -1 : 0);
  for (const T of Object.values(TUNE)) {
    const a = T.l.split(' ');
    T.lead = a.map((q, i) => {
      if (q === '-' || q === '.') return 0;
      let n = 1;
      while (a[i + n] === '-') n++;
      return [N[q[0]] + ac0(q[1]) + 12 * (+q.slice(-1) + 1), n];
    });
    T.cho = T.ch.split(' ').map(q => {
      const r = N[q[0]] + ac0(q[1]);
      return [r, r + (q.endsWith('m') ? 3 : 4), r + 7];
    });
    T.drum = DRUM[T.dr].split(' ');
  }
}
let mus = '',
  mStep = 0,
  mNext = 0,
  mTimer = 0,
  mHeat = 0;
function music(k) {
  if (mus === k && k === 'menu') return;
  mus = k;
  mStep = 0;
  if (!mTimer) mTimer = setInterval(musTick, 120);
}
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
// egy zenei hang: ty: hullámforma, f: szűrő (0: nincs), at: felfutás
function note(t, n, d, v, ty, f, at, rv, det) {
  const o = ac.createOscillator(),
    a = ac.createGain();
  o.type = ty;
  o.frequency.value = hz(n);
  if (det) o.detune.value = det;
  a.gain.setValueAtTime(0.0006, t);
  a.gain.exponentialRampToValueAtTime(v, t + (at || 0.012));
  a.gain.setValueAtTime(v, t + Math.max(at || 0.012, d * 0.55));
  a.gain.exponentialRampToValueAtTime(0.0006, t + d);
  if (f) {
    const l = ac.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(f * 0.5, t);
    l.frequency.linearRampToValueAtTime(f, t + 0.05);
    l.frequency.linearRampToValueAtTime(f * 0.45, t + d);
    o.connect(l).connect(a);
  } else o.connect(a);
  a.connect(AU.mu);
  if (rv) a.connect(AU.rv);
  o.start(t);
  o.stop(t + d + 0.02);
}
function hitN(t, d, f, ty, v, q) {
  const b = ac.createBufferSource(),
    l = ac.createBiquadFilter(),
    a = ac.createGain();
  b.buffer = AU.nz;
  l.type = ty;
  l.frequency.value = f;
  l.Q.value = q || 0.7;
  a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.0006, t + d);
  b.connect(l).connect(a).connect(AU.mu);
  b.start(t, Math.random(), d + 0.02);
}
function thump(t, f, f2, d, v) {
  const o = ac.createOscillator(),
    a = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.6);
  a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.0006, t + d);
  o.connect(a).connect(AU.mu);
  o.start(t);
  o.stop(t + d + 0.02);
}
function drumHit(c, t, st, v) {
  const l = c.toLowerCase();
  if (c === '.') return;
  if (c !== l) v *= 1.25;
  if (l === 'k') {
    thump(t, 130, 44, 0.24, 0.3 * v);
    hitN(t, 0.02, 2500, 'lowpass', 0.05 * v);
  } else if (l === 's') {
    hitN(t, 0.13, 2100, 'bandpass', 0.16 * v, 0.6);
    thump(t, 230, 150, 0.08, 0.1 * v);
  } else if (l === 'h') hitN(t, 0.04, 8000, 'highpass', 0.045 * v);
  else if (l === 't') thump(t, 210, 120, 0.16, 0.17 * v);
  else if (l === 'r') for (let i = 0; i < 4; i++) hitN(t + (i * st) / 4, 0.05, 2300, 'bandpass', (0.05 + i * 0.022) * v, 0.6);
}
function musTick() {
  const T = mus === 'fight' ? TUNE[(lvl && lvl.id) || 1] || TUNE[1] : TUNE[mus];
  if (!T || !ac || ac.state !== 'running' || s.nomusic || s.mute || document.hidden) {
    mNext = 0;
    return;
  }
  const inB = mus === 'fight' && B,
    boss = inB && B.en.some(e => e.E.boss || e.E.hero),
    st = 30 / (T.bpm * (boss ? 1.1 : 1));
  // a hangulat lassan követi a csatát, hogy ne ugráljon
  const want = !inB ? 0.6 : paused ? 0 : B.en.length ? Math.min(1, 0.72 + B.en.length * 0.02) : 0.15;
  mHeat += (want - mHeat) * 0.12;
  if (mNext < ac.currentTime) mNext = ac.currentTime + 0.05;
  const vol = paused ? 0.4 : 1;
  while (mNext < ac.currentTime + 0.3) {
    const t = mNext,
      i = mStep % 64,
      bar = i >> 3,
      e = i % 8,
      c = T.cho[bar],
      sec = Math.floor(mStep / 64) % 4,
      hot = mHeat > 0.45,
      root = c[0] + 36;
    // basszus: nyolcados lüktetés harcban, kettő-négy nyugalomban
    if (e % 4 === 0) note(t, root, st * 1.9, 0.13 * vol, 'triangle', 0);
    else if (e % 4 === 2) note(t, root + 7, st * 1.4, 0.085 * vol, 'triangle', 0);
    else if (hot && T.dr !== 'march') note(t, root + (T.dr === 'heavy' ? 0 : 12), st * 0.8, 0.05 * vol, 'triangle', 0);
    // pengetett kíséret
    if (e % 2 === 1 || !hot) {
      const q = c[[0, 1, 2, 1, 0, 2, 1, 2][e]] + 60;
      note(t, q, st * 1.1, 0.026 * vol, 'triangle', 0, 0.006, 1);
    }
    // szőnyeg ütemenként
    if (e === 0) for (const q of c) note(t, q + 48, st * 7.8, (hot ? 0.012 : 0.016) * vol, 'sawtooth', 700, 0.25);
    if (hot) drumHit(T.drum[mStep % 16], t, st, vol * (0.55 + mHeat * 0.5));
    else if (e % 4 === 0) drumHit('h', t, st, vol * 0.6);
    if (boss && e % 2 === 0) drumHit('t', t, st, vol);
    // dallam: a harmadik körben pihen
    const n = T.lead[i];
    if (n && sec !== 2) {
      const d = n[1] * st * 0.96;
      if (hot && sec !== 1) {
        note(t, n[0] - 12, d, 0.03 * vol, 'sawtooth', 1900, 0.025, 1);
        note(t, n[0] - 12, d, 0.024 * vol, 'sawtooth', 1500, 0.025, 0, 9);
        note(t, n[0], d, 0.022 * vol, 'triangle', 0, 0.02);
      } else {
        note(t, n[0], d, 0.042 * vol, 'sine', 0, 0.03, 1);
        note(t, n[0] + 12, d * 0.7, 0.008 * vol, 'triangle', 0, 0.02);
      }
    }
    if (hot && i === 0 && sec === 0) hitN(t, 1.1, 6000, 'highpass', 0.05 * vol);
    mStep++;
    mNext += st;
  }
}
