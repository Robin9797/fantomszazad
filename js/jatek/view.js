// ===== MEGJELENÍTÉS: kamera, figurák mozgása, effektek =====
'use strict';
const $ = q => document.querySelector(q),
  cv = $('#gl'),
  g = cv.getContext('2d'),
  app = $('#app'),
  TAU = Math.PI * 2,
  INK = '#2a1712';
let vw = 1,
  vh = 1,
  dpr = 1,
  rotd = false,
  RES = 1,
  lvl = null,
  B = null,
  time = 0,
  paused = false,
  speed = 1,
  slow = 0,
  scene = 'title';
// nagy képernyőn (táblagép, számítógép) ennyiszeresre nagyítva látszik az egész játék; telefonon 1
let uiK = 1;
const loc = e => (rotd ? [e.clientY / uiK, (innerWidth - e.clientX) / uiK] : [e.clientX / uiK, e.clientY / uiK]),
  rnd = a => (Math.random() - 0.5) * 2 * a,
  pickR = a => a[Math.floor(Math.random() * a.length)];
// ---- kamera ---- u: képpont / pályaegység
const cam = { x: 0, z: 0, u: 34, tx: 0, tz: 0, tu: 34, vx: 0, vz: 0, sh: 0, hold: 0 };
let uMin = 20,
  uMax = 60,
  uDef = 34;
const sx = x => vw / 2 + (x - cam.x) * cam.u,
  sy = (z, y) => vh / 2 + (z - cam.z - (y || 0)) * cam.u,
  ground = (x, y) => [(x - vw / 2) / cam.u + cam.x, (y - vh / 2) / cam.u + cam.z];
function clampCam(t) {
  const L = lvl;
  t.tu = Math.max(uMin, Math.min(uMax, t.tu));
  const a = Math.max(0, L.w - vw / 2 / t.tu),
    b = Math.max(0, L.h - vh / 2 / t.tu);
  t.tx = Math.max(-a, Math.min(a, t.tx));
  t.tz = Math.max(-b, Math.min(b, t.tz));
}
function look(x, z, u, now) {
  cam.tx = x;
  cam.tz = z;
  if (u) cam.tu = u;
  clampCam(cam);
  if (now) {
    cam.x = cam.tx;
    cam.z = cam.tz;
    cam.u = cam.tu;
  }
}
let qf = 1; // képminőség-szorzó: lassú készüléken magától csökken
const baseDpr = () => Math.min(vw * uiK > 1000 ? 1.5 : 2.5, devicePixelRatio || 1) * uiK;
function fit() {
  uMin = Math.max(vw / (lvl.w * 2), vh / (lvl.h * 2));
  uDef = Math.max(uMin, Math.min(vh / 11.2, 80));
  uMax = uDef * 1.7;
  const r = Math.min(1.7, Math.max(0.6, ((uDef * baseDpr()) / 100) * 1.2));
  // csak érdemi méretváltozásnál rajzol újra mindent: a Safari címsora ki-be csúszva is átméretez, és ez csata közben másodpercekre megállítaná a játékot
  if (!gnd || r > RES * 1.15 || r < RES * 0.7) {
    RES = r;
    cacheClear();
    gnd = null;
  }
}
function canvasSize() {
  dpr = Math.max(1, baseDpr() * qf);
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
}
// ---- a tényleg látható terület ---- a Claude iPhone-alkalmazása a felső sávja alá tolja az oldalt, de a teljes képernyő magasságát
// mondja be, így az alja (elforgatva a játék jobb széle) lelógna. Ilyenkor a sáv magasságát le kell vonni.
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none';
document.body.appendChild(probe);
const view = { cut: 0, top: 0, w: 0, h: 0 };
function barCut(ih, iw, sw, sh, top, ua) {
  const long = Math.max(sw, sh);
  if (!/iPhone/.test(ua) || ih <= iw || long < 780 || top > 0) return 0; // felső behúzással az oldal már maga kerüli ki a sávot
  if (/Safari\//.test(ua) && ih < long - 2) return 0; // rendes böngésző: ott jó a bemondott méret
  const bar = [852, 874, 912, 932, 956].includes(long) ? 116 : 101; // állapotsor + az alkalmazás gombsora
  return Math.max(0, Math.min(bar, ih - (long - bar)));
}
function viewSize() {
  view.top = probe.offsetHeight;
  view.cut = Math.round(barCut(innerHeight, innerWidth, screen.width, screen.height, view.top, navigator.userAgent));
  return [innerWidth, innerHeight - view.cut];
}
// változott-e a látható méret az utolsó elrendezés óta
const viewMoved = () => {
  const [w, h] = viewSize();
  return w !== view.w || h !== view.h;
};
function layout() {
  const [w, h] = viewSize();
  view.w = w;
  view.h = h;
  rotd = h > w;
  uiK = Math.max(1, Math.min(1.6, Math.min(w, h) / 600));
  vw = Math.ceil((rotd ? h : w) / uiK);
  vh = Math.ceil((rotd ? w : h) / uiK);
  app.style.width = vw + 'px';
  app.style.height = vh + 'px';
  app.className = rotd ? 'rot' : '';
  app.style.transform = uiK > 1 ? `scale(${uiK})${rotd ? ' rotate(90deg) translateY(-100%)' : ''}` : '';
  canvasSize();
  if (!lvl) return;
  fit();
  if (!gnd) world(lvl, 1);
  look(cam.tx, cam.tz, cam.tu, 1);
}
// ---- képkocka-sebesség ---- a kijelző frissítését követi (60, 90, 120 Hz). Ha a készülék nem bírja, előbb a képminőségből enged, és ha úgy sem megy, 60-ra áll.
let FK = 1,
  frT = [],
  perMs = 16.7,
  goal = 16.7,
  no120 = 0,
  upN = 0, // ennyi sima mérés óta vár a minőség emelésére
  upW = 3, // ennyi kell hozzá; ha az emelés után megint lassul, egyre többet vár
  upT = 99,
  fpsV = 0,
  fpsT = 0;
const rf = p => Math.random() < p * FK,
  mean = a => a.reduce((x, y) => x + y, 0) / a.length;
function watchSpeed(ms) {
  if (ms > 200 || ms < 2) return;
  frT.push(ms);
  if (frT.length < 90) return;
  const a = frT.slice().sort((x, y) => x - y),
    m = mean(a.slice(0, 81)),
    q = a[9];
  frT = [];
  perMs = Math.min(perMs, Math.max(6.5, q));
  const cap = s.fps ? 1000 / s.fps : 0;
  goal = Math.max(cap, no120 ? 16.7 : perMs < 12 ? perMs : 16.7);
  upT++;
  if (m < goal * 1.3) {
    // újra sima: a korábban levett felbontás lépésenként visszajön
    if (qf < 1 && m < goal * 1.12 && ++upN >= upW) {
      upN = upT = 0;
      qf = qf > 0.86 ? 1 : qf / 0.86;
      canvasSize();
      render(0);
    }
    return;
  }
  upN = 0;
  if (upT < 3) upW = Math.min(60, upW * 3);
  if (goal < 12) {
    if (qf > 0.74) qf = Math.max(0.72, qf * 0.88);
    else {
      no120 = 1;
      qf = 1;
    }
    canvasSize();
    render(0); // az átméretezés törli a vásznat
  } else if (m > 25 && qf > 0.5) {
    qf *= 0.85;
    canvasSize();
    render(0);
  }
}
// kirakott képkockaszám (Beállításokban kapcsolható)
function showFps(n) {
  fpsT = fpsT || n;
  fpsV++;
  if (n - fpsT < 500) return;
  const e = $('#fps');
  e.hidden = !s.showfps;
  if (s.showfps) e.textContent = Math.round((fpsV * 1000) / (n - fpsT)) + ' fps';
  fpsV = 0;
  fpsT = n;
}
let sceneMs = 9;
const sceneGap = () => (sceneMs < 5 ? 0 : sceneMs < 10 ? 1 / 62 : 1 / 40),
  timed = f => {
    const t = performance.now();
    f();
    sceneMs += (performance.now() - t - sceneMs) * 0.1;
  }; // menüháttér: ha könnyű, teljes sebességgel fut
// ---- pálya előre kirajzolva ----
let gnd = null,
  deco = [],
  GK = 80,
  statics = [],
  river = null,
  bridges = [],
  wires = [],
  flock = [],
  mills = [],
  houses = [],
  clouds = [],
  bugs = [],
  pumps = [],
  flares = [],
  weeds = [],
  lamps = [],
  birds = null;
function world(L, force) {
  if (lvl === L && gnd && !force) return;
  lvl = L;
  fit();
  const T = MAP.THEMES[L.theme],
    c = document.createElement('canvas');
  if (gnd) gnd.width = 0; // az előző pálya talaja azonnal felszabadul (a Safari különben sokáig őrzi)
  GK = Math.min(90, Math.max(60, uDef * baseDpr()));
  c.width = L.w * 2 * GK;
  c.height = L.h * 2 * GK;
  const r = MAP.ground(c.getContext('2d'), L, T, L.paths.map(S.smooth), GK);
  gnd = c;
  deco = MAP.decor(L, T, r.free, RES);
  bridges = r.bridges || [];
  river = L.river ? S.smooth(L.river) : null;
  wires = MAP.wires(L);
  mills = L.props.filter(p => p[0] === 'mill');
  houses = L.props.filter(p => p[0] === 'house');
  pumps = L.props.filter(p => p[0] === 'pumpj');
  lamps = L.props.filter(p => p[0] === 'lamp');
  flares = L.props.filter(p => p[0] === 'flare');
  weeds = L.theme === 'sand' ? [0, 1, 2, 3].map(i => ({ x: rnd(L.w), z: rnd(L.h * 0.8), v: 1.2 + Math.random(), i })) : [];
  flock = (L.sheep || []).map((q, i) => ({ x: q[0], z: q[1], x0: q[0], z0: q[1], a: 0, t: i * 1.7, mv: 0, hop: 0, w: 0, i }));
  clouds = [0, 1, 2].map(i => ({ x: -L.w + i * L.w * 0.8, z: -L.h * 0.6 + i * 5.5, s: 3 + i * 0.7 }));
  bugs =
    L.bugs === 0
      ? []
      : [0, 1, 2, 3, 4].map(i => ({
          x: rnd(L.w * 0.7),
          z: rnd(L.h * 0.6),
          p: i * 2,
          c: ['#fff', '#ffd84a', '#f08ab0', '#8fd8ff', '#ffb060'][i]
        }));
  birds = null;
  const ends = L.paths.map(p => p[0]),
    base = L.paths[0][L.paths[0].length - 1];
  statics = ends.map(p => ({ x: -L.w + 1.35, z: p[1] - 1.25, s: MAP.sprite(MAP.gateFoe, [175, 160, 90, 40], RES) }));
  if (G2.on) {
    const q = gnd.getContext('2d');
    q.save();
    q.scale(GK / 100, GK / 100);
    q.translate(L.w * 100, L.h * 100);
    for (const d of deco) castTo(q, d.s, d.x * 100, d.z * 100, d.sc || 1, 0.34);
    q.restore();
  }
  statics.push({ x: base[0] - 3.3, z: base[1] - 0.15, zs: base[1] - 0.9, s: MAP.sprite(MAP.hq, [150, 180, 150, 65], RES) });
  HQ.x = base[0] - 3.1;
  HQ.z = base[1] - 0.3;
}
const HQ = { x: 0, z: 0, id: -1 };
const CSH = new Map(); // figura -> az előző képkockája (ebből készül az árnyéka)
function castAll() {
  for (const o of statics) cast(o.s, sx(o.x), sy(o.z), 0.3, 0, o.zs ? 0.95 : 0.78);
  if (!B) return;
  for (const e of B.en) {
    const c = e.spr;
    if (c && e.E.kind !== 'air' && vis(e.x, e.z, 2)) cast(c, sx(e.x), sy(e.z), 0.3, e.sf);
  }
  for (const d of B.df) if (d.spr && !(d.dead > 0) && !(d.drop > 0) && vis(d.x, d.z, 2)) cast(d.spr, sx(d.x), sy(d.z), 0.3, d.sf);
  for (const t of B.tw) if (t.spr && vis(t.x, t.z, 2)) cast(t.spr, sx(t.x), sy(t.z), 0.3);
}
// vetett árnyék: a figura sziluettje jobbra hátra döntve
function castTo(q, o, x, y, k, al, f) {
  if (!o || !o.sh || !o.sh.width) return;
  q.globalAlpha = al;
  q.drawImage(o.sh, x - o.sl * k, y - o.st * k, o.sw * k, o.shh * k);
  q.globalAlpha = 1;
}
const cast = (o, x, y, al, f, sc) => castTo(g, o, x, y, (cam.u / 100) * (sc || 1), al || 0.3, f);
// ---- figurák képkockái ---- (egyszer rajzolja ki őket, utána csak másolja)
// CMAX: ennyi bájt kép lehet egyszerre a tárban (az iPhone a vásznak összméretét korlátozza); GENMS: egy képkockában ennyi ms-ig készülhet új kép
const CMAX = 135e6,
  GENMS = 2.5;
let cacheB = 0, // a tárolt képek mérete bájtban
  genMs = 0, // ebben a képkockában új képekre ment idő
  genOld = 0, // ugyanez az előző képkockában
  frNo = 0,
  trash = []; // kidobott képek: két képkockával később szabadulnak fel, mert addig még hivatkozhat rájuk valami
const LASTF = new Map(); // figura -> az utoljára kirajzolt képe
const cache = new Map(),
  BOX = {
    atow: [150, 250, 150, 60],
    plane: [195, 160, 175, 20],
    gen: [85, 150, 90, 20],
    raider: [90, 60, 90, 40],
    yeti: [185, 190, 130, 60],
    bul: [130, 205, 190, 45],
    cart: [135, 110, 110, 20],
    ctower: [70, 215, 75, 25],
    cannon: [75, 100, 110, 25],
    aval: [125, 110, 125, 35],
    man: [80, 130, 95, 24],
    lie: [150, 150, 95, 44],
    lieb: [182, 165, 100, 56], // Vipera: nagy haj, köpeny, szablya
    flm: [32, 32, 32, 32],
    oil: [120, 60, 120, 60],
    apc: [125, 150, 125, 20],
    big: [95, 150, 150, 30],
    bike: [75, 95, 75, 20],
    jeep: [100, 125, 100, 20],
    tank: [130, 165, 130, 20],
    drone: [60, 60, 60, 30],
    tow: [118, 168, 118, 56],
    tur: [88, 112, 88, 46],
    rail: [126, 104, 126, 60],
    misc: [90, 180, 90, 60],
    heli: [150, 115, 100, 25],
    misc2: [90, 90, 90, 90],
    tall: [90, 200, 100, 30]
  };
// who: a figura neve. Ha ebben a képkockában már készült új kép, a figura egy pillanatig az előző mozdulatát mutatja, így nem akad meg a játék.
function frameGet(id, who, box, res, kind, f) {
  let c = cache.get(id);
  if (!c) {
    const o = who && genMs > GENMS && LASTF.get(who);
    if (o && o.c.width) return o;
    const t = performance.now();
    c = MAP.sprite(f, BOX[box], res, kind);
    genMs += performance.now() - t;
    c.n = (c.c.width * c.c.height + (c.sh ? c.sh.width * c.sh.height : 0)) * 4;
    cacheB += c.n;
    cache.set(id, c);
    if (cacheB > CMAX) cacheTrim();
  }
  c.u = frNo;
  if (who) LASTF.set(who, c);
  return c;
}
const frameOf = (id, box, f, who) => frameGet(id, who, box, RES, box, f);
function cacheDrop(id) {
  const c = cache.get(id);
  if (!c) return;
  cache.delete(id);
  cacheB -= c.n;
  trash.push([frNo, c]);
}
// a legrégebben használt képek mennek
function cacheTrim() {
  for (const [id] of [...cache].sort((a, b) => (a[1].u || 0) - (b[1].u || 0))) {
    if (cacheB < CMAX * 0.8) break;
    cacheDrop(id);
  }
}
function cacheClear() {
  for (const id of [...cache.keys()]) cacheDrop(id);
  LASTF.clear();
}
function cacheTick() {
  frNo++;
  genOld = genMs;
  genMs = 0;
  while (trash.length && trash[0][0] < frNo - 2) {
    const c = trash.shift()[1];
    c.c.width = 0;
    if (c.sh) c.sh.width = 0;
  }
}
const put = (c, x, y, flip, r, k, sc) => {
  const u = (cam.u / 100) * (sc || 1);
  g.save();
  g.translate(x, y);
  if (r) g.rotate(r);
  g.scale(flip ? -u : u, u * (k || 1));
  g.drawImage(c.c, -c.l, -c.t, c.w, c.h);
  g.restore();
};
const VEH = {
  myt1: 'tank',
  myt2: 'tank',
  myt3: 'tank',
  myt4: 'tank',
  bike: 'bike',
  jeep: 'jeep',
  tank: 'tank',
  apc: 'apc',
  plane: 'plane',
  cargo: 'plane',
  gen: 'gen'
};
// st: { w: megtett út, a: támadás óta eltelt idő, m: közelharc, d: halál 0..1 }
const bx = k =>
  k === 'yeti' ? 'yeti' : k === 'buldo2' ? 'bul' : k === 'hero' || k === 'viper' || k === 'bika' || k === 'szikra' || k === 'sniper' ? 'big' : 'man'; // hosszú fegyverekhez nagyobb képkeret
function pose(k, st) {
  {
    const w = AI.who(k);
    if (w) return AI.pose(w, st);
  }
  if (VEH[k]) {
    const n = Math.floor((((st.w * (VEH[k] === 'tank' ? 7 : 6)) % TAU) / TAU) * 8 + 8) % 8,
      a = st.a < 0.12 ? 1 : st.a < 0.22 ? 2 : st.a < 0.34 ? 3 : 0;
    return frameOf(k + n + '_' + a, VEH[k], () => DR.UNIT[k]({ w: (n / 8) * TAU, a: a ? [0, 0.08, 0.22, 0.38][a] : 0, t: n * 0.056 }), k);
  }
  if (k === 'heli') {
    const n = Math.floor(time * 24 + (st.i || 0)) % 6,
      a = st.a < 0.2 ? 1 : 0;
    return frameOf(k + n + a, 'heli', () => DR.UNIT.heli({ t: 1 + n * 0.35, a: a ? 0.05 : 0 }), k);
  }
  if (k === 'raider') {
    const n = Math.floor(time * 24 + (st.i || 0)) % 6;
    return frameOf(k + n, 'raider', () => DR.UNIT.raider({ t: 1 + n * 0.045 }), k);
  }
  if (k === 'drone' || k === 'ally') {
    const n = Math.floor(time * 24 + (st.i || 0)) % 6;
    return frameOf(k + n, 'drone', () => DR.UNIT[k]({ t: 0.1 + n * 0.45 }), k);
  }
  if (st.d !== undefined) {
    const n = Math.min(13, Math.floor(st.d * 14));
    return frameOf(k + 'd' + n, k === 'viper' ? 'lieb' : bx(k) === 'man' ? 'lie' : bx(k), () => DR.UNIT[k]({ d: n / 13, t: 1 }), k);
  }
  if (st.u !== undefined) {
    const n = Math.min(4, Math.floor(st.u * 5));
    return frameOf(k + 'u' + n, bx(k), () => DR.UNIT[k]({ u: (n + 1) / 5, t: 1 + n * 0.1 }), k);
  }
  const T = st.m ? 0.42 : 0.26;
  if (st.a < T) {
    const n = Math.floor((st.a / T) * 7);
    return frameOf(k + (st.m ? 'm' : 's') + n, bx(k), () => DR.UNIT[k]({ a: (n + 0.5) / 7, m: st.m, t: 1 + n * 0.06 }), k);
  }
  if (st.mv) {
    const n = Math.floor((((st.w * 11) % TAU) / TAU) * 14 + 14) % 14;
    return frameOf(k + 'w' + n, bx(k), () => DR.UNIT[k]({ w: (n / 14) * TAU, t: 1 + (n / 14) * 0.698 }), k);
  }
  const q = (time + (st.i || 0) * 0.7) % 4.2,
    n = q > 4.05 ? 99 : Math.floor((q / 4.2) * 28) % 14;
  return frameOf(k + 'i' + n, bx(k), () => DR.UNIT[k]({ t: n === 99 ? 3.02 : (n / 14) * 2.09 }), k);
}
const shad = (x, y, a, al) => {
  g.fillStyle = `rgba(42,23,18,${al || 0.3})`;
  g.beginPath();
  g.ellipse(x, y, a * cam.u, a * 0.34 * cam.u, 0, 0, TAU);
  g.fill();
};
const flash = f => {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.55;
  f();
  g.restore();
};
function live(x, y, f, k) {
  g.save();
  g.translate(x, y);
  const u = (cam.u / 100) * (k || 1);
  g.scale(u, u);
  f();
  g.restore();
} // közvetlen rajz a vászonra
// ---- effektek ----
let P = [],
  tracers = [],
  decals = [],
  corpses = [],
  floats = [],
  rings = [],
  flying = [],
  jets = [],
  says = [];
let bolts = [],
  flashT = 0,
  wxA = 0,
  wxK = null;
function clearFx() {
  bolts = [];
  flashT = 0;
  wxA = 0;
  wxK = null;
  P = [];
  coinF = [];
  tracers = [];
  decals = [];
  corpses = [];
  floats = [];
  rings = [];
  flying = [];
  jets = [];
  says = [];
}
// t: típus, y: magasság, v*: sebesség, g: súly, l: élettartam, s0-s1: méret
const pt = (t, x, z, y, o) => {
  if (P.length < 520)
    P.push({
      t,
      x,
      z,
      y,
      vx: 0,
      vz: 0,
      vy: 0,
      g: 0,
      l: 0.5,
      s0: 0.2,
      s1: 0.3,
      c: '#fff',
      r: Math.random() * 6,
      ...o,
      m: (o && o.l) || 0.5
    });
};
const puff = (x, z, y, n, s, c, l) => {
  for (let i = 0; i < n; i++)
    pt('puff', x + rnd(s * 0.4), z + rnd(s * 0.2), y + Math.random() * s * 0.3, {
      vx: rnd(s * 0.9),
      vz: rnd(s * 0.35),
      vy: 0.3 + Math.random() * 0.8,
      l: (l || 0.6) * (0.6 + Math.random() * 0.7),
      s0: s * (0.18 + Math.random() * 0.1),
      s1: s * 0.04,
      c
    });
};
const bits = (x, z, y, n, c, v, s) => {
  for (let i = 0; i < n; i++)
    pt('bit', x, z, y, {
      vx: rnd(v || 3),
      vz: rnd((v || 3) * 0.5),
      vy: 1.5 + Math.random() * (v || 3),
      g: 11,
      l: 0.4 + Math.random() * 0.4,
      s0: (s || 0.09) * (0.6 + Math.random()),
      s1: 0.03,
      c: Array.isArray(c) ? pickR(c) : c
    });
};
const spark = (x, z, y) => {
  pt('star', x, z, y, { l: 0.09, s0: 0.13, s1: 0.22, c: '#fff6c0' });
};
const word = (x, z, y, t, c, s) => floats.push({ w: 1, x, z, y, t, c, s: s || 0.5, l: 0.75, m: 0.75, r: rnd(0.22) }),
  num = (x, z, y, t, c) => floats.push({ x, z, y, t, c, s: 0.36, l: 0.9, m: 0.9, r: 0 });
function boom(x, z, y, r, big) {
  pt('blast', x, z, y + r * 0.25, { l: 0.34, s0: r * 0.55, s1: r * 1.05 });
  if (G2.on) {
    pt('shock', x, z, y < 0.5 ? 0.04 : y, { l: big ? 0.42 : 0.3, s0: r * 0.5, s1: r * (big ? 2.5 : 1.9) });
    if (big)
      for (let i = 0; i < 6; i++) pt('ember', x, z, y + 0.3, { vx: rnd(3.4), vz: rnd(1.6), vy: 2.6 + Math.random() * 2.4, g: 8, l: 0.9, s0: 0.09, s1: 0.03 });
  }
  puff(x, z, y + r * 0.2, big ? 12 : 8, r * 1.35, '#8f7f76', 0.8);
  puff(x, z, y, 5, r, '#e8d8b0', 0.5);
  bits(x, z, y + 0.1, big ? 14 : 8, ['#7a5232', '#5b3c24', '#ffb02e'], 3.5 + r, 0.11);
  if (y < 0.5) {
    decals.push({ x, z, r: r * 0.8, l: 9, s: Math.random() * 6 });
    if (decals.length > 26) decals.shift();
  }
  cam.sh = Math.max(cam.sh, big ? 0.16 : 0.07);
  if (big || Math.random() < 0.22) word(x, z, y + r * 0.9, pickR(D.TALK.bang), '#ffd23a', big ? 0.62 : 0.46);
}
const say = (o, t, l) => {
  says = says.filter(q => q.o !== o);
  says.push({ o, t, l: l || 2.6, m: l || 2.6 });
};
const coin = (x, z, n) => {
  for (let i = 0; i < Math.min(5, 1 + n / 8); i++)
    pt('coin', x + rnd(0.2), z + rnd(0.1), 0.5, { vx: rnd(1.1), vy: 3 + Math.random() * 1.5, g: 9, l: 0.7, s0: 0.13, s1: 0.13 });
  num(x, z, 1.25, '+' + n, '#ffe25a');
  // néhány érme berepül a pénztárba
  if (G2.on) for (let i = 0; i < Math.min(3, 1 + n / 12) && coinF.length < 16; i++) coinF.push({ x: sx(x), y: sy(z, 0.6), t: -0.35 - i * 0.07, b: rnd(60) });
};
// a pénztárba repülő érmék, képernyő-koordinátában
let coinF = [],
  coinTo = null;
function drawCoinF(dt) {
  if (!coinF.length) return;
  if (!coinTo || time - coinTo[2] > 2) {
    const c = $('#csi').getBoundingClientRect(),
      a = cv.getBoundingClientRect(),
      r = $('#app').classList.contains('rot');
    coinTo = (r ? [c.top + c.height / 2 - a.top, a.right - c.left - c.width / 2] : [c.left + c.width / 2 - a.left, c.top + c.height / 2 - a.top]).map(q => q / uiK).concat(time);
  }
  const c = frameOf('coinfly', 'misc2', () => {
    DR.O(DR.E(0, 0, 13), '#ffc928', { w: 3.6, x: 4, y: 4, h: 0 });
    DR.F(DR.E(0, 0, 8), '#ffe778');
    DR.F('M-2 -5h4v10h-4Z', '#d98a12');
  });
  for (const q of coinF) {
    q.t += dt * 1.7;
    if (q.t < 0) continue;
    const k = q.t * q.t * (3 - 2 * q.t);
    put(c, q.x + (coinTo[0] - q.x) * k + Math.sin(k * 3.14) * q.b, q.y + (coinTo[1] - q.y) * k, 0, q.t * 5, 1, 0.8);
  }
  if (coinF.some(q => q.t >= 1)) {
    coinF = coinF.filter(q => q.t < 1);
    const b = $('#csi').parentElement;
    if (b.animate) b.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], 160);
  }
}
// a gépágyú csövének vége a rajzon
const muzzle = t => {
  if (AI.on && G2.on) {
    const q = AI.muz(t.l, t.a);
    return [t.x + q[0], t.z, q[1]];
  }
  if (G2.on) {
    const q = DR.MUZ('gun', t.l, t.a);
    return [t.x + q[0], t.z, q[1]];
  }
  const n = 44 + t.l * 5;
  return [t.x + Math.cos(t.a) * n * 0.0118, t.z, -(DR.TOP.gun(t.l) - 19 + Math.sin(t.a) * n * 0.71) / 100];
};
function events() {
  for (const e of B.ev) {
    const q = e.e,
      d = e.d;
    if (e.k === 'gun') {
      const t = e.t,
        m = muzzle(t),
        ty = q.E.kind === 'air' ? 1.5 : 0.4;
      t.kick = 1;
      pt('muz', ...m, { l: 0.07, s0: 0.24, s1: 0.3, r: Math.atan2(Math.sin(t.a) * 0.7, Math.cos(t.a)) });
      tracers.push({ a: m, b: [q.x + rnd(0.16), q.z, ty + rnd(0.14)], c: '#fff3a0', w: 3, l: 0.07, m: 0.07 });
      if (Math.random() < 0.5)
        pt('bit', t.x, t.z, 0.75, { vx: -Math.cos(t.a) * 1.5 + rnd(0.5), vy: 2.2, g: 9, l: 0.5, s0: 0.05, s1: 0.05, c: '#ffc928' });
      if (Math.random() < 0.5) spark(q.x + rnd(0.15), q.z, ty);
      snd('gun');
    } else if (e.k === 'shot') {
      const s = q.x < d.x ? -1 : 1,
        h = d.kind === 'hero',
        gn = h ? DR.LOOK.hero.gun : '',
        m = [d.x + s * (h ? ((GUNX[gn] || 0.72) * (DR.LOOK.hero.big || 1.2)) / 1.22 : 0.42), d.z, h ? 0.36 : 0.28];
      d.mel = 0;
      if (gn === 'flameg') {
        for (let i = 0; i < 4; i++)
          pt('fire', m[0], m[1], m[2], {
            vx: (q.x - m[0]) * 2.4 + rnd(0.4),
            vz: (q.z - m[1]) * 2.4,
            vy: rnd(0.3),
            l: 0.4,
            s0: 0.12,
            s1: 0.26
          });
        snd('flame');
        continue;
      }
      if (gn === 'taser' || gn === 'glove' || gn === 'storm') {
        arc([m[0], m[1], m[2]], [q.x, q.z, q.E.kind === 'air' ? 1.5 : 0.45], 0.8);
        spark(q.x, q.z, 0.45);
        snd('zap');
        continue;
      }
      pt('muz', ...m, { l: 0.06, s0: h ? 0.2 : 0.14, s1: h ? 0.26 : 0.18, r: s < 0 ? 3.14 : 0 });
      tracers.push({ a: m, b: [q.x + rnd(0.1), q.z, q.E.kind === 'air' ? 1.5 : 0.4], c: '#fff3a0', w: h ? 3.4 : 2.2, l: 0.07, m: 0.07 });
      spark(q.x, q.z, q.E.kind === 'air' ? 1.5 : 0.42);
      snd(h ? 'hero' : 'rifle');
      d.mel = 0;
    } else if (e.k === 'melee') {
      d.mel = 1;
      spark((q.x + d.x) / 2, q.z, 0.5);
      snd('hit');
      if (Math.random() < 0.1) word((q.x + d.x) / 2, q.z, 1.1, pickR(D.TALK.punch), '#fff', 0.4);
    } else if (e.k === 'ehit' || e.k === 'eshot') {
      q.mel = e.k === 'ehit' && q.E.kind === 'inf' ? 1 : 0;
      if (e.k === 'ehit' && !e.big) {
        spark(d.x, d.z, 0.5);
        snd('hit');
      } else {
        const s = d.x < q.x ? -1 : 1,
          bg = q.k === 'tank',
          m = [
            q.x + s * (bg ? 1.02 : q.E.boss ? 1.05 : 0.5),
            q.z,
            bg ? 0.85 : q.E.boss ? (air2(q) ? 1.1 : 1.2) : q.k === 'heli' || q.k === 'raider' ? 1.35 : 0.98
          ];
        pt('muz', ...m, { l: 0.09, s0: bg || q.E.boss ? 0.45 : 0.2, s1: bg || q.E.boss ? 0.55 : 0.26, r: s < 0 ? 3.14 : 0 });
        tracers.push({ a: m, b: [d.x, d.z, 0.4], c: '#ffb08a', w: bg ? 5 : 2.6, l: 0.08, m: 0.08 });
        if (e.big) {
          boom(d.x, d.z, 0, 0.6);
          snd('boom');
        } else snd('rifle');
      }
    } else if (e.k === 'launch') {
      e.t.kick = 1.6;
      e.t.lt = 0;
      puff(e.t.x - Math.cos(e.t.a) * 0.5, e.t.z, 0.7, 6, 0.8, '#efe6d2', 0.6);
      snd('launch');
    } else if (e.k === 'tshot') {
      const f = q.x < d.x ? -1 : 1,
        m = [d.x + f * [0.86, 1.05, 1.15, 1.26][d.lv - 1] * 0.9, d.z, [0.5, 0.62, 0.72, 0.84][d.lv - 1] * 0.9];
      pt('muz', ...m, { l: 0.1, s0: 0.4, s1: 0.5, r: f < 0 ? 3.14 : 0 });
      tracers.push({ a: m, b: [q.x, q.z, 0.35], c: '#ffd08a', w: 5, l: 0.08, m: 0.08 });
      boom(q.x, q.z, 0.1, e.r * 0.6);
      puff(...m, 3, 0.5, '#e8e2d6', 0.4);
      snd('launch');
    } else if (e.k === 'mlay') {
      const t = e.t;
      t.kick = 1;
      const mz = G2.on && DR.MUZ('mine', t.l, t.a),
        h = mz ? mz[1] : -(DR.TOP.mine(t.l) - 20) / 100,
        dx = mz ? mz[0] : Math.cos(t.a) * 0.4;
      flying.push({
        k: 'mine',
        x0: t.x + dx,
        z0: t.z,
        y0: h,
        x: e.m.x,
        z: e.m.z,
        h: 1.3,
        t: 0,
        m: 0.7,
        f: () => {
          e.m.on = 1;
          puff(e.m.x, e.m.z, 0.1, 4, 0.4, '#e8d8b0', 0.4);
        }
      });
      puff(t.x + dx, t.z, h, 3, 0.5, '#e8e2d6', 0.4);
      snd('gren');
    } else if (e.k === 'march') {
      puff(e.x, e.z + 0.2, 0.1, 7, 0.7, '#e8d8b0', 0.6);
      word(e.x - 0.6, e.z, 1.7, 'INDULÁS!', '#c8f07a', 0.42);
      snd('dash');
    } else if (e.k === 'boom') {
      boom(e.x, e.z, e.y || 0, e.r * 0.85, e.big);
      snd('boom');
    } else if (e.k === 'die') {
      coin(q.x, q.z, q.pay || q.E.bounty);
      count('kills', 1);
      snd('coin');
      if (q.k === 'plane') count('planes', 1);
      if (q.k === 'cargo') toast(B.esc ? `<b>Lelőtted!</b>Még ${B.esc} gép jár vissza.` : '<b>Lelőtted!</b>Tiszta az ég, több gép nem jön vissza.');
      if (q.k === 'yeti') count('yetis', 1);
      if (q.k === 'buldo2') {
        count('final', 1);
        say(HQ, 'Buldó megadta magát!', 4);
        later(0.9, () => talk('end5'));
      } else if (q.E.hero) {
        s.duel.w++;
        count('duels', 1);
        say(HQ, 'Vipera kiütve! Nahát, a kötés alatt ép a szeme.');
        later(0.6, () => talk('viperEnd'));
      }
      if (q.E.kind === 'inf') {
        corpses.push({ k: lookE(q), x: q.x, z: q.z, f: Math.cos(q.a) < -0.1, t: 0 });
        if (G2.on && P.length < 260) pt('soul', q.x, q.z, 0.5, { vy: 0.75, l: 1.5, s0: 0.3, s1: 0.3 });
      }
      else {
        const big = q.k === 'tank' || q.k === 'plane' || q.k === 'cargo' || q.k === 'gen' || q.E.boss;
        boom(q.x, q.z, q.E.kind === 'air' ? 1.3 : 0.1, big ? 1.5 : 0.8, big);
        snd('boom');
        bits(q.x, q.z, q.E.kind === 'air' ? 1.4 : 0.5, big ? 16 : 8, ['#5a6472', '#d23a2a', '#39404b', '#ffc928'], 4.5, 0.15);
        if (q.E.boss)
          for (let i = 1; i < 6; i++)
            later(i * 0.22, () => {
              boom(q.x + rnd(1.1), q.z + rnd(0.5), rnd(0.5) + 0.6, 1.1, 1);
              snd('boom');
            });
      }
    } else if (e.k === 'fall' && d.kind === 'tank') {
      boom(d.x, d.z, 0.3, 1.3, 1);
      bits(d.x, d.z, 0.5, 16, ['#5d7426', '#39404b', '#ffe25a'], 5, 0.13);
      puff(d.x, d.z, 0.6, 10, 1.3, '#4a4048', 1);
      snd('boom');
    } else if (e.k === 'fall') {
      corpses.push({ k: look2(d), x: d.x, z: d.z, f: Math.cos(d.a) < 0, t: 0 });
      if (G2.on && P.length < 260) pt('soul', d.x, d.z, 0.5, { vy: 0.75, l: 1.5, s0: 0.3, s1: 0.3 });
      if (d.kind === 'hero') {
        toast(`${D.HEROES[s.hero].short} megsérült, ${d.deadM} mp múlva visszatér.`);
      }
    } else if (e.k === 'revive') {
      if (d.kind === 'hero') {
        puff(d.x, d.z, 0, 8, 0.9, '#efe6d2', 0.6);
        say(d, 'Na, hol tartottunk?');
      } else d.t.door = 0.8;
    } else if (e.k === 'leave') puff(d.x, d.z, 0.3, 7, 0.8, '#efe6d2', 0.6);
    else if (e.k === 'leak') {
      num(q.x, q.z, 1.5, '−' + q.E.lives, '#ff6a4a');
      cam.sh = 0.25;
      snd('no');
      hurtHud();
      if (Math.random() < 0.6) say(HQ, pickR(D.TALK.leak));
      puff(q.x, q.z, 0.2, 6, 0.9, '#e8d8b0');
    } else if (e.k === 'build' || e.k === 'up') {
      const t = e.t;
      t.born = time;
      puff(t.x, t.z + 0.2, 0, 14, 1.5, '#e8d8b0', 0.7);
      if (e.k === 'up')
        for (let i = 0; i < 9; i++)
          pt('star', t.x + rnd(0.8), t.z, 0.4 + Math.random() * 1.3, {
            vy: 0.8,
            l: 0.6 + Math.random() * 0.4,
            s0: 0.14,
            s1: 0.02,
            c: '#ffe25a'
          });
      snd('build');
      if (e.k === 'up' && t.l === 4 && !t.cm) {
        t.cm = 1;
        count('maxed', 1);
      }
    } else if (e.k === 'sell') {
      puff(e.t.x, e.t.z, 0.2, 16, 1.5, '#e8d8b0', 0.7);
      bits(e.t.x, e.t.z, 0.5, 12, ['#a86f36', '#8d98a3', '#7f9b35'], 4, 0.14);
      snd('build');
    } else if (e.k === 'barrage') {
      snd('launch');
      e.sh.forEach((b, i) =>
        later(0.55 + i * 0.24, () => flying.push({ k: 'shell', x0: b.x + 1, z0: b.z, y0: 8, x: b.x, z: b.z, h: 0, t: 0, m: 0.42 }))
      );
    } else if (e.k === 'jet') {
      jets.push({ x: e.x, z: e.z, a: e.a, t: -1 });
      snd('jet');
      const jm = (e.n - 1) / 2;
      for (let i = 0; i < e.n; i++)
        later(0.55 + i * 0.1, () =>
          flying.push({
            k: 'bomb',
            x0: e.x + Math.cos(e.a) * (i - jm - 1) * 0.75,
            z0: e.z + Math.sin(e.a) * (i - jm - 1) * 0.75,
            y0: 3.4,
            x: e.x + Math.cos(e.a) * (i - jm) * 0.75,
            z: e.z + Math.sin(e.a) * (i - jm) * 0.75,
            h: 0,
            t: 0,
            m: 0.4
          })
        );
    } else if (e.k === 'snipe') {
      const s = q.x < d.x ? -1 : 1,
        y = q.E.kind === 'air' ? 1.5 : 0.5;
      d.mel = 0;
      tracers.push({ a: [d.x + s * 0.75, d.z, 0.38], b: [q.x, q.z, y], c: '#7ff2ff', w: 8, l: 0.32, m: 0.32 });
      pt('muz', d.x + s * 0.75, d.z, 0.38, { l: 0.12, s0: 0.5, s1: 0.6, r: s < 0 ? 3.14 : 0 });
      bits(q.x, q.z, y, 12, ['#7ff2ff', '#fff'], 4);
      snd('snipe');
      cam.sh = 0.1;
      say(d, pickR(D.TALK.snipe), 1.4);
    } else if (e.k === 'order')
      rings.push({ x: e.x, z: e.z, r: 0.6, c: '#4fe0f0', l: 0.5, m: 0.5 }, { x: e.x, z: e.z, r: 0.35, c: '#fff', l: 0.4, m: 0.4 });
    else if (e.k === 'gren') flying.push({ k: 'bomb', x0: d.x, z0: d.z, y0: 0.5, x: e.x, z: e.z, h: 1.3, t: 0, m: 0.5 });
    else if (e.k === 'dbomb') flying.push({ k: 'bomb', x0: d.x, z0: d.z, y0: d.y, x: e.x, z: e.z, h: 0, t: 0, m: 0.4 });
    else if (e.k === 'arty') flying.push({ k: 'shell', x0: e.x, z0: e.z, y0: 9, x: e.x, z: e.z, h: 0, t: 0, m: 0.9 });
    else if (e.k === 'over') {
      word(e.t.x, e.t.z, 1.5, 'PÖRÖG!', '#ff9a3a', 0.4);
      snd('combo');
    } else if (e.k === 'pulse') {
      rings.push({ x: e.t.x, z: e.t.z, r: e.t.S.range, c: '#7ff2ff', l: 0.6, m: 0.6 });
      snd('emp');
    } else if (e.k === 'viper') {
      q.t0 = time;
      snd('horn');
      if (!talk((lvl.dlg && lvl.dlg.viper) || (q.last ? 'viper2' : 'viper1'))) say(q, pickR(D.TALK.viper));
    } else if (e.k === 'bossin') {
      snd('duel');
      if (q.k === 'buldo2') {
        cam.sh = 0.4;
        later(1.3, () => {
          puff(q.x, q.z, 0.3, 14, 1.4, '#e8e2d6', 0.8);
          if (lvl.dlg && lvl.dlg.boss2) talk(lvl.dlg.boss2);
          else say(q, pickR(D.TALK.boss));
        });
      } else if (lvl.dlg && lvl.dlg.boss) talk(lvl.dlg.boss);
    } else if (e.k === 'planein') {
      snd('jet');
      toast('<b>Gép a kifutón!</b>Lődd le, mielőtt felszáll.');
      later(0.5, () => word(q.x + 1, q.z, 1.9, 'GÉP A KIFUTÓN!', '#ffd23a', 0.5));
    } else if (e.k === 'takeoff') {
      jets.push({ up: 1, x: q.x, z: q.z, t: 0 });
      snd('jet');
      toast(
        B.lastWave()
          ? '<b>Felszállt!</b>Mindjárt visszafordul, és elit katonákat dob!'
          : '<b>Felszállt!</b>Minden hullámban visszajön, egyre erősebb csapattal. A levegőben is lelőheted!'
      );
      hurtHud();
    } else if (e.k === 'airdrop') {
      snd('jet');
      word(q.x, q.z, 3, e.last ? 'ELITEK!' : 'UGRÁS!', e.last ? '#ff7a5a' : '#ffe25a', 0.6);
      if (e.last) toast('<b>Elit ejtőernyősök!</b>A felszállt gépek Buldó legjobbjait dobják le.');
    } else if (e.k === 'flyby') {
      jets.push({ fly: 1, x: e.x, z: e.z, t: -0.55 });
      snd('jet');
    } else if (e.k === 'stomp') {
      q.mel = 1;
      for (let i = 0; i < 2; i++)
        rings.push({ x: q.x, z: q.z, r: e.r * (1 - i * 0.3), c: ['#fff', '#8fd8f0'][i], l: 0.45 + i * 0.1, m: 0.45 + i * 0.1 });
      bits(q.x, q.z, 0.1, 16, lvl.theme === 'snow' ? ['#fff', '#cfe0ee'] : ['#7a5232', '#c79a4e'], 4.5, 0.12);
      word(q.x, q.z, 1.9, 'DOBB!', '#bfe8ff', 0.5);
      cam.sh = Math.max(cam.sh, 0.14);
      snd('heavy');
    } else if (e.k === 'hop') {
      q.hop = time;
      q.hx0 = e.x;
      q.hz0 = e.z;
      word(e.x, e.z, 1.4, 'HOPP!', '#fff', 0.4);
      puff(e.x, e.z, 0.1, 6, 0.7, '#ffffff', 0.5);
      snd('dash');
    } else if (e.k === 'carthit') {
      bits(q.x, q.z, 0.5, 10, ['#8f4a3a', '#3f6a8a', '#6a8a3a', '#a86a9a'], 4.5, 0.15);
      word(q.x, q.z, 1.3, 'CSATT!', '#ffe25a', 0.4);
      snd('hit');
      cam.sh = Math.max(cam.sh, 0.08);
    } else if (e.k === 'cartoff') puff(e.x, e.z, 0.3, 12, 1.2, '#e8d8b0', 0.7);
    else if (e.k === 'avalhit') {
      for (let i = 0; i < 3; i++) puff(e.x + rnd(1.2), e.z + rnd(0.8), 0.2 + i * 0.3, 14, 2.6, '#ffffff', 1.2);
      for (let i = 0; i < 34; i++)
        pt('flake', e.x + rnd(2), e.z + rnd(1.2), 0.4, {
          vx: rnd(3),
          vz: rnd(2),
          vy: 2 + Math.random() * 3,
          g: 7,
          l: 0.9,
          s0: 0.16,
          s1: 0.05,
          c: i % 3 ? '#fff' : '#cfe8f6'
        });
      decals.push({ x: e.x, z: e.z, r: e.r * 0.95, l: 7, s: 2, ice: 1 });
      word(e.x, e.z, 1.8, 'LAVINA!', '#e8fbff', 0.75);
      cam.sh = 0.4;
      snd('boom');
      snd('wash');
    } else if (e.k === 'lob') {
      snd('launch');
      puff(q.x, q.z, 0.9, 4, 0.6, '#e8e2d6', 0.5);
      flying.push({ k: 'bomb', x0: q.x, z0: q.z, y0: 1, x: e.x, z: e.z, h: 3, t: 0, m: 1.1, warn: 1.1 });
    } else if (e.k === 'eboom') {
      boom(e.x, e.z, 0, e.r * 0.75);
      snd('boom');
    } else if (e.k === 'para') {
      snd('jet');
      puff(q.x, q.z, 1.2, 5, 0.8, '#e8e2d6', 0.6);
    } else if (e.k === 'duel') {
      slow = 1.5;
      versus(q);
      focus(q.x, q.z, uDef * 1.35);
      snd('duel');
    } else if (e.k === 'wind') {
      q.wt = time;
      if (!(s.cnt.dodges > 1)) slow = 2.5;
      word(q.x, q.z, 1.55, '!', '#ff3a2a', 0.9);
      snd('warn');
      focus((q.x + d.x) / 2, q.z, 0);
    } else if (e.k === 'dodge') {
      d.spin = time;
      q.mel = 1;
      q.atk = 0;
      d.mel = 1;
      d.atk = 0;
      word(d.x, d.z, 1.4, 'KITÉRT!', '#7ff2ff', 0.5);
      say(d, pickR(D.TALK.dodge), 1.3);
      later(0.18, () => {
        bits(q.x, q.z, 0.6, 14, ['#fff', '#ffe25a'], 4.5);
        pt('blast', q.x, q.z, 0.6, { l: 0.25, s0: 0.3, s1: 0.7 });
        num(q.x, q.z, 1.6, 'Visszavágás!', '#ffe25a');
        snd('snipe');
        cam.sh = 0.12;
      });
      count('dodges', 1);
      slow = 0.35;
    } else if (e.k === 'heavy') {
      q.mel = 1;
      q.lunge = time;
      pt('slash', d.x, d.z, 0.55, { l: 0.28, s0: 0.7, s1: 1.1, r: q.x < d.x ? 0 : 3.14 });
      bits(d.x, d.z, 0.6, 10, ['#ff5a3a', '#ffb02e'], 4);
      num(d.x, d.z, 1.4, '−' + D.DUEL.hit, '#ff6a4a');
      cam.sh = 0.22;
      snd('heavy');
      if (d.hp > 0) say(d, pickR(D.TALK.ouch), 1.2);
      say(q, pickR(D.TALK[q.k + 'Hit']), 1.6);
    } else if (e.k === 'duelLost') {
      say(q, pickR(D.TALK[q.k + 'Win']), 2.4);
      if (q.k === 'viper') s.duel.l++;
    } else if (e.k === 'flee') {
      puff(q.x, q.z, 0.4, 22, 1.5, '#b8e09a', 1);
      word(q.x, q.z, 1.5, 'PUFF!', '#9ff06a', 0.55);
      coin(q.x, q.z, q.E.bounty);
      snd('launch');
      if (e.duel) {
        s.duel.w++;
        count('duels', 1);
      }
      later(0.5, () => {
        if (!talk('flee')) say(B.hero, 'Fuss csak!', 1.8);
      });
    } else if (e.k === 'lucky') {
      word(d.x, d.z, 1.4, 'NEM ADOM FEL!', '#ffe25a', 0.5);
      rings.push({ x: d.x, z: d.z, r: 1.3, c: '#ffe25a', l: 0.7, m: 0.7 });
      snd('combo');
    } else if (e.k === 'crit') {
      if (Math.random() < 0.3) word(q.x + rnd(0.3), q.z, 1.2, 'KRIT!', '#ffe25a', 0.3);
    } else if (e.k === 'tnt') {
      boom(e.x, e.z, 0.1, 2.1, 1);
      boom(e.x - 0.5, e.z + 0.2, 0.4, 1.2, 1);
      snd('boom');
      bits(e.x, e.z, 0.4, 16, ['#d23a2a', '#8f2230', '#a86f36'], 5, 0.15);
      if (e.n) {
        count('tnt', e.n);
        later(0.4, () => num(e.x, e.z, 1.4, e.n + ' találat!', '#fff'));
      }
    } else if (e.k === 'drop') {
      e.c.t0 = time;
      snd('jet');
    } else if (e.k === 'crate') {
      const c = e.c;
      bits(c.x, c.z, 0.4, 14, ['#a86f36', '#c89448', '#ffe25a'], 4, 0.13);
      for (let i = 0; i < 8; i++) pt('star', c.x + rnd(0.5), c.z, 0.5, { vy: 1.5, l: 0.7, s0: 0.16, s1: 0.03, c: '#ffe25a' });
      num(c.x, c.z, 1.2, e.t, '#ffe25a');
      snd('combo');
      count('crates', 1);
    } else if (e.k === 'perk') {
      if (!perkAsk(e.opts)) B.perk(e.opts[0]);
    } else if (e.k === 'perked') snd('combo');
    else if (e.k === 'arc') {
      if (AI.on && G2.on && e.src && e.src.S) {
        const o = AI.orb(e.src.l);
        e.pts[0] = [e.src.x + o[0], e.src.z, o[1]];
      } else if (G2.on && e.src && e.src.k === 'tesla' && e.src.l) e.pts[0] = [e.src.x, e.src.z, DR.MUZ('tesla', e.src.l)[1]];
      for (let i = 1; i < e.pts.length; i++) arc(e.pts[i - 1], e.pts[i], 1.2);
      for (let i = 1; i < e.pts.length; i++) spark(...e.pts[i]);
      if (e.src && e.src.k) {
        e.src.kick = 1;
        e.pts[0];
      }
      snd('tesla');
    } else if (e.k === 'flame') {
      const t = e.t,
        mz = G2.on && DR.MUZ('flame', t.l, t.a), // az új rajzon a tölcsér szájából indul
        r0 = 0.62,
        R = t.S.range;
      for (let i = 0; i < 4; i++) {
        const a = t.a + rnd(0.2),
          v = R * (1.5 + Math.random() * 0.6);
        pt('fire2', t.x + (mz ? mz[0] : Math.cos(t.a) * r0), t.z + (mz ? 0 : (Math.sin(t.a) * r0) / S.KZ), mz ? mz[1] : 0.52, {
          vx: Math.cos(a) * v,
          vz: (Math.sin(a) * v) / S.KZ,
          vy: (mz ? -0.9 : -0.55) + rnd(0.3),
          l: 0.5,
          s0: 0.1,
          s1: 0.42
        });
      }
      snd('flame');
    } else if (e.k === 'ice') {
      e.t.kick = 1;
      snd('ice');
      puff(e.t.x + Math.cos(e.t.a) * 0.5, e.t.z, 0.6, 3, 0.5, '#e8fbff', 0.35);
    } else if (e.k === 'frost') {
      const y = e.y || 0.1;
      for (let i = 0; i < 12; i++)
        pt('flake', e.x + rnd(0.2), e.z, y + 0.2, {
          vx: rnd(2.4),
          vz: rnd(1.4),
          vy: 1 + Math.random() * 1.5,
          g: 5,
          l: 0.55,
          s0: 0.11,
          s1: 0.04,
          c: i % 2 ? '#fff' : '#bff0fa'
        });
      rings.push({ x: e.x, z: e.z, r: e.r, c: '#bff0fa', l: 0.4, m: 0.4 });
      if (e.y < 1) decals.push({ x: e.x, z: e.z, r: e.r * 0.8, l: 3, s: Math.random() * 6, ice: 1 });
      if (e.fz) word(e.x, e.z, 1.1, 'FAGY!', '#bff4ff', 0.34);
      snd('ice2');
    } else if (e.k === 'rail') {
      const t = e.t;
      t.kick = 1;
      const mz = G2.on && DR.MUZ('rail', t.l, t.a),
        y = mz ? mz[1] : -(DR.TOP.rail(t.l) - 24) / 100,
        a = mz ? [t.x + mz[0], t.z, y] : [t.x + Math.cos(t.a) * 0.75, t.z + (Math.sin(t.a) * 0.75) / S.KZ, y];
      tracers.push(
        { a, b: [e.x, e.z, 0.5], c: t.l > 3 ? '#ffb05a' : '#7ff2ff', w: e.big ? 15 : 10, l: 0.42, m: 0.42 },
        { a, b: [e.x, e.z, 0.5], c: '#ffffff', w: 7, l: 0.3, m: 0.3 }
      );
      pt('blast', a[0], a[1], y, { l: 0.2, s0: 0.2, s1: 0.5 });
      puff(t.x - Math.cos(t.a) * 0.5, t.z, 0.6, 5, 0.7, '#e8f4f8', 0.5);
      cam.sh = Math.max(cam.sh, 0.08);
      snd('rail');
    } else if (e.k === 'beam') {
      e.t.kick = 2.2;
      snd('beam');
    } else if (e.k === 'iced') {
      const t = e.t;
      snd('ice');
      for (let i = 0; i < 14; i++) pt('flake', t.x + rnd(0.6), t.z, 0.4 + Math.random(), { vx: rnd(1.6), vy: 1 + Math.random(), g: 3, l: 0.7, s0: 0.12, s1: 0.03, c: '#e8fbff' });
      if (!s.seen.wxIce) {
        s.seen.wxIce = 1;
        toast('<b>Befagyott egy tornyod!</b>Koppints rá párszor, és kiolvad.');
      }
    } else if (e.k === 'sur') {
      const Q = D.SURP[e.s];
      surBand(e.s);
      snd(Q.good ? 'combo' : e.s === 'shell' ? 'warn' : 'horn');
      if (e.s === 'thief') later(1, () => say(e.e, D.TALK.thief[0], 2.2));
      if (e.s === 'frost') {
        flashT = 0.2;
        cam.sh = 0.2;
      }
      if (e.s === 'rush') cam.sh = 0.25;
      if (e.s === 'help') snd('jet');
    } else if (e.k === 'thiefoff') {
      say(HQ, D.TALK.thiefOff[0], 2);
      puff(q.x, q.z, 0.2, 6, 0.9, '#ffe25a');
      snd('no');
    } else if (e.k === 'hailgot') {
      const y = hailY(e.c);
      boom(e.c.x, e.c.z, y, 0.9, 1);
      bits(e.c.x, e.c.z, y, 12, ['#39404b', '#ff8a3a', '#ffe25a'], 4.5, 0.13);
      num(e.c.x, e.c.z, y + 0.6, e.t, '#ffe25a');
      snd('boom');
      snd('coin');
    } else if (e.k === 'hailhit') {
      boom(e.x, e.z, 0.5, 1.6, 1);
      word(e.x, e.z, 1.8, 'BÉNULT!', '#ff8a5a', 0.5);
      cam.sh = 0.3;
      snd('boom');
      snd('heavy');
    } else if (e.k === 'phase') {
      cam.sh = 0.5;
      say(q, D.TALK.fortPhase[(e.n - 1) % D.TALK.fortPhase.length], 3);
      for (let i = 0; i < 4; i++) later(i * 0.16, () => boom(q.x + rnd(1.1), q.z + rnd(0.4), 0.6 + Math.random(), 0.9, 1));
      snd('horn');
      snd('boom');
    } else if (e.k === 'frostwave') {
      // jeges lökéshullám az erődből, és jégcsík minden eltalált toronyig
      for (let i = 0; i < 3; i++) rings.push({ x: q.x, z: q.z, r: e.r * (1 - i * 0.22), c: ['#ffffff', '#bff0fa', '#7fd0ea'][i], l: 0.7 + i * 0.12, m: 0.7 + i * 0.12 });
      for (const t of e.l)
        for (let i = 1; i < 9; i++)
          pt('flake', q.x + ((t.x - q.x) * i) / 9, q.z + ((t.z - q.z) * i) / 9, 1.3 - i * 0.05, { vx: rnd(0.7), vy: 0.5 + Math.random(), g: 2, l: 0.5 + i * 0.05, s0: 0.17, s1: 0.03, c: i % 2 ? '#fff' : '#bff0fa' });
      word(q.x, q.z, 2.6, 'FAGYASZT!', '#bff0fa', 0.6);
      if (!e.big && Math.random() < 0.45) say(q, pickR(D.TALK.fortFrost), 1.8);
      snd('ice');
      snd('ice2');
    } else if (e.k === 'crack' || e.k === 'thaw') {
      const t = e.t,
        all = e.k === 'thaw';
      t.ckT = time;
      snd(all ? 'combo' : 'crack');
      bits(t.x, t.z, 0.8, all ? 18 : 6, ['#ffffff', '#bff0fa', '#7fd0ea'], all ? 5 : 3, 0.12);
    } else if (e.k === 'weed') {
      bits(e.c.x, e.c.z, 0.4, 14, ['#a8743a', '#6b4422', '#e2b46a'], 4, 0.12);
      num(e.c.x, e.c.z, 1, e.t, '#ffe25a');
      snd('coin');
    } else if (e.k === 'amb') {
      if (Math.random() < 0.35) word(e.e.x + rnd(0.3), e.e.z, 1.2, 'MEGLEPI!', '#dff6ff', 0.3);
    } else if (e.k === 'charge') {
      arc([e.x, e.z, 0.5], [e.t.x, e.t.z, 1.35], 1.6);
      word(e.t.x, e.t.z, 1.9, 'FELTÖLTVE!', '#ffe25a', 0.34);
    } else if (e.k === 'spread') {
      for (let i = 0; i < 4; i++) pt('fire', e.o.x + rnd(0.3), e.o.z, 0.2, { vy: 1.4, l: 0.4, s0: 0.2, s1: 0.03 });
    } else if (e.k === 'weather') {
      wxStart(e.w);
    } else if (e.k === 'bolt') {
      flashT = 0.22;
      bolts.push({ x: e.x, z: e.z, cx: e.c.x, cz: e.c.z, l: 0.35, m: 0.35, s: Math.random() * 9 });
      boom(e.x, e.z, 0.1, 1.1, 1);
      snd('thunder');
      count('bolts', 1);
      cam.sh = 0.2;
      if (Math.random() < 0.5) say(B.hero, D.TALK.bolt[0], 1.6);
    } else if (e.k === 'gim') gimFx(e);
    else if (e.k === 'wash') {
      for (let i = 0; i < 26; i++)
        pt('flake', e.x + rnd(1.3), e.z + rnd(1), 0.2, {
          vx: rnd(1.5),
          vz: 1 + Math.random() * 2,
          vy: 2 + Math.random() * 2.5,
          g: 8,
          l: 0.7,
          s0: 0.16,
          s1: 0.05,
          c: i % 3 ? '#8fdcf0' : '#fff'
        });
      word(e.x, e.z, 1.2, 'CSOBB!', '#8fe8ff', 0.55);
      cam.sh = 0.16;
      snd('wash');
    } else if (e.k === 'oilfire') {
      boom(e.x, e.z, 0.1, 1.7, 1);
      snd('boom');
    } else if (e.k === 'slam') {
      d.mel = 1;
      d.atk = 0;
      for (let i = 0; i < 3; i++)
        rings.push({ x: d.x, z: d.z, r: e.r * (1 - i * 0.2), c: ['#fff6d0', '#ffc928', '#e8a040'][i], l: 0.5 + i * 0.1, m: 0.5 + i * 0.1 });
      bits(d.x, d.z, 0.1, 26, ['#7a5232', '#a8743a', '#c79a4e'], 5.5, 0.13);
      puff(d.x, d.z, 0, 12, 2, '#d8c8a8', 0.7);
      decals.push({ x: d.x, z: d.z, r: e.r * 0.7, l: 8, s: 3 });
      cam.sh = 0.3;
      word(d.x, d.z, 1.7, 'DÖNG!', '#ffd23a', 0.7);
      snd('boom');
      snd('heavy');
    } else if (e.k === 'mini') {
      e.t.born = time;
      puff(e.t.x, e.t.z, 0, 8, 0.9, '#e8d8b0', 0.5);
      snd('build');
    } else if (e.k === 'miniOff') {
      puff(e.t.x, e.t.z, 0.2, 9, 0.9, '#e8e2d6', 0.6);
      bits(e.t.x, e.t.z, 0.3, 8, ['#8d98a3', '#ffc928'], 3.5, 0.1);
    } else if (e.k === 'esnipe') {
      const s = d.x < q.x ? -1 : 1;
      tracers.push({ a: [q.x + s * 0.8, q.z, 0.32], b: [d.x, d.z, 0.45], c: '#ff6a5a', w: 3.4, l: 0.16, m: 0.16 });
      pt('muz', q.x + s * 0.8, q.z, 0.32, { l: 0.09, s0: 0.26, s1: 0.34, r: s < 0 ? 3.14 : 0 });
      snd('hero');
    } else if (e.k === 'heal') {
      for (let i = 0; i < 4; i++)
        pt('plus', q.x + rnd(0.3), q.z, 0.4 + Math.random() * 0.5, { vy: 0.9, l: 0.7, s0: 0.14, s1: 0.1, c: '#5fe06a' });
      snd('heal');
    } else if (e.k === 'dshot') {
      const s = q.x < d.x ? -1 : 1;
      tracers.push({
        a: [d.x + s * 0.1, d.z, d.y - 0.05],
        b: [q.x + rnd(0.1), q.z, q.E.kind === 'air' ? 1.5 : 0.4],
        c: '#8ffaff',
        w: 2.4,
        l: 0.07,
        m: 0.07
      });
      if (Math.random() < 0.5) spark(q.x, q.z, q.E.kind === 'air' ? 1.5 : 0.4);
      snd('zap');
    } else if (e.k === 'bossfire') {
      q.bf = 0;
      say(q, pickR(D.TALK[q.k] || D.TALK.boss));
      flying.push({
        k: 'rocket',
        x0: q.x + 0.8,
        z0: q.z,
        y0: 1.2,
        x: e.t.x,
        z: e.t.z,
        h: 1.5,
        t: 0,
        m: 0.6,
        f: () => {
          boom(e.t.x, e.t.z, 0.3, 1.1, 1);
          snd('boom');
          word(e.t.x, e.t.z, 1.7, 'BÉNULT!', '#ff8a5a', 0.42);
        }
      });
      snd('launch');
    } else if (e.k === 'wave') {
      snd('wave');
      if (!B.L.train) battleKeep(e.n);
      if (e.bonus) count('early', 1);
      toast(
        e.n === B.L.waves.length
          ? '<b>Utolsó hullám!</b>' + (B.L.lastText || '')
          : `<b>${e.n}. hullám</b>` + (e.bonus ? `Korai hívás: +${e.bonus} pénz` : '')
      );
      if (e.n === 5 || e.n === 9) say(HQ, pickR(D.TALK.mid));
    } else if (e.k === 'win' || e.k === 'lose') {
      if (e.k === 'win') {
        say(HQ, D.TALK.win[0], 4);
        say(B.hero, D.TALK.win[1], 4);
        for (let i = 0; i < 60; i++)
          pt('conf', cam.x + rnd(vw / cam.u / 2), cam.z - vh / cam.u / 2, Math.random() * 2, {
            vx: rnd(1),
            vy: -1.5 - Math.random() * 2,
            l: 3,
            s0: 0.13,
            s1: 0.13,
            c: pickR(['#ffc928', '#d23a2a', '#4fe0f0', '#fff', '#7ab11f'])
          });
      }
      later(e.k === 'win' ? 1.9 : 1.1, finish, 1);
    }
  }
  B.ev.length = 0;
}
// hulló bomba magassága (Ágyútűz)
const hailY = c => 0.6 + 6.2 * (1 - Math.max(0, c.t) / c.m);
const hailPic = () => {
  DR.O('M-7 -26L-17 -40H17L7 -26Z', '#d23a2a', { w: 3.4, x: 3, y: 0 });
  DR.O('M-15 -10Q-15 -28 0 -28Q15 -28 15 -10Q13 12 0 22Q-13 12 -15 -10Z', '#454c5e', { w: 3.8, x: 5, y: 3, h: 3 });
  DR.F('M-14 -12H14V-5H-14Z', '#ffc83a');
};
const GUNX = {
  sniper: 0.72,
  carb: 0.58,
  longsn: 0.92,
  xbow: 0.6,
  mini: 0.68,
  shotgun: 0.52,
  flameg: 0.62,
  taser: 0.5,
  storm: 0.6,
  cann: 0.8,
  nail: 0.5,
  glove: 0.42
};
let timers = [];
const later = (t, f, real) => timers.push({ t, f, real, b: B }),
  look2 = d =>
    d.kind === 'tank'
      ? 'myt' + d.lv
      : d.kind === 'sold'
        ? d.sub || 'gi' + ['', '_1', '_2'][d.j || 0]
        : d.kind === 'gi'
          ? (d.lv > 3 ? 'gi4' : 'gi') + ['', '_1', '_2'][d.j || 0]
          : d.kind,
  lookE = e => (e.k === 'merc' ? ['merc', 'merc_1', 'merc_2'][e.id % 3] : e.k === 'runner' && e.id % 2 ? 'runner_1' : e.k);
// ---- egy képkocka ----
const txt = (t, x, y, s, c, w) => {
  g.font = `400 ${s}px Bangers, "Arial Black", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = w || s * 0.28;
  g.strokeStyle = INK;
  g.strokeText(t, x, y);
  g.fillStyle = c;
  g.fillText(t, x, y);
};
function bar(x, y, w, f, c) {
  const h = Math.max(4, cam.u * 0.1);
  w *= cam.u;
  g.fillStyle = INK;
  g.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, h + 3);
  g.fillStyle = '#5a2a22';
  g.fillRect(x - w / 2, y, w, h);
  g.fillStyle = c;
  g.fillRect(x - w / 2, y, w * Math.max(0, f), h);
}
const vis = (x, z, m) => {
  const a = sx(x),
    b = sy(z);
  return a > -m * cam.u && a < vw + m * cam.u && b > -m * 0.6 * cam.u && b < vh + m * 1.5 * cam.u;
};
const paintOf = t => {
  const q = s.towers[t.k];
  return q && q.p && !t.life ? D.PAINTS[q.p] && D.PAINTS[q.p].col : null;
};
function drawMini(t) {
  const x = sx(t.x),
    y = sy(t.z),
    age = Math.min(1, (time - (t.born || 0)) * 4);
  shad(x, y, 0.4);
  g.save();
  const u = (cam.u / 100) * 0.62 * age;
  g.translate(x, y);
  g.scale(u, u);
  DR.use(g);
  for (const k of [-1, 1]) DR.X(`M0 -20L${k * 34} 6`, 7, DR.C.std);
  DR.X('M0 -20V8', 7, DR.C.std);
  g.translate(0, -26);
  DR.paint('#ffc928');
  DR.TT.gun(1, t.a, t.kick || 0, time, 0);
  DR.paint(null);
  g.restore();
  bar(x, sy(t.z, 0.95), 0.5, t.life / 16, '#7ff2ff');
}
// kódból rajzolt torony talpa (l: szint, fr: mozgásfázis, pn: festés)
const towerFrame = (k, l, open, fr, pn) =>
  frameOf(
    `T${k}${l}${open ? 'o' : ''}${fr}${pn || ''}${lvl.theme}`,
    'tow',
    () => {
      DR.land = lvl.theme; // a torony töve a pálya talajához igazodik
      DR.paint(pn);
      DR.TB[k](l, { t: (fr / 8) * 1.571, open });
      DR.paint(null);
      DR.land = null;
    },
    `T${k}${l}${pn || ''}${lvl.theme}`
  );
function drawTower(t) {
  if (t.life) return drawMini(t);
  const pn = paintOf(t);
  const x = sx(t.x),
    y = sy(t.z),
    age = Math.min(1, (time - (t.born || 0)) * 4.5),
    sq = age < 1 ? 0.45 + 0.55 * age + Math.sin(age * Math.PI) * 0.22 : 1,
    aiT = AI.on && G2.on && AI.TK[t.k],
    open = t.k === 'bar' && t.door > 0,
    fr = t.k === 'bar' || t.k === 'tank' ? (Math.floor(time * 5) % 4) * 2 : 0; // lobogó zászló: négy fázis
  if (aiT) AI.tower(t, x, y, sq, pn);
  else {
    const c = towerFrame(t.k, t.l, open, fr, pn);
    t.spr = c;
    put(c, x, y, 0, 0, sq);
  }
  if (!NOTT[t.k] && !aiT) drawTurret(t, x, y, sq, pn);
  if (t.l === 4) {
    const n = Object.keys(t.sk).length;
    for (let i = 0; i < n; i++) DRstar(x + (i - (n - 1) / 2) * cam.u * 0.3, y + cam.u * 0.34, cam.u * 0.15);
  }
  if (t.ice > 0) iceOn(t, x, y);
  else if (t.chg > 0 && rf(0.25) && !paused) pt('star', t.x + rnd(0.4), t.z, 1 + Math.random(), { vy: 0.8, l: 0.35, s0: 0.12, s1: 0.03, c: '#ffe25a' });
  if (t.off > 0 && !(t.ice > 0) && rf(0.3) && !paused) {
    pt('bit', t.x + rnd(0.5), t.z, 0.6, { vx: rnd(2), vy: 2, g: 8, l: 0.3, s0: 0.07, s1: 0.02, c: '#ffe25a' });
    if (rf(0.3)) puff(t.x, t.z, 0.7, 1, 0.6, '#4a4048', 0.8);
  }
}
// befagyott torony: jégtömb, minden koppintásra új repedéssel; fölötte a hátralévő koppintások
const iceBlock = n => () => {
  const b = 'M-60 20L-68 -32L-50 -96L-16 -122L24 -114L56 -86L67 -28L57 20L22 34L-28 34Z';
  DR.F(b, '#a9e6f6', 0.62);
  DR.F('M-60 20L-68 -32L-50 -96L-30 -70L-40 24Z', '#ffffff', 0.38);
  DR.F('M24 -114L56 -86L67 -28L57 20L44 -20L38 -80Z', '#4fb4dc', 0.35);
  DR.L('M-22 -84L2 -100M-26 -60L-8 -74', 4, '#ffffff');
  DR.L(b, 4.5, INK);
  DR.O('M-54 -90Q-40 -112 -16 -128Q6 -136 28 -120Q48 -110 60 -84Q48 -76 42 -88Q32 -74 24 -98Q10 -84 0 -108Q-12 -84 -22 -100Q-32 -76 -40 -92Q-46 -80 -54 -90Z', '#ffffff', { w: 3.4, x: 2, y: 5, h: 0 });
  const cr = ['M-6 -40L-22 -20L-12 -4L-30 14', 'M-6 -40L16 -52L20 -74L38 -82', 'M-6 -40L14 -22L10 0L32 18', 'M-6 -40L-28 -52L-34 -72L-52 -78'];
  for (let i = 0; i < n; i++) {
    DR.L(cr[i], 5, '#2f7f9e');
    DR.L(cr[i], 2.2, '#ffffff');
  }
};
function iceOn(t, x, y) {
  const n = Math.min(4, (t.ice0 || t.ice) - t.ice),
    sh = t.ckT && time - t.ckT < 0.18 ? Math.sin((time - t.ckT) * 90) * cam.u * 0.05 : 0;
  put(
    frameOf('iceb' + n, 'tow', iceBlock(n)),
    x + sh,
    y,
    0,
    0,
    1
  );
  const r = cam.u * 0.085,
    by = y - cam.u * (1.52 + Math.abs(Math.sin(time * 4)) * 0.1);
  for (let i = 0; i < t.ice; i++) {
    g.beginPath();
    g.arc(x + (i - (t.ice - 1) / 2) * r * 2.7, by, r, 0, TAU);
    g.lineWidth = r * 0.55;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = '#8fe4ff';
    g.fill();
  }
}
// ördögszekér: gubancos száraz bokor, kilógó ágakkal, benne egy érmével
const weedPic = () => {
  let tw = '',
    ed = '';
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU,
      r = i % 3 ? 27 : 31,
      c = (v, q) => (Math.cos(v) * q).toFixed(1) + ' ' + (Math.sin(v) * q).toFixed(1);
    tw += `M${c(a, 20)}L${c(a + 0.22, r + 8)}M${c(a + 0.1, r)}L${c(a - 0.12, r + 6)}`;
    ed += `${i ? 'L' : 'M'}${c(a, 26)}L${c(a + 0.2, 21)}`;
  }
  DR.L(tw, 6, INK);
  DR.L(tw, 2.6, '#c08a48');
  DR.O(ed + 'Z', '#8a5a2c', { w: 4, x: 4, y: 5, h: 0 });
  const cu = 'M-20 -6Q-4 -24 12 -12Q22 2 6 12Q-12 18 -14 2Q-10 -10 4 -6Q12 0 2 6M-18 12Q-2 -2 18 -14M-6 22Q-4 0 -14 -18M16 14Q0 8 -4 -22M-22 2Q0 20 22 4';
  DR.L(cu, 4.6, '#5a3618');
  DR.L(cu, 2, '#dba65c');
  DR.O(DR.E(7, 7, 7.5), '#ffc53a', { w: 2.6, flat: 1 });
  DR.L('M7 3V11', 2, '#7a4d00');
};
function DRstar(x, y, r, c) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.48 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = r * 0.5;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = c || '#ffc928';
  g.fill();
}
const campfire = n => () => {
  const s = Math.sin((n / 6) * TAU) * 5;
  DR.O(`M-15 -2Q-20 -22 ${-6 + s} -26Q${-2 - s} -38 ${4 + s} -48Q${8 - s} -30 14 -24Q20 -10 13 -2Q0 4 -15 -2Z`, '#ff7a2e', { x: 4, y: 3 });
  DR.F(`M-7 -3Q-9 -16 ${1 + s * 0.5} -28Q9 -14 7 -3Q0 0 -7 -3Z`, '#ffe25a');
};
// a forgó felső rész: irányonként egyszer kirajzolva (balra a jobb oldali kép tükrözve), a mozgó részletek élőben
const NOTT = { bar: 1, tank: 1, dock: 1 },
  FIXD = { tesla: 1, sat: 1 };
// egy felső rész képe (n: irány negyvened félkörben, kk: hátrarúgás 0-2, emp: üres cső, hot: túlpörög, sp: forgó cső)
const turFrame = (k, l, n, kk, emp, hot, sp, pn) =>
  frameOf(
    `U${k}${l}_${n}_${kk}${emp}${hot ? 'h' : ''}${sp}${pn || ''}`,
    k === 'rail' ? 'rail' : 'tur',
    () => {
      DR.paint(pn);
      DR.TT[k](l, (n * Math.PI) / 40, kk / 2, (sp * TAU) / 270, k === 'rocket' ? emp : hot);
      DR.paint(null);
    },
    `U${k}${l}${pn || ''}`
  );
function drawTurret(t, x, y, sq, pn) {
  const u = cam.u / 100,
    k = t.k,
    a = t.a,
    top = y + DR.TOP[k](t.l) * u * sq,
    hot = t.over > 0;
  if (t.off > 0) x += Math.sin(time * 34) * cam.u * 0.012;
  if (k === 'rocket') t.lt = t.lt === undefined ? 9 : t.lt;
  const emp = k === 'rocket' && t.lt < Math.min(1, t.S.rate * 0.45) ? 1 : 0;
  if (k === 'radar') {
    g.save();
    g.translate(x, top);
    g.scale(u, u * sq);
    DR.use(g);
    DR.paint(pn);
    DR.TT.radar(t.l, a, 0, time);
    DR.paint(null);
    g.restore();
    return;
  }
  const c0 = Math.cos(a),
    fl = !FIXD[k] && c0 < 0,
    b = FIXD[k] ? 0 : Math.atan2(Math.sin(a), Math.abs(c0)),
    n = G2.on && DR.FLAT[k] ? Math.round((DR.tilt(a) / Math.PI) * 40) : Math.round((b / Math.PI) * 40),
    kk = FIXD[k] ? 0 : Math.round(Math.min(1, t.kick || 0) * 2),
    sp = k === 'gun' && t.l > 3 && (hot || (t.kick || 0) > 0.05) ? 1 + (Math.floor(time * 22) % 3) : 0;
  put(
    turFrame(k, t.l, n, kk, emp, hot, sp, pn),
    x,
    top,
    fl,
    0,
    sq
  );
  if (DR.TX[k]) {
    g.save();
    g.translate(x, top);
    g.scale(u, u * sq);
    DR.use(g);
    DR.TX[k](t.l, a, t.kick || 0, time, k === 'flame' ? t.on > 0.1 : hot);
    g.restore();
  }
}
const MISCm = z => DR.MISC.mine(z);
const air2 = e => e.E.kind === 'air',
  flipOf = o => {
    const c = Math.cos(o.a);
    if (c < -0.12) o.fl = 1;
    else if (c > 0.12) o.fl = 0;
    return o.fl || 0;
  };
const padSoil = () => (G2.on && lvl && lvl.theme) || ''; // az építőhely talaja (DR.pad)
// élő figura kirajzolása: megforduláskor átfordul, találatkor összerándul
const putU = (o, c, x, y, f, r) => {
  if (o.pf === undefined) o.pf = f;
  if (o.pf !== f) {
    o.pf = f;
    o.tn = time;
  }
  const q = o.tn ? (time - o.tn) / 0.13 : 1,
    h = o.hit !== undefined ? o.hit : o.hitT,
    s = h < 0.16 ? Math.sin((h / 0.16) * Math.PI) * 0.07 : 0;
  if (q >= 1 && !s) return put(c, x, y, f, r);
  const w = q < 1 ? Math.max(0.25, Math.abs(Math.cos(q * Math.PI))) : 1;
  g.save();
  g.translate(x, y);
  g.scale(w * (1 + s), 1 - s);
  put(c, 0, 0, q < 0.5 ? !f : f, r);
  g.restore();
};
const crownPic = () => {
  DR.O('M-20 10L-24 -14L-10 -3L0 -20L10 -3L24 -14L20 10Q0 16 -20 10Z', '#ffc83a', { w: 3.6, x: 4, y: 3, h: 2 });
  for (const x of [-11, 0, 11]) DR.F(DR.E(x, 5, 3), x ? '#4fb4dc' : '#d23a2a');
};
const sackPic = () => {
  DR.O('M-9 -20Q-30 -2 -22 16Q0 27 22 16Q30 -2 9 -20Z', '#b98a4a', { w: 3.6, x: 6, y: 5, h: 3 });
  DR.O('M-12 -28Q0 -34 12 -28L8 -18H-8Z', '#b98a4a', { w: 3.2, x: 2, y: 2, h: 0 });
  DR.X('M-9 -19H9', 3, '#6b4422', 3.4);
  DR.O(DR.E(0, 3, 9), '#ffc83a', { w: 2.6, x: 2, y: 2, h: 0 });
};
const SHR = { plane: 1.45, cargo: 1.2, gen: 0.78, yeti: 0.5, buldo2: 0.44, jumbo: 1.6, fort: 1.6, raider: 0.5 },
  BARY = { plane: 1.7, cargo: 3.4, gen: 2.15, jumbo: 2.15, fort: 3, yeti: 1.85, buldo2: 1.75, raider: 2.1 };
// köd: az ellenség csak a tornyok és a saját emberek közelében látszik rendesen (0: rejtve, 1: látszik)
function fogA(e, dt) {
  const on = B.wx && B.wx.W.first && !e.E.hero;
  let see = 1;
  if (on) {
    const d = (o, r) => Math.hypot(o.x - e.x, o.z - e.z) < r;
    see = B.tw.some(t => d(t, 4.2)) || B.df.some(o => !(o.dead > 0) && d(o, 3)) ? 1 : 0;
  }
  if (e.fa === undefined) e.fa = see;
  e.fa += Math.max(-1.6 * dt, Math.min(3 * dt, see - e.fa));
  return e.fa;
}
function drawEnemy(e, dt) {
  const x = sx(e.x),
    y = sy(e.z),
    f = e.foe ? (e.foe.x < e.x ? 1 : 0) : flipOf(e),
    air = e.E.kind === 'air';
  if (sel === e) selRing(e.x, e.z, e.r + 0.15, '#ffc928');
  if (e.para > 0) {
    e.para -= dt;
    const h = Math.max(0, e.para) * 2.6;
    shad(x, y, 0.2, 0.2);
    put(
      frameOf('chute', 'misc', () => DR.MISC.chute()),
      x,
      y - h * cam.u
    );
    put(pose(lookE(e), { a: 9, i: e.id }), x, y - h * cam.u, 0);
    return;
  }
  if (e.hop !== undefined && time - e.hop < 0.42) {
    const k = (time - e.hop) / 0.42;
    if (k >= 0) {
      const hx = e.hx0 + (e.x - e.hx0) * k,
        hz = e.hz0 + (e.z - e.hz0) * k;
      shad(sx(hx), sy(hz), 0.22, 0.2);
      put(pose(lookE(e), { a: 9, i: e.id }), sx(hx), sy(hz, Math.sin(k * Math.PI) * 1.1), f, (f ? 1 : -1) * Math.sin(k * 6.28) * 0.25);
      return;
    }
  }
  if (e.k === 'gen' && !(e.stun > 0)) {
    const R = e.E.aura * cam.u,
      w = 0.5 + 0.5 * Math.sin(time * 4);
    g.fillStyle = 'rgba(110,225,255,.13)';
    g.strokeStyle = `rgba(150,240,255,${0.45 + w * 0.3})`;
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(x, y, R, R / S.KZ, 0, 0, TAU);
    g.fill();
    g.setLineDash([9, 7]);
    g.lineDashOffset = -time * 18;
    g.stroke();
    g.setLineDash([]);
  }
  shad(
    x,
    y + cam.u * 0.02,
    SHR[e.k]
      ? SHR[e.k]
      : air
        ? 0.24
        : e.E.boss
          ? 1.2
          : e.k === 'heli'
            ? 0.6
            : e.k === 'tank'
              ? 0.92
              : e.k === 'apc'
                ? 0.88
                : e.k === 'jeep'
                  ? 0.78
                  : e.k === 'bike'
                    ? 0.48
                    : e.k === 'shield'
                      ? 0.3
                      : 0.24,
    air ? 0.22 : 0.32
  );
  if (e.E.boss && !e.E.hero) {
    const dr = () =>
      live(
        x,
        air ? y - cam.u * 1.1 : y,
        () => {
          DR.use(g);
          if (f) g.scale(-1, 1);
          DR.UNIT[e.k]({
            w: e.s * 5,
            slow: 1,
            a: e.atk < 0.5 ? e.atk + 0.01 : e.bf !== undefined && (e.bf += dt) < 0.5 ? e.bf + 0.01 : 0,
            t: time
          });
        },
        air ? 1.15 : 0.92
      );
    dr();
    if (e.hit < 0.07) flash(dr);
    if (e.hp < e.max * 0.5) {
      if (!e.said) {
        e.said = 1;
        say(e, pickR(D.TALK[e.k + 'Hurt'] || D.TALK.bossHurt));
      }
      if (rf(0.3) && !paused && rf(1)) puff(e.x - 0.6, e.z, 1.5, 1, 0.8, '#4a4048', 1);
    } else if (rf(0.12) && !paused && rf(1)) puff(e.x - 0.8, e.z, 1.5, 1, 0.5, '#7a7078', 0.7);
    return;
  }
  const wu = e.wind > 0 ? 1 - e.wind / e.windM : undefined,
    lg = e.lunge && time - e.lunge < 0.3 ? Math.sin(((time - e.lunge) / 0.3) * Math.PI) * 0.5 * (f ? -1 : 1) : 0,
    c = pose(lookE(e), { w: e.s, mv: e.mv && !(e.stun > 0), a: e.atk, m: e.mel, i: e.id, u: wu }),
    veh = VEH[e.k],
    r = veh ? Math.sin(e.a) * 0.22 * (f ? -1 : 1) : 0,
    yy = air ? y - cam.u * ((e.k === 'cargo' ? 2.1 : 1.4) + Math.sin(time * 3 + e.id) * 0.07) : y;
  e.spr = c;
  e.sf = f;
  const hid = fogA(e, dt);
  if (hid < 0.96) {
    g.globalAlpha = 0.1 + 0.9 * hid;
    put(c, x, yy, f, r);
    g.globalAlpha = 1;
    return;
  }
  if (e.elite) {
    // vezér: nagyobb figura, arany kör és korona
    selRing(e.x, e.z, 0.62, '#ffd23a');
    const big = () => {
      g.save();
      g.translate(x, yy);
      g.scale(1.45, 1.45);
      putU(e, c, 0, 0, f, r);
      g.restore();
    };
    big();
    if (e.hit < 0.06) flash(big);
    put(frameOf('crown', 'drone', crownPic), x, yy - cam.u * (veh ? 1.75 : 2.05) - Math.abs(Math.sin(time * 4)) * cam.u * 0.06);
  } else {
    if (e.gold) put(frameOf('sack', 'drone', sackPic), x + (f ? 1 : -1) * cam.u * 0.26, yy - cam.u * 0.34, f, Math.sin(e.s * 5) * 0.12);
    putU(e, c, x + lg * cam.u, yy, f, r);
    if (e.hit < 0.06) flash(() => putU(e, c, x + lg * cam.u, yy, f, r));
  }
  if (e.gold && !paused && rf(0.35)) pt('coin', e.x + rnd(0.2), e.z, 0.5, { vx: rnd(0.8), vy: 1.6, g: 7, l: 0.5, s0: 0.1, s1: 0.09 });
  if (B.rushT > 0 && e.mv && !air && !paused && rf(0.2)) puff(e.x - 0.35 * (f ? -1 : 1), e.z, 0.08, 1, 0.42, '#efe6d2', 0.4);
  if (wu !== undefined) {
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(x, yy - cam.u * 0.5, cam.u * (1.25 - wu * 0.55), 0, TAU);
    g.stroke();
    g.strokeStyle = wu > 0.5 ? '#ff3a2a' : '#ffb02e';
    g.lineWidth = 4;
    g.stroke();
  }
  if (e.E.hero && !paused && rf(0.08)) pt('star', e.x + rnd(0.3), e.z, 0.2, { vy: 0.6, l: 0.5, s0: 0.06, s1: 0.02, c: '#9ff06a' });
  if (e.shd > 0) {
    g.strokeStyle = 'rgba(150,240,255,.75)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, yy - cam.u * 0.48, cam.u * (e.r * 0.5 + 0.42), time * 3 + e.id, time * 3 + e.id + 4.2);
    g.stroke();
  }
  if (e.wait > 0) txt('✋', x, yy - cam.u * 1.75, cam.u * 0.5, '#fff');
  if (e.frz > 0) {
    const q = cam.u * (e.r + 0.22);
    g.save();
    g.globalAlpha = 0.62;
    g.fillStyle = '#bff0fa';
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.beginPath();
    for (const [a, b] of [
      [-1, 0.1],
      [-0.85, -1.5],
      [-0.2, -2.1],
      [0.5, -1.9],
      [0.95, -1.2],
      [1, 0.1],
      [0.2, 0.3]
    ])
      g.lineTo(x + a * q, yy + b * q);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  } else if (e.chT > 0 && !paused && rf(0.12))
    pt('flake', e.x + rnd(0.25), e.z, air ? 1.7 : 0.7, { vy: -0.4, l: 0.6, s0: 0.07, s1: 0.03, c: '#e8fbff' });
  if (e.tag > 0) DRstar(x, yy - cam.u * 1.1, cam.u * 0.09, '#ff8a5a');
  if (!paused && e.mv && veh && rf(0.16)) puff(e.x - (f ? -1 : 1) * e.r, e.z, 0.05, 1, 0.45, '#e8d8b0', 0.5);
  if (e.stun > 0)
    for (let i = 0; i < 3; i++) {
      const a = time * 5 + i * 2.1;
      DRstar(x + Math.cos(a) * cam.u * 0.32, yy - cam.u * 1.05 + Math.sin(a) * cam.u * 0.1, cam.u * 0.09, '#7ff2ff');
    }
  if (e.mark > 0) {
    const s = cam.u * (e.r + 0.12),
      h = yy - cam.u * (veh ? 0.45 : 0.4);
    g.strokeStyle = '#ff5a3a';
    g.lineWidth = 2;
    g.beginPath();
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      g.moveTo(x + a * s, h + b * s * 0.6);
      g.lineTo(x + a * s, h + b * s);
      g.lineTo(x + a * s * 0.6, h + b * s);
    }
    g.stroke();
  }
  if (e.burn > 0 && rf(0.3) && !paused) pt('fire', e.x + rnd(0.2), e.z, 0.3, { vy: 1.2, l: 0.35, s0: 0.16, s1: 0.03 });
}
function drawDef(d, dt) {
  if (d.dead > 0) return;
  const x = sx(d.x),
    y = sy(d.z),
    k = look2(d);
  d.ph = (d.ph || 0) + (d.mv ? d.spd * dt : 0);
  let h = 0;
  if (d.drop > 0) {
    h = (d.drop / 0.45) * 3;
  }
  if (sel === d || (d.kind === 'hero' && heroSel)) selRing(d.x, d.z, d.kind === 'tank' ? 0.95 : 0.42, '#4fe0f0');
  shad(x, y, d.kind === 'tank' ? 0.62 + d.lv * 0.1 : d.kind === 'hero' ? 0.3 : 0.24, h ? 0.15 : 0.32);
  const c = pose(k, { w: d.ph, mv: d.mv, a: d.atk, m: d.mel, i: d.id }),
    f = d.a > 1.6 ? 1 : 0,
    yy = y - h * cam.u;
  if (d.drop > 0)
    put(
      frameOf('chute', 'misc', () => DR.MISC.chute()),
      x,
      yy
    );
  else if (d.kind === 'squad' && !d.land) {
    d.land = 1;
    puff(d.x, d.z, 0, 6, 0.7, '#e8d8b0', 0.5);
  }
  const sp = d.spin && time - d.spin < 0.36 ? (time - d.spin) / 0.36 : -1;
  if (sp >= 0) {
    g.save();
    g.translate(x - (f ? -1 : 1) * Math.sin(sp * Math.PI) * cam.u * 0.6, yy - cam.u * 0.45 - Math.sin(sp * Math.PI) * cam.u * 0.35);
    g.rotate(-sp * TAU * (f ? -1 : 1));
    g.translate(0, cam.u * 0.45);
    put(c, 0, 0, f);
    g.restore();
    if (!paused) puff(d.x, d.z, 0.1, 1, 0.4, '#e8d8b0', 0.4);
    return;
  }
  d.spr = c;
  d.sf = f;
  putU(d, c, x, yy, f);
  if (d.hitT < 0.06) flash(() => putU(d, c, x, yy, f));
}
function selRing(x, z, r, c) {
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(sx(x), sy(z), r * cam.u, r * 0.42 * cam.u, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = c;
  g.lineWidth = 2.5;
  g.stroke();
}
const area = { on: 0, x: 0, z: 0, r: 1, r2: 0 };
function range(x, z, r, c, dash) {
  const a = sx(x),
    b = sy(z),
    R = r * cam.u;
  g.beginPath();
  g.ellipse(a, b, R, R / S.KZ, 0, 0, TAU);
  g.fillStyle = c + '26';
  if (!dash) g.fill();
  g.setLineDash([10, 7]);
  g.lineDashOffset = -time * 14;
  g.lineWidth = 5;
  g.strokeStyle = INK + '88';
  g.stroke();
  g.lineWidth = 2.5;
  g.strokeStyle = c;
  g.stroke();
  g.setLineDash([]);
}
function render(dt) {
  const u = cam.u;
  let ox = 0,
    oy = 0;
  if (cam.sh > 0.01) {
    ox = rnd(cam.sh) * u;
    oy = rnd(cam.sh) * u;
  }
  g.setTransform(dpr, 0, 0, dpr, ox * dpr * 0.5, oy * dpr * 0.5);
  g.imageSmoothingQuality = 'low'; // a 'medium' kicsinyítéskor (kizoomolva) nagyon lassú: 11 kép/mp a 85 helyett, a kép közben ugyanolyan
  g.drawImage(gnd, sx(-lvl.w), sy(-lvl.h), lvl.w * 2 * u, lvl.h * 2 * u);
  for (const d of decals) {
    if (d.ice) {
      g.globalAlpha = Math.min(0.55, d.l * 0.3);
      g.fillStyle = '#dff8ff';
      g.beginPath();
      g.ellipse(sx(d.x), sy(d.z), d.r * u, d.r * 0.42 * u, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      continue;
    }
    if (G2.on) {
      const w = d.r * u * 2.7;
      g.globalAlpha = Math.min(1, d.l / 3) * 0.8;
      g.drawImage(G2.crater(Math.floor(d.s) % 3), sx(d.x) - w / 2, sy(d.z) - w / 4, w, w / 2);
      g.globalAlpha = 1;
      continue;
    }
    const a = Math.min(1, d.l / 3) * 0.5,
      x = sx(d.x),
      y = sy(d.z),
      r = d.r * u;
    g.fillStyle = `rgba(60,36,22,${a})`;
    g.beginPath();
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * TAU,
        q = r * (i % 2 ? 0.7 : 1 + 0.2 * Math.sin(i * 2 + d.s));
      g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.4);
    }
    g.fill();
  }
  water();
  if (B) {
    for (const f of B.fires) {
      g.fillStyle = 'rgba(255,120,30,.28)';
      g.beginPath();
      g.ellipse(sx(f.x), sy(f.z), f.r * u, f.r * 0.42 * u, 0, 0, TAU);
      g.fill();
      if (!paused)
        for (let i = 0; i < 2; i++)
          if (rf(0.6)) {
            const a = Math.random() * TAU,
              q = Math.sqrt(Math.random()) * f.r * 0.9;
            pt('fire', f.x + Math.cos(a) * q, f.z + Math.sin(a) * q * 0.5, 0, { vy: 1 + Math.random(), l: 0.45, s0: 0.26, s1: 0.04 });
          }
    }
  }
  if (B)
    for (const o of B.oil) {
      const k = Math.min(1, (14 - o.l) * 2.5, o.l);
      const c = frameOf('oilp', 'oil', () => {
          const q = DR.g,
            B0 = (m, col, ox, oy) => {
              q.fillStyle = col;
              q.beginPath();
              for (let i = 0; i <= 48; i++) {
                const a = (i / 48) * TAU,
                  R = 92 * m * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5) + 0.04 * Math.sin(a * 9 + 2));
                q.lineTo(Math.cos(a) * R + ox, Math.sin(a) * R * 0.46 + oy);
              }
              q.fill();
            };
          B0(1, '#2a1712', 0, 2);
          B0(0.93, '#3a2e3a', 0, 0);
          B0(0.7, '#241c26', 4, 3);
          q.lineCap = 'round';
          for (const [x, y, w, col] of [
            [-34, -16, 26, '#8a7ab0'],
            [-20, -23, 14, '#5fb0b8'],
            [30, 14, 20, '#6a5a88'],
            [8, -8, 8, '#b0a0d0']
          ]) {
            q.strokeStyle = col;
            q.lineWidth = 4.5;
            q.beginPath();
            q.moveTo(x - w / 2, y + 2);
            q.quadraticCurveTo(x, y - 5, x + w / 2, y);
            q.stroke();
          }
        }),
        w = o.r * k * u * 2.6;
      g.globalAlpha = 0.93;
      g.drawImage(c.c, sx(o.x) - w / 2, sy(o.z) - w / 4, w, w / 2);
      g.globalAlpha = 1;
    }
  if (area.on) {
    if (area.r2) range(area.x, area.z, area.r2, '#7dff9a', 1);
    range(area.x, area.z, area.r, area.c || '#fff6d0');
  }
  if (sel && sel.men) {
    const x = sx(sel.rx),
      y = sy(sel.rz);
    live(x, y, () => {
      DR.use(g);
      DR.X('M0 4V-52', 4, DR.C.wood);
      DR.O('M2 -54L34 -44L2 -32Z', DR.C.cy, { x: 3, y: 3 });
    });
  }
  // mélység szerint sorba rakva
  const A = [];
  const add = (z, f) => A.push({ z, f });
  for (const d of deco)
    if (vis(d.x, d.z, 2.2))
      add(d.z, () => {
        const sway = d.k === 'tree' ? Math.sin(time * 1.1 + d.x * 0.7) * 0.012 : 0;
        put(d.s, sx(d.x), sy(d.z), 0, sway, 1, d.sc);
        if (d.k === 'fire') {
          const n = Math.floor(time * 9) % 6;
          put(frameOf('camp' + n, 'misc', campfire(n)), sx(d.x), sy(d.z));
          if (rf(0.03)) puff(d.x, d.z, 0.5, 1, 0.5, '#8a8078', 1.4);
        }
      });
  for (const l of lamps)
    add(l[2] + 0.02, () => {
      const x = sx(l[1] + (l[3] ? -0.27 : 0.27)),
        y = sy(l[2], 1.22),
        fl = ((l[1] * 7) | 0) % 3 === 0 && Math.sin(time * 23) > 0.3 ? 0.3 : 1,
        q = g.createRadialGradient(x, y, 2, x, y, u * 1.5);
      q.addColorStop(0, `rgba(255,226,140,${0.6 * fl})`);
      q.addColorStop(1, 'rgba(255,200,90,0)');
      g.fillStyle = q;
      g.fillRect(x - u * 1.5, y - u * 1.5, u * 3, u * 3);
      g.fillStyle = `rgba(255,220,130,${0.16 * fl})`;
      g.beginPath();
      g.ellipse(x, sy(l[2] + 0.1), u * 0.9, u * 0.34, 0, 0, TAU);
      g.fill();
    });
  if (lvl.theme === 'ruin' && !paused) {
    if (rf(0.05))
      pt('puff', [-12.6, 12.4, 5][i3r()], [-8.2, -7.9, 2.6][i3r()], 1.5, { vx: 0.35, vy: 0.5, l: 2.6, s0: 0.16, s1: 0.34, c: '#6d666c' });
    if (rf(0.1)) {
      const [x, z] = ground(Math.random() * vw, vh * Math.random());
      pt('star', x, z, 0.2, { vx: 0.3, vy: 0.7, l: 1.6, s0: 0.05, s1: 0.01, c: '#ff9a4a' });
    }
  }
  if (chick) {
    chick.t += paused ? 0 : 0.016 * FK;
    const x = chick.x + chick.t * 1.5,
      z = chick.z + Math.sin(chick.t * 5) * 0.12;
    if (chick.t > 6) chick = null;
    else
      add(z, () => {
        shad(sx(x), sy(z), 0.14);
        live(sx(x), sy(z, Math.abs(Math.sin(chick.t * 14)) * 0.08), () => {
          DR.use(g);
          DR.X('M-3 0V-5M4 0V-5', 2, '#f0a020', 2.4);
          DR.O('M-12 -10Q-20 -18 -12 -20Q-6 -10 4 -20Q6 -30 13 -28Q20 -24 14 -12Q8 -2 -4 -4Q-12 -4 -12 -10Z', '#ffe25a', {
            w: 2.4,
            x: 3,
            y: 3
          });
          DR.F('M17 -22l7 2l-7 3Z', '#f07a1e');
          DR.F(DR.E(12, -22, 1.5), INK);
        });
      });
  }
  for (const m of mills)
    add(m[2] + 0.01, () => {
      g.save();
      g.translate(sx(m[1]), sy(m[2], 1.16));
      g.rotate(time * 0.7);
      put(frameOf('blades', 'misc2', MAP.PROPS.blades), 0, 0);
      g.restore();
    });
  for (const m of pumps)
    add(m[2] + 0.01, () => {
      g.save();
      g.translate(sx(m[1] - 0.04), sy(m[2], 0.78));
      g.rotate(Math.sin(time * 1.5 + m[1]) * 0.24);
      put(frameOf('parm', 'misc2', MAP.PROPS.pumparm), 0, 0);
      g.restore();
    });
  for (const m of flares)
    add(m[2] + 0.01, () => {
      const n = Math.floor(time * 10) % 6;
      put(frameOf('camp' + n, 'misc', campfire(n)), sx(m[1]), sy(m[2], 1.6), 0, 0, 1, 0.9);
      if (rf(0.06) && !paused) pt('puff', m[1], m[2], 2.2, { vx: 0.5, vy: 0.6, l: 1.8, s0: 0.14, s1: 0.26, c: '#6d625c' });
    });
  for (const w of B && B.wx && B.wx.W.weeds ? [] : weeds) {
    const x = ((w.x + time * w.v + lvl.w + 1) % (lvl.w * 2 + 2)) - lvl.w - 1,
      h = Math.abs(Math.sin(time * 2.2 * w.v + w.i)) * 0.35;
    add(w.z, () => {
      shad(sx(x), sy(w.z), 0.17, 0.2);
      g.save();
      g.translate(sx(x), sy(w.z, h + 0.18));
      g.rotate(time * 3 * w.v);
      put(
        frameOf('weed', 'drone', () => {
          for (let k = 0; k < 9; k++)
            DR.L(
              `M${Math.cos(k) * 15} ${Math.sin(k) * 15}Q${Math.cos(k + 2) * 26} ${Math.sin(k + 2) * 26} ${Math.cos(k + 3.4) * 16} ${Math.sin(k + 3.4) * 16}`,
              k < 5 ? 5 : 2.4,
              k < 5 ? INK : '#c9983e'
            );
        }),
        0,
        0
      );
      g.restore();
    });
  }
  for (const h of houses)
    if (!paused && rf(0.035)) pt('puff', h[1] - 0.35, h[2] - 0.01, 1.2, { vx: 0.25, vy: 0.5, l: 2.2, s0: 0.1, s1: 0.22, c: '#e8e0d4' });
  for (const w of flock)
    add(w.z, () => {
      shad(sx(w.x), sy(w.z), 0.24, 0.25);
      const n = w.mv ? Math.floor(w.w * 9) % 6 : Math.floor(time * 1.3 + w.i * 2) % 6;
      put(
        frameOf((lvl.animal || 'sheep') + n, 'drone', () => MAP[lvl.animal || 'sheep'](n)),
        sx(w.x),
        sy(w.z, w.hop > 0 ? Math.sin((w.hop / 0.35) * Math.PI) * 0.4 : w.mv ? Math.abs(Math.sin(w.w * 9)) * 0.05 : 0),
        w.a
      );
    });
  if (B) {
    B.tnt.forEach((q, i) =>
      add(q.z, () => {
        const x = sx(q.x),
          y = sy(q.z);
        shad(x, y, 0.3, 0.28);
        if (!q.on) {
          g.fillStyle = 'rgba(60,36,22,.5)';
          g.beginPath();
          g.ellipse(x, y, 0.5 * cam.u, 0.2 * cam.u, 0, 0, TAU);
          g.fill();
          return;
        }
        const hot = B.en.some(e => S.dst(e.x, e.z, q.x, q.z) < 2.1 && e.E.kind !== 'air'),
          k = hot ? 1 + Math.sin(time * 12) * 0.07 : 1;
        put(frameOf('tnt', 'drone', DR.MISC.tnt), x, y, 0, 0, 1, k * 1.05);
        if (hot) {
          g.strokeStyle = '#ffe25a';
          g.lineWidth = 2.5;
          g.beginPath();
          g.ellipse(x, y, (0.5 + ((time * 1.4) % 1) * 0.4) * cam.u, (0.2 + ((time * 1.4) % 1) * 0.16) * cam.u, 0, 0, TAU);
          g.stroke();
        }
      })
    );
    for (const c of B.weeds || [])
      add(c.z, () => {
        const h = Math.abs(Math.sin(c.t * 3.6)) * 0.4;
        g.globalAlpha = Math.max(0, Math.min(1, c.t * 2, (7 - c.t) * 2));
        shad(sx(c.x), sy(c.z), 0.46 - h * 0.25, 0.28);
        put(frameOf('weedL', 'drone', weedPic), sx(c.x), sy(c.z, 0.45 + h), 0, c.t * 6, 1, 1.5);
        g.globalAlpha = 1;
        if (!paused && rf(0.25)) puff(c.x - 0.3, c.z, 0.1, 1, 0.4, '#e8c98a', 0.5);
      });
    for (const c of B.crates)
      add(c.z, () => {
        const h = Math.max(0, 1 - c.t / 1.4) * 5,
          x = sx(c.x) + Math.sin(c.t * 4) * h * 3,
          y = sy(c.z, h),
          bl = c.t > 13 && Math.sin(time * 16) > 0;
        shad(sx(c.x), sy(c.z), 0.34, 0.25);
        if (bl) return;
        put(
          frameOf('crate', 'drone', DR.MISC.crate),
          x,
          y,
          0,
          h ? Math.sin(c.t * 5) * 0.08 : 0,
          1,
          h ? 1 : 1.06 + Math.sin(time * 6) * 0.05
        );
        if (h > 0.1)
          put(
            frameOf('chute', 'misc', () => DR.MISC.chute()),
            x,
            y + cam.u * 0.2
          );
        else {
          const k = Math.sin(time * 5) * 4;
          txt('▼', x, y - cam.u * 0.95 + k, cam.u * 0.3, '#ffe25a');
        }
      });
  }
  for (const o of statics) add(o.zs || o.z, () => put(o.s, sx(o.x), sy(o.z), 0, 0, 1, o.zs ? 0.95 : 0.78));
  add(HQ.z + 0.2, () => {
    shad(sx(HQ.x), sy(HQ.z), 0.3);
    put(pose('cmdr', { a: 9, i: 2 }), sx(HQ.x), sy(HQ.z), 1);
  });
  lvl.pads.forEach((p, i) => {
    const t = B && B.tw.find(t => t.i === i);
    if (t) add(t.z, () => drawTower(t));
    else
      add(p[1] - 0.1, () => {
        put(frameOf('pad' + padSoil(), 'tow', () => DR.pad(padSoil())), sx(p[0]), sy(p[1]), 0, 0, 1 + (sel === 'p' + i ? Math.sin(time * 8) * 0.03 : 0));
      });
  });
  if (B) for (const t of B.tw) if (t.life) add(t.z, () => drawMini(t));
  if (B) B.gim.forEach((q, i) => add(q.z + (q.k === 'hay' ? 0.02 : 0), () => drawGim(q, i)));
  if (B)
    for (const c of B.carts)
      add(c.z, () => {
        const f = Math.cos(c.a) < 0 ? 1 : 0,
          n = Math.floor(time * 14) % 4;
        shad(sx(c.x), sy(c.z), 1, 0.3);
        put(
          frameOf('cartr' + n, 'cart', () => DR.MISC.cart(0.1 + n * 0.4)),
          sx(c.x),
          sy(c.z, 0.03 * (n % 2)),
          f,
          Math.sin(c.a) * (f ? -0.2 : 0.2)
        );
        if (!paused && rf(0.5)) puff(c.x + (f ? -1 : 1) * 0.9, c.z, 0.1, 1, 0.6, '#e8e2d6', 0.5);
      });
  if (B)
    for (const m of B.mines)
      if (m.on && vis(m.x, m.z, 1))
        add(m.z - 0.2, () =>
          put(
            frameOf('mine' + ((time * 1.5 + m.x) % 1 < 0.35 ? 1 : 0), 'drone', () => MISCm((time * 1.5 + m.x) % 1 < 0.35)),
            sx(m.x),
            sy(m.z),
            0,
            0,
            1,
            0.8
          )
        );
  if (B) {
    for (const e of B.en) if (vis(e.x, e.z, 2)) add(e.z + (e.E.kind === 'air' ? 3 : 0), () => drawEnemy(e, dt));
    for (const d of B.df) if (vis(d.x, d.z, 2)) add(d.z, () => drawDef(d, dt));
  }
  for (const c of corpses)
    add(c.z - 0.05, () => {
      g.globalAlpha = Math.min(1, (2.4 - c.t) * 1.4);
      put(pose(c.k, { d: Math.min(1, c.t / 0.75) }), sx(c.x), sy(c.z), c.f);
      g.globalAlpha = 1;
    });
  A.sort((a, b) => a.z - b.z);
  if (G2.on) castAll();
  for (const a of A) a.f();
  if (B) {
    for (const d of B.dr) {
      shad(sx(d.x), sy(d.z), 0.22, 0.2);
      const c = pose('ally', { i: d.i * 2 });
      put(c, sx(d.x), sy(d.z, d.y), d.a > 1.6 ? 1 : 0, Math.max(-0.3, Math.min(0.3, (d.vx || 0) * 0.1)), 1, 0.9);
    }
    for (const q of B.sh) {
      if (q.ice) {
        const k = q.t / q.dur,
          x = q.x + (q.tx - q.x) * k,
          z = q.z + (q.tz - q.z) * k,
          y = 0.9 - 0.5 * k + Math.sin(k * 3.14) * 0.5 + (q.e.E.kind === 'air' ? k : 0);
        shad(sx(x), sy(z), 0.12, 0.2);
        put(frameOf('icep', 'drone', DR.MISC.ice), sx(x), sy(z, y), 0, Math.atan2(q.tz - q.z, q.tx - q.x), 1, 1.1);
        if (!paused && rf(1)) pt('flake', x, z, y, { l: 0.3, s0: 0.09, s1: 0.03, c: '#dff8ff' });
        continue;
      }
      const k = q.t / q.dur,
        a = q.t / q.dur + 0.03,
        X = t => q.x + (q.tx - q.x) * t,
        Z = t => q.z + (q.tz - q.z) * t,
        ay = q.e.E.kind === 'air' ? 1.4 : 0.3,
        Y = t => 1 + (ay - 1) * t + Math.sin(t * Math.PI) * 1.5,
        r = Math.atan2(sy(Z(a), Y(a)) - sy(Z(k), Y(k)), sx(X(a)) - sx(X(k)));
      shad(sx(X(k)), sy(Z(k)), 0.15, 0.2);
      put(frameOf('rk', 'drone', DR.MISC.rocket), sx(X(k)), sy(Z(k), Y(k)), 0, r);
      if (!paused && rf(1)) {
        pt('fire', X(k), Z(k), Y(k), { l: 0.14, s0: 0.17, s1: 0.05 });
        puff(X(k), Z(k), Y(k), 1, 0.42, '#f3ecd8', 0.5);
      }
    }
  }
  for (const f of flying) {
    const k = Math.min(1, f.t / f.m),
      x = f.x0 + (f.x - f.x0) * k,
      z = f.z0 + (f.z - f.z0) * k,
      y = f.y0 * (1 - (f.k === 'rocket' ? k * 0.7 : k * (f.h ? 1 : k))) + Math.sin(k * Math.PI) * f.h;
    shad(sx(x), sy(z), 0.12 + k * 0.06, 0.25);
    if (f.warn) {
      g.globalAlpha = 0.55;
      range(f.x, f.z, f.warn, '#ff3a2a', 1);
      g.globalAlpha = 1;
    }
    if (f.k === 'shell') {
      g.globalAlpha = 0.5;
      range(f.x, f.z, 1.4 * (1.5 - k * 0.5), '#ff6a3a', 1);
      g.globalAlpha = 1;
    }
    put(
      frameOf(f.k, 'drone', DR.MISC[f.k]),
      sx(x),
      sy(z, y),
      0,
      f.k === 'bomb' ? f.t * 9 : f.k === 'rocket' ? Math.atan2(f.z - f.z0, f.x - f.x0) : 0
    );
    if (f.k === 'rocket' && !paused && rf(1)) puff(x, z, y, 1, 0.5, '#f3ecd8', 0.5);
  }
  pass = 0;
  for (const p of P) if (p.t === 'puff') particle(p);
  pass = 1;
  for (const p of P) particle(p);
  for (const t of tracers) {
    if (t.z) {
      const p = zig(sx(t.a[0]), sy(t.a[1], t.a[2]), sx(t.b[0]), sy(t.b[1], t.b[2]), t.s + Math.floor(t.l * 40), u * 0.22, 7);
      g.globalAlpha = Math.min(1, (t.l / t.m) * 1.6);
      poly(p, u * 0.17, '#4a8aff');
      poly(p, u * 0.07, '#f0fbff');
      g.globalAlpha = 1;
      continue;
    }
    const k = t.l / t.m,
      w = (t.w * u) / 34,
      f = t.w > 6 ? 0 : 1 - k,
      ax = sx(t.a[0]),
      ay = sy(t.a[1], t.a[2]),
      bx = sx(t.b[0]),
      by = sy(t.b[1], t.b[2]),
      x0 = ax + (bx - ax) * f * 0.6,
      y0 = ay + (by - ay) * f * 0.6;
    g.lineCap = 'round';
    g.globalAlpha = Math.min(1, k * 1.5);
    g.lineWidth = w * (t.w > 6 ? k : 1);
    g.strokeStyle = t.c;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(bx, by);
    g.stroke();
    g.globalAlpha = 1;
  }
  for (const r of rings) {
    const k = 1 - r.l / r.m;
    g.globalAlpha = 1 - k;
    g.lineWidth = 4;
    g.strokeStyle = r.c;
    g.beginPath();
    const R = r.r * (0.3 + 0.7 * Math.sqrt(k)) * u;
    g.ellipse(sx(r.x), sy(r.z), R, R / S.KZ, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  if (B) {
    for (const e of B.en)
      if ((e.hp < e.max || e.E.boss) && !(e.fa < 0.6))
        bar(
          sx(e.x),
          sy(
            e.z,
            BARY[e.k]
              ? BARY[e.k]
              : e.E.kind === 'air'
                ? 1.85
                : e.E.boss
                  ? air2(e)
                    ? 2.55
                    : 2.05
                  : e.k === 'heli'
                    ? 2.45
                    : e.k === 'tank'
                      ? 1.35
                      : e.k === 'apc'
                        ? 1.15
                        : e.k === 'jeep'
                          ? 1.2
                          : e.k === 'shield' || e.E.hero
                            ? 1.14
                            : AI.who(e.k)
                              ? 1.14
                              : 0.98
          ),
          e.E.boss && !e.E.hero
            ? 1.7
            : e.E.hero
              ? 0.9
              : e.k === 'plane' || e.k === 'cargo'
                ? 1.3
                : e.k === 'yeti' || e.k === 'gen'
                  ? 0.9
                  : e.k === 'tank'
                    ? 1
                    : 0.55,
          e.hp / e.max,
          e.hp > e.max * 0.35 ? '#ff5a3a' : '#ffb02e'
        );
    for (const d of B.df)
      if (!(d.dead > 0) && d.hp < d.max - 0.5)
        bar(
          sx(d.x),
          sy(d.z, d.kind === 'tank' ? 1.05 + d.lv * 0.09 : d.kind === 'hero' ? 1.15 : AI.on ? 1.12 : 0.98),
          d.kind === 'tank' ? 1 : d.kind === 'hero' ? 0.7 : 0.5,
          d.hp / d.max,
          '#7be04a'
        );
  }
  if (B) for (const b of B.beams) beamDraw(b);
  for (const b of bolts) boltDraw(b);
  for (const j of jets)
    if (j.up || j.fly) {
      const x = j.up ? j.x + j.t * 5 : j.x + j.t * 11,
        z = j.z,
        h = j.up ? j.t * j.t * 1.3 : 2.7;
      if (!j.up) shad(sx(x), sy(z), 1.3, 0.2);
      put(
        pose('plane', { w: j.t * 4, a: 9 }),
        sx(x),
        sy(z, h),
        0,
        j.up ? -0.24 * Math.min(1, j.t * 1.5) : 0,
        1,
        j.up ? 1 + j.t * 0.06 : 1.25
      );
    }
  for (const j of jets)
    if (!j.up && !j.fly) {
      const d = j.t * 17,
        x = j.x + Math.cos(j.a) * d,
        z = j.z + Math.sin(j.a) * d;
      live(sx(x), sy(z), () => {
        g.rotate(j.a);
        g.fillStyle = 'rgba(42,23,18,.25)';
        g.beginPath();
        g.ellipse(0, 0, 110, 42, 0, 0, TAU);
        g.fill();
      });
      live(
        sx(x),
        sy(z, 3.6),
        () => {
          g.rotate(j.a);
          g.fillStyle = '#ffffff55';
          g.beginPath();
          g.moveTo(-110, -9);
          g.lineTo(-620, 0);
          g.lineTo(-110, 9);
          g.fill();
          DR.use(g);
          DR.MISC.jet();
        },
        1.5
      );
    }
  for (const f of floats) {
    const k = 1 - f.l / f.m,
      pop = f.w ? (k < 0.15 ? (k / 0.15) * 1.25 : 1.25 - Math.min(0.25, (k - 0.15) * 1.5)) : 1;
    g.save();
    g.globalAlpha = Math.min(1, (f.l / f.m) * 3);
    g.translate(sx(f.x), sy(f.z, f.y + k * (f.w ? 0.15 : 0.6)));
    g.rotate(f.r);
    g.scale(pop, pop);
    txt(f.t, 0, 0, f.s * u, f.c);
    g.restore();
  }
  sky();
  if (B) weatherDraw();
  for (const q of says) bubble(q);
  drawCoinF(paused ? 0 : Math.min(0.05, FK / 60));
}
let pass = 1; // a füstpamacsok előbb a körvonalukat rajzolják ki, így egy felhővé olvadnak össze
// ---- villámív két pont közt ----
function arc(a, b, w) {
  tracers.push({ a, b, c: '#dff6ff', w: 2.6 * w, l: 0.16, m: 0.16, z: 1, s: Math.random() * 99 });
}
function zig(ax, ay, bx, by, sd, amp, n) {
  const p = [[ax, ay]],
    q = Math.hypot(bx - ax, by - ay) || 1,
    nx = -(by - ay) / q,
    ny = (bx - ax) / q;
  for (let i = 1; i < n; i++) {
    const k = i / n,
      o = Math.sin(sd + i * 12.98) * amp * Math.sin(k * Math.PI) ** 0.5;
    p.push([ax + (bx - ax) * k + nx * o, ay + (by - ay) * k + ny * o]);
  }
  p.push([bx, by]);
  return p;
}
const poly = (p, w, c) => {
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = w;
  g.strokeStyle = c;
  g.stroke();
};
function boltDraw(b) {
  const k = b.l / b.m,
    p = zig(sx(b.cx) + 8, sy(b.cz, 3.6), sx(b.x), sy(b.z, 0.1), b.s + Math.floor(b.l * 30), cam.u * 0.5, 9);
  g.globalAlpha = Math.min(1, k * 2);
  poly(p, cam.u * 0.26, '#6aa8ff');
  poly(p, cam.u * 0.12, '#fff');
  g.globalAlpha = 1;
}
function beamDraw(b) {
  const k = Math.min(1, b.l * 5, (b.m - b.l) * 6),
    x = sx(b.x),
    y = sy(b.z),
    u = cam.u,
    w = b.r * u * k * (1 + Math.sin(time * 40) * 0.06),
    q = g.createLinearGradient(x - w, 0, x + w, 0);
  q.addColorStop(0, 'rgba(255,120,40,0)');
  q.addColorStop(0.3, 'rgba(255,150,50,.75)');
  q.addColorStop(0.5, 'rgba(255,252,220,1)');
  q.addColorStop(0.7, 'rgba(255,150,50,.75)');
  q.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = q;
  g.fillRect(x - w, y - vh - 60, w * 2, vh + 60);
  g.fillStyle = 'rgba(255,170,60,.8)';
  g.beginPath();
  g.ellipse(x, y, w * 1.05, w * 0.42, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#fffbe0';
  g.beginPath();
  g.ellipse(x, y, w * 0.55, w * 0.22, 0, 0, TAU);
  g.fill();
  if (!paused) {
    if (rf(0.7)) pt('fire', b.x + rnd(b.r * 0.7), b.z + rnd(0.2), 0.1, { vy: 2 + Math.random() * 2, l: 0.4, s0: 0.16, s1: 0.03 });
    if (rf(0.3)) bits(b.x, b.z, 0.1, 1, '#ffb02e', 3, 0.07);
    if (rf(0.2)) decals.push({ x: b.x, z: b.z, r: b.r * 0.6, l: 5, s: Math.random() * 6 });
    cam.sh = Math.max(cam.sh, 0.03);
  }
}
// ---- a pályák különleges elemei ----
const GIM = {
  sluice: ['Zsilip', 'Áradat söpör végig a hidakon.'],
  valve: ['Olajszelep', 'Olajat enged az útra: lassít, és meggyújtható.'],
  block: ['Omladozó ház', 'Rádől az útra. Csak egyszer!'],
  pump: ['Olajkút', 'Némi pénzt ad.'],
  hay: ['Szénakazal', 'Vajon mi zörög benne?'],
  coffee: ['Kávéautomata', 'Meggyógyítja a hősödet.'],
  ctower: ['Irányítótorony', 'Felszállási tilalom: a gépek 9 mp-re megállnak a kifutón, a repülők elkábulnak.'],
  cart: ['Poggyászvonat', 'Visszafelé végigszáguld az alsó úton, és mindenkit elsodor.'],
  cannon: ['Zsákmányolt ágyú', 'A legsűrűbb csapatba lő, és nagyot robban.'],
  aval: ['Hópárkány', 'Lavina az útra: nagyot sebez és megfagyaszt. Csak egyszer!']
};
function drawGim(q, i) {
  const x = sx(q.x),
    y = sy(q.z),
    rdy = q.cdT <= 0 && !(q.once && q.used),
    hot =
      rdy &&
      (q.k === 'ctower'
        ? B.en.some(e => e.p === 'rw' || e.E.kind === 'air')
        : q.k === 'cart'
          ? B.en.some(e => e.E.kind !== 'air' && S.dst(e.x, e.z, q.px, q.pz) < 6 && e.z > 4.6)
          : q.k === 'cannon'
            ? B.en.length > 2
            : q.k === 'aval'
              ? B.en.some(e => e.E.kind !== 'air' && S.dst(e.x, e.z, q.px, q.pz) < 2.6)
              : (q.k !== 'block' && q.k !== 'sluice' && q.k !== 'valve') ||
                B.en.some(
                  e => S.dst(e.x, e.z, q.px === undefined ? -10.4 : q.px, q.pz === undefined ? (e.z > 0 ? 3.8 : -4.6) : q.pz) < 2.3
                ));
  if (!vis(q.x, q.z, 2.4)) return;
  let top = 1.3;
  if (q.k === 'sluice') {
    const o = q.t0 && time - q.t0 < 2.2 ? 1 : 0;
    put(
      frameOf('slu' + o, 'misc2', () => {
        g0t(60, () => DR.MISC.sluice(o));
      }),
      x,
      y,
      0,
      0,
      1,
      0.92
    );
    top = 1.25;
  } else if (q.k === 'valve') {
    const a = q.t0 && time - q.t0 < 1 ? Math.floor((time - q.t0) * 12) : 0;
    put(
      frameOf('valv' + (a % 6), 'drone', () => DR.MISC.valve(((a % 6) / 6) * 1.57)),
      x,
      y
    );
    top = 1.1;
    if (q.t0 && time - q.t0 < 1.3 && !paused)
      for (let j = 0; j < 3; j++)
        pt('flake', q.x, q.z + 0.2, 0.4, {
          vx: rnd(0.6),
          vz: 2.2 + Math.random() * 1.5,
          vy: 2,
          g: 5,
          l: 0.8,
          s0: 0.13,
          s1: 0.1,
          c: '#2a2026'
        });
  } else if (q.k === 'coffee') {
    const o = rdy ? 1 : 0;
    put(
      frameOf('cof' + o, 'tow', () => DR.MISC.coffee(o)),
      x,
      y,
      0,
      0,
      1,
      1.05
    );
    top = 1.25;
  } else if (q.k === 'block') {
    const f = q.t0 ? Math.min(1, (time - q.t0) / 0.85) : 0;
    if (f >= 1) {
      put(
        frameOf('blr', 'tow', () => MAP.PROPS.rubble(0)),
        x,
        y,
        0,
        0,
        1,
        1.15
      );
      return;
    }
    g.save();
    g.translate(x, y);
    g.rotate(f * f * 1.35 * (q.px < q.x - 0.5 ? -1 : 1) * 0.35);
    g.scale(1, 1 - f * f * 0.75);
    put(
      frameOf('blk', 'tall', () => MAP.PROPS.block()),
      f ? rnd(2) : 0,
      0
    );
    g.restore();
    top = 2.1;
  } else if (q.k === 'ctower') {
    const o = q.t0 && time - q.t0 < 9 ? 1 : 0;
    put(
      frameOf('ctw' + o, 'ctower', () => DR.MISC.ctower(o)),
      x,
      y,
      0,
      0,
      1,
      0.95
    );
    top = 2.35;
    if (o && !paused && rf(0.1)) rings.push({ x: q.x, z: q.z - 1.3, r: 1.6, c: '#ff6a5a', l: 0.6, m: 0.6 });
  } else if (q.k === 'cart') {
    if (B.carts.length) return;
    put(
      frameOf('cart0', 'cart', () => DR.MISC.cart(0)),
      x,
      y,
      0,
      0,
      1,
      0.95
    );
    top = 1.25;
  } else if (q.k === 'cannon') {
    const z = q.t0 && time - q.t0 < 0.8 ? Math.max(0, 1 - (time - q.t0) * 1.4) : 0,
      f = q.tx !== undefined && q.tx < q.x ? 1 : 0;
    put(
      frameOf('cann' + Math.round(z * 4), 'cannon', () => DR.MISC.cannon(Math.round(z * 4) / 4)),
      x,
      y,
      f
    );
    top = 1.3;
  } else if (q.k === 'aval') {
    const u0 = q.used ? 1 : 0;
    put(
      frameOf('aval' + u0, 'aval', () => DR.MISC.aval(u0)),
      x + (rdy && hot ? Math.sin(time * 26) * 1.2 : 0),
      y,
      0,
      0,
      1,
      1.05
    );
    top = 1.45;
  }
  if (hot) {
    const k = Math.sin(time * 5) * 3,
      yy = sy(q.z, top) + k,
      w = cam.u * 0.3;
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, yy, w * 1.12, 0, TAU);
    g.fill();
    g.fillStyle = '#ffc928';
    g.beginPath();
    g.arc(x, yy, w * 0.92, 0, TAU);
    g.fill();
    const ico = { sluice: '≈', valve: '●', block: '!', pump: '$', hay: '?', coffee: '♥', ctower: '!', cart: '»', cannon: '●', aval: '!' }[
      q.k
    ];
    g.font = `800 ${w * 1.25}px Barlow, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = INK;
    g.fillText(ico, x, yy + 1);
  }
}
const g0t = (dy, f) => {
  DR.g.translate(0, dy);
  f();
};
function gimFx(e) {
  const q = e.q;
  q.t0 = time;
  count('gims', 1);
  if (e.t) num(q.x, q.z, 1.5, e.t, '#ffe25a');
  if (q.k === 'sluice') {
    snd('wash');
    flood = { t: 0 };
  }
  if (q.k === 'valve') snd('ice2');
  if (q.k === 'ctower') {
    snd('horn');
    rings.push({ x: q.x, z: q.z, r: 3, c: '#ff6a5a', l: 0.8, m: 0.8 });
  }
  if (q.k === 'cart') {
    snd('horn');
    word(q.x, q.z, 1.7, 'DUDUU!', '#ffe25a', 0.5);
  }
  if (q.k === 'cannon') {
    snd('launch');
    cam.sh = 0.12;
    const f = q.tx < q.x ? -1 : 1;
    puff(q.x + f * 0.9, q.z, 0.8, 9, 1, '#efe6d2', 0.7);
    pt('muz', q.x + f * 0.9, q.z, 0.8, { l: 0.12, s0: 0.5, s1: 0.7, r: f < 0 ? 3.14 : 0 });
    flying.push({ k: 'bomb', x0: q.x + f * 0.8, z0: q.z, y0: 0.8, x: q.tx, z: q.tz, h: 3.4, t: 0, m: 0.85, warn: 1.9 });
  }
  if (q.k === 'aval') {
    snd('crack');
    word(q.x, q.z, 1.7, 'RECCS!', '#e8fbff', 0.5);
    for (let i = 0; i < 6; i++)
      later(i * 0.15, () => {
        const k = i / 6;
        puff(q.x + (q.px - q.x) * k, q.z + (q.pz - q.z) * k, 0.3, 9, 2, '#ffffff', 0.9);
      });
  }
  if (q.k === 'block') {
    snd('crack');
    word(q.x, q.z, 2.2, 'RECCS!', '#ffe25a', 0.55);
    puff(q.x, q.z, 0.3, 12, 1.6, '#c8bca8', 0.9);
    later(0.75, () => {
      puff(q.px, q.pz, 0.2, 22, 3, '#c8bca8', 1.2);
      bits(q.px, q.pz, 0.4, 24, ['#9a8f8c', '#6d6468', '#b8704a'], 5, 0.17);
    });
  }
  if (q.k === 'pump') {
    coin(q.x, q.z + 0.1, 12);
    snd('coin');
  }
  if (q.k === 'hay') {
    snd('chick');
    bits(q.x, q.z, 0.4, 14, ['#e8b83a', '#c8961c'], 3.5, 0.1);
    chick = { x: q.x, z: q.z, t: 0 };
    coin(q.x, q.z, 25);
  }
  if (q.k === 'coffee') {
    snd('build');
    for (let i = 0; i < 8; i++)
      pt('plus', B.hero.x + rnd(0.4), B.hero.z, 0.3 + Math.random() * 0.6, { vy: 1, l: 0.8, s0: 0.15, s1: 0.1, c: '#5fe06a' });
    say(B.hero, 'Ez kellett!', 1.5);
  }
}
let flood = null,
  chick = null;
// ---- IDŐJÁRÁS ----
function wxStart(k) {
  const el = $('#wx');
  if (!k) {
    el.hidden = true;
    snd('wind0');
    return;
  }
  const W = D.WEATHER[k];
  wxK = k;
  el.hidden = false;
  el.innerHTML = `${ic('wx_' + k, 24)}<b>${W.name}</b><i>i</i>`; // koppintásra: wxInfo (ui.js)
  toast(`<b>${W.name}!</b>${W.d}`);
  snd(k === 'rain' || k === 'storm' ? 'thunder' : 'wind0');
}
function weatherDraw() {
  const on = !!B.wx,
    k = wxK,
    u = cam.u;
  wxA += ((on ? 1 : 0) - wxA) * 0.03;
  if (wxA > 0.01 && k) {
    const dark = {
        rain: 'rgba(30,44,80,',
        storm: 'rgba(22,28,66,',
        wind: 'rgba(120,130,110,',
        sand: 'rgba(214,160,80,',
        snow: 'rgba(96,128,176,',
        fog: 'rgba(206,212,214,'
      }[k],
      al = { rain: 0.26, storm: 0.38, wind: 0.08, sand: 0.34, snow: 0.2, fog: 0.2 }[k] * wxA;
    g.fillStyle = dark + al + ')';
    g.fillRect(-20, -20, vw + 40, vh + 40);
    if (k === 'rain' || k === 'storm') {
      g.strokeStyle = 'rgba(210,232,255,' + 0.5 * wxA + ')';
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i < 90; i++) {
        const x = ((i * 97.3 + time * 210) % (vw + 60)) - 30,
          y = ((i * 53.7 + time * (760 + (i % 7) * 40)) % (vh + 60)) - 30;
        g.moveTo(x, y);
        g.lineTo(x - 5, y + 19);
      }
      g.stroke();
      if (!paused)
        for (let i = 0; i < 2; i++) {
          const [x, z] = ground(Math.random() * vw, Math.random() * vh);
          pt('ring', x, z, 0, { l: 0.3, s0: 0.03, s1: 0.16, c: '#dff0ff' });
        }
    }
    if (k === 'wind' || k === 'sand') {
      g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const p = (time * (0.5 + (i % 4) * 0.09) + i * 0.137) % 1,
          x = -160 + p * (vw + 320),
          y = ((i * 61) % vh) + Math.sin(p * 7 + i) * 16;
        g.strokeStyle = k === 'sand' ? `rgba(255,226,160,${0.4 * wxA})` : `rgba(255,255,255,${0.45 * wxA})`;
        g.lineWidth = k === 'sand' ? 5 : 2.4;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 50, y - 9, x + 100 + (i % 3) * 40, y + 3);
        if (i % 4 === 0) g.arc(x + 108 + (i % 3) * 40, y - 8, 10, 1.5, -2.4, true);
        g.stroke();
      }
      if (!paused && rf(0.35)) {
        const [x, z] = ground(-10, Math.random() * vh);
        pt('flake', x, z, 1 + Math.random(), {
          vx: 9 + Math.random() * 4,
          vz: rnd(0.6),
          vy: rnd(0.6),
          l: 2.4,
          s0: 0.1,
          s1: 0.1,
          c: k === 'sand' ? '#e8c06a' : ['#7ab11f', '#c8962c', '#5f961a'][i3r()]
        });
      }
    }
    if (k === 'snow') snowFall(150, wxA, 420);
    if (k === 'fog')
      for (let i = 0; i < 9; i++) {
        const x = ((i * 173 + time * (9 + (i % 3) * 5)) % (vw + 500)) - 250,
          y = ((i * 83) % (vh + 60)) - 30,
          R = 150 + (i % 3) * 50,
          q = g.createRadialGradient(x, y, 10, x, y, R);
        q.addColorStop(0, `rgba(232,236,238,${0.25 * wxA})`);
        q.addColorStop(1, 'rgba(232,236,238,0)');
        g.fillStyle = q;
        g.fillRect(x - R, y - R, R * 2, R * 2);
      }
  }
  for (const c of B.hail || []) {
    if (c.t < 0) continue;
    const k = c.t / c.m,
      w = 0.5 + 0.5 * Math.sin(time * (8 + k * 14)),
      y = hailY(c);
    g.globalAlpha = 0.55 + 0.45 * w;
    selRing(c.x, c.z, 1.75 - k * 0.8, '#ff4a34');
    g.globalAlpha = 1;
    put(frameOf('hail', 'drone', hailPic), sx(c.x), sy(c.z, y), 0, Math.sin(time * 7 + c.id) * 0.09, 1, 1.75 + w * 0.12);
    if (!paused && rf(0.5)) puff(c.x, c.z, y + 0.6, 1, 0.4, '#f3ecd8', 0.4);
  }
  for (const c of B.clouds) {
    const a = Math.min(1, c.t * 2, (9 - c.t) * 2),
      x = sx(c.x),
      y = sy(c.z, 3);
    shad(sx(c.x), sy(c.z), 0.8, 0.22 * a);
    g.globalAlpha = a;
    put(
      frameOf('tcl' + (Math.floor(time * 6) % 2), 'misc2', () => DR.MISC.cloud(Math.floor(time * 6) % 2)),
      x,
      y + Math.sin(time * 2) * 3,
      0,
      0,
      1,
      1.25 + Math.sin(time * 6) * 0.03
    );
    g.globalAlpha = 1;
  }
  if (flashT > 0) {
    g.fillStyle = `rgba(235,244,255,${Math.min(0.6, flashT * 3)})`;
    g.fillRect(-20, -20, vw + 40, vh + 40);
  }
}
function snowFall(n, a, w) {
  g.fillStyle = `rgba(255,255,255,${0.85 * a})`;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const q = 1.4 + (i % 3) * 0.9,
      x = ((((i * 97.3 - time * (w + (i % 5) * 14) * 0.5) % (vw + 60)) + vw + 60) % (vw + 60)) - 30 + Math.sin(time * 1.5 + i) * 7,
      y = ((i * 53.7 + time * (46 + (i % 7) * 11 + w * 0.35)) % (vh + 40)) - 20;
    g.moveTo(x + q, y);
    g.arc(x, y, q, 0, TAU);
  }
  g.fill();
}
const i3r = () => Math.floor(Math.random() * 3);
// ---- élő környezet: víz, vezetékek, lepkék, madarak, felhőárnyékok ----
function water() {
  if (!river || lvl.theme === 'snow') return;
  const u = cam.u;
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const p = ((((i * 0.97 + time * 0.55) % 1) + ((i * 0.381) % 1)) % 1) * river.len,
      o = S.at(river, p, {});
    if (bridges.some(b => Math.abs(b[1] - o.z) < 1.35)) continue;
    const off = Math.sin(i * 5.3) * 0.3,
      l = 0.22 + (i % 3) * 0.1,
      x = o.x - Math.sin(o.a) * off,
      z = o.z + Math.cos(o.a) * off,
      k = Math.sin(((time * 0.8 + i) % 1) * Math.PI);
    g.globalAlpha = 0.25 + 0.5 * k;
    g.strokeStyle = i % 4 ? '#c8f4fa' : '#1f7f9a';
    g.lineWidth = u * 0.045;
    g.beginPath();
    g.moveTo(sx(x), sy(z));
    g.quadraticCurveTo(
      sx(x + Math.cos(o.a) * l * 0.5 + 0.05),
      sy(z + Math.sin(o.a) * l * 0.5),
      sx(x + Math.cos(o.a) * l),
      sy(z + Math.sin(o.a) * l)
    );
    g.stroke();
  }
  g.globalAlpha = 1;
  if (flood) {
    if (!paused) flood.t += 0.016 * speed;
    const s0 = 3.4 + flood.t * 5.4;
    if (s0 > river.len) flood = null;
    else
      for (let i = 0; i < 9; i++) {
        const o = S.at(river, Math.max(0, s0 - i * 0.28), {});
        live(sx(o.x), sy(o.z), () => {
          g.fillStyle = i ? 'rgba(143,220,240,.55)' : '#fff';
          g.beginPath();
          g.ellipse(0, 0, 58 - i, 22, 0, 0, TAU);
          g.fill();
        });
        if (!paused && i < 2) pt('flake', o.x + rnd(0.5), o.z, 0.2, { vy: 1.5, g: 6, l: 0.4, s0: 0.12, s1: 0.04, c: '#fff' });
      }
  }
  const fk = (time * 0.13) % 1,
    fi = Math.floor(time * 0.13);
  if (fk < 0.12) {
    const o = S.at(river, river.len * [0.2, 0.52, 0.82, 0.5][fi % 4], {}),
      k = fk / 0.12;
    live(sx(o.x + k * 0.5), sy(o.z, Math.sin(k * Math.PI) * 0.7), () => {
      DR.use(g);
      g.rotate(-1 + k * 2);
      DR.O('M-12 0Q0 -9 12 0L19 -6V6L12 0Q0 9 -12 0Z', '#f08a3a', { w: 2.4, x: 2, y: 3 });
    });
    if (k > 0.85 && !paused) pt('ring', o.x + 0.5, o.z, 0, { l: 0.5, s0: 0.1, s1: 0.5, c: '#c8f4fa' });
  }
}
let CLS = null;
function cloudSh() {
  if (CLS) return CLS;
  CLS = document.createElement('canvas');
  CLS.width = 256;
  CLS.height = 128;
  const q = CLS.getContext('2d');
  for (const [x, y, r] of [
    [128, 66, 58],
    [70, 72, 44],
    [186, 72, 46],
    [150, 48, 40],
    [100, 50, 38]
  ]) {
    const e = q.createRadialGradient(x, y, 0, x, y, r);
    e.addColorStop(0, 'rgba(24,40,60,.16)');
    e.addColorStop(1, 'rgba(24,40,60,0)');
    q.fillStyle = e;
    q.fillRect(0, 0, 256, 128);
  }
  return CLS;
}
function sky() {
  if (lvl.theme === 'snow') snowFall(46, 1, 26);
  const u = cam.u;
  if (wires.length) {
    g.lineWidth = Math.max(1, u * 0.03);
    g.strokeStyle = '#2a1712cc';
    g.beginPath();
    for (const w of wires) {
      const a = sx(w[0]),
        b = sy(w[1], w[2]),
        c = sx(w[3]),
        d = sy(w[4], w[2]);
      g.moveTo(a, b);
      g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + u * 0.75, c, d);
    }
    g.stroke();
  }
  for (const b of bugs) {
    const x = b.x + Math.sin(time * 0.5 + b.p) * 1.4,
      z = b.z + Math.cos(time * 0.37 + b.p) * 0.8,
      y = 0.5 + Math.sin(time * 2 + b.p) * 0.15,
      w = Math.abs(Math.sin(time * 14 + b.p)) * 0.09 + 0.02;
    g.fillStyle = b.c;
    g.strokeStyle = INK;
    g.lineWidth = 1;
    for (const k of [-1, 1]) {
      g.beginPath();
      g.ellipse(sx(x) + k * w * u * 0.8, sy(z, y), w * u, 0.08 * u, k * 0.5, 0, TAU);
      g.fill();
      g.stroke();
    }
  }
  if (G2.on) {
    const cs = cloudSh();
    for (const c of clouds) {
      const x = ((c.x + time * 0.28 + lvl.w + 6) % (lvl.w * 2 + 12)) - lvl.w - 6,
        w = c.s * 5.4 * u;
      g.drawImage(cs, sx(x) - w / 2, sy(c.z) - w * 0.24, w, w * 0.48);
    }
  } else
    for (const c of clouds) {
      g.fillStyle = 'rgba(30,50,20,.09)';
      const x = ((c.x + time * 0.28 + lvl.w + 6) % (lvl.w * 2 + 12)) - lvl.w - 6;
      g.beginPath();
      for (const [a, b, r] of [
        [0, 0, 1],
        [-0.9, 0.1, 0.7],
        [0.95, 0.12, 0.75],
        [0.4, -0.3, 0.7]
      ]) {
        g.moveTo(sx(x + (a + r) * c.s), sy(c.z + b * c.s));
        g.ellipse(sx(x + a * c.s), sy(c.z + b * c.s), r * c.s * u, r * c.s * 0.45 * u, 0, 0, TAU);
      }
      g.fill('nonzero');
    }
  if (!birds && rf(0.0018)) birds = { x: -lvl.w - 3, z: rnd(lvl.h * 0.7), t: 0 };
  if (birds) {
    birds.t += paused ? 0 : 0.016 * FK;
    const X = birds.x + birds.t * 3.2;
    if (X > lvl.w + 4) birds = null;
    else
      for (let i = 0; i < 5; i++) {
        const x = X - Math.abs(i - 2) * 0.7,
          z = birds.z + (i - 2) * 0.55,
          f = Math.sin(time * 9 + i) * 0.16;
        shad(sx(x), sy(z), 0.16, 0.16);
        const n = Math.floor(time * 11 + i * 1.7) % 6;
        put(
          frameOf('bird' + n, 'drone', () => {
            const w = Math.sin((n / 6) * TAU) * 13;
            DR.O(`M-2 -2Q-12 ${-20 - w} -22 ${-14 - w}Q-14 ${-4 - w * 0.4} -6 3Z`, '#e8e4dc', { w: 2.6, x: 2, y: 2, h: 1 });
            DR.O('M-18 3Q-4 -7 10 -3Q18 -4 19 1Q14 6 4 6Q-6 9 -18 3Z', '#fffaf0', { w: 2.6, x: 3, y: 3, h: 1 });
            DR.F('M18 -1l8 2l-8 2Z', '#f0a020');
            DR.F(DR.E(13, -0.5, 1.3), INK);
            DR.O(`M4 -2Q-2 ${-22 - w} -12 ${-18 - w}Q-10 ${-6 - w * 0.4} -6 1Z`, '#fffaf0', { w: 2.6, x: 2, y: 2, h: 1 });
          }),
          sx(x),
          sy(z, 2.6),
          0,
          0,
          1,
          0.8
        );
      }
  }
}
function graze(dt) {
  for (const w of flock) {
    if (w.hop > 0) w.hop -= dt;
    w.t -= dt;
    if (w.t < 0) {
      w.mv = w.mv ? 0 : 1;
      w.t = w.mv ? 1 + Math.random() * 1.5 : 2 + Math.random() * 4;
      if (w.mv) {
        w.gx = w.x0 + rnd(1.3);
        w.gz = w.z0 + rnd(0.4);
      }
    }
    if (w.mv) {
      const dx = w.gx - w.x,
        dz = w.gz - w.z,
        q = Math.hypot(dx, dz);
      if (q < 0.05) w.mv = 0;
      else {
        w.x += (dx / q) * dt * 0.5;
        w.z += (dz / q) * dt * 0.5;
        w.w += dt * 0.5;
        w.a = dx < 0 ? 1 : 0;
      }
    }
  }
}
function petSheep(w) {
  w.hop = 0.35;
  say(w, pickR(D.TALK[lvl.animal || 'sheep']), 1.2);
  snd('sheep');
  count('sheep', 1);
}
// láng: előre kirajzolt, háromrétegű rajzfilmes lángcsóva, a végére füstté sötétedik
const FLM = [
  ['#ffb52e', '#ffe25a', '#fffbe0'],
  ['#ff7a22', '#ffc13a', '#fff3a0'],
  ['#e8481e', '#ff8a2a', '#ffd04a'],
  ['#a8341e', '#d8602a', '#f0903a'],
  ['#5a4640', '#74605a', '#8a7770']
];
function flameP(x, y, s, k, r, al) {
  const n = Math.min(4, Math.floor(k * 5)),
    v = Math.floor(r) % 3,
    c = frameOf('fl' + n + v, 'flm', () => {
      const q = DR.g;
      FLM[n].forEach((col, l) => {
        const R = [26, 18, 9][l];
        q.fillStyle = col;
        q.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * TAU,
            m = R * (1 + 0.15 * Math.sin(a * 3 + v * 2 + l * 0.5) + 0.07 * Math.sin(a * 5 + v + n));
          q.lineTo(Math.cos(a) * m + l * 1.5, Math.sin(a) * m + l * 2);
        }
        q.fill();
      });
    });
  g.globalAlpha = Math.max(0, Math.min(al || 0.9, (1 - k) * 2.6));
  g.save();
  g.translate(x, y);
  g.rotate(r + k * 2.2);
  const w = s * 2.46;
  g.drawImage(c.c, -w / 2, -w / 2, w, w);
  g.restore();
  g.globalAlpha = 1;
}
const glowAt = (x, y, w, a) => {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.max(0, a);
  g.drawImage(G2.glow(), x - w / 2, y - w / 2, w, w);
  g.restore();
};
function particle(p) {
  const u = cam.u,
    k = 1 - p.l / p.m,
    x = sx(p.x),
    y = sy(p.z, p.y),
    s = (p.s0 + (p.s1 - p.s0) * k) * u;
  if (x < -60 || x > vw + 60 || y < -80 || y > vh + 60) return;
  if (p.t === 'puff' && G2.on && p.c[0] === '#') {
    if (!pass) return;
    const a = G2.puff(p.c),
      c = a[(((p.r || 0) * 3) % 3) | 0] || a[0],
      w = s * 2.9;
    g.globalAlpha = Math.min(1, (1 - k) * 2.4);
    g.save();
    g.translate(x, y);
    g.rotate((p.r || 0) * 0.3 + k * 0.6);
    g.drawImage(c, -w / 2, -w / 2, w, w);
    g.restore();
    g.globalAlpha = 1;
  } else if (p.t === 'puff') {
    g.fillStyle = pass ? p.c : INK;
    g.beginPath();
    g.arc(x, y, pass ? s : s + 1.6, 0, TAU);
    g.fill();
    if (pass && s > 3) {
      g.fillStyle = '#ffffff30';
      g.beginPath();
      g.arc(x - s * 0.25, y - s * 0.3, s * 0.5, 0, TAU);
      g.fill();
    }
  } else if (p.t === 'bit') {
    g.fillStyle = INK;
    g.save();
    g.translate(x, y);
    g.rotate(p.r + p.l * 9);
    g.fillRect(-s - 1, -s * 0.7 - 1, s * 2 + 2, s * 1.4 + 2);
    g.fillStyle = p.c;
    g.fillRect(-s, -s * 0.7, s * 2, s * 1.4);
    g.restore();
  } else if (p.t === 'star') DRstar(x, y, s, p.c);
  else if (p.t === 'fire') flameP(x, y, s * 1.2, k * 1.1, p.r, 0.8);
  else if (p.t === 'fire2') flameP(x, y, s * 1.35, k, p.r);
  else if (p.t === 'flake') {
    g.fillStyle = p.c;
    g.save();
    g.translate(x, y);
    g.rotate(p.r + p.l * 6);
    g.fillRect(-s, -s * 0.35, s * 2, s * 0.7);
    g.fillRect(-s * 0.35, -s, s * 0.7, s * 2);
    g.restore();
  } else if (p.t === 'muz') {
    if (G2.on) glowAt(x, y, s * 3.4, 0.8 * (1 - k));
    g.save();
    g.translate(x, y);
    g.rotate(p.r);
    for (const [q, c] of [
      [1.3, '#ff8a2e'],
      [0.85, '#fff3a0']
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-s * 0.2 * q, 0);
      g.lineTo(s * 0.3 * q, -s * 0.5 * q);
      g.lineTo(s * 0.5 * q, -s * 0.18 * q);
      g.lineTo(s * 1.5 * q, 0);
      g.lineTo(s * 0.5 * q, s * 0.18 * q);
      g.lineTo(s * 0.3 * q, s * 0.5 * q);
      g.fill();
    }
    g.restore();
  } else if (p.t === 'blast') {
    if (G2.on) glowAt(x, y, s * 5, 1 - k * 0.8);
    const n = 11;
    for (const [q, c, w] of [
      [1, '#ff7a2e', 1],
      [0.7, '#ffc928', 0],
      [0.4, '#fff6d0', 0]
    ]) {
      const r = s * q * (k > 0.6 ? 1 - (k - 0.6) * 1.7 : 1);
      if (r <= 0) continue;
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = p.r + (i / n) * Math.PI,
          m = i % 2 ? r * 0.68 : r * (0.9 + 0.22 * Math.sin(i * 5 + p.r));
        g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m * 0.88);
      }
      g.closePath();
      if (w) {
        g.lineJoin = 'round';
        g.lineWidth = u * 0.09;
        g.strokeStyle = INK;
        g.stroke();
      }
      g.fillStyle = c;
      g.fill();
    }
  } else if (p.t === 'shock') {
    // lökéshullám: gyorsan táguló, vékonyodó fehér gyűrű
    const q = 1 - (1 - k) * (1 - k),
      r = (p.s0 + (p.s1 - p.s0) * q) * u;
    g.globalAlpha = (1 - k) * 0.85;
    g.strokeStyle = '#fff6d8';
    g.lineWidth = Math.max(1, u * 0.16 * (1 - k));
    g.beginPath();
    g.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  } else if (p.t === 'ember') {
    glowAt(x, y, s * 7, (1 - k) * 0.7);
    g.fillStyle = k < 0.5 ? '#ffe25a' : '#ff8a2e';
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.fill();
  } else if (p.t === 'soul') {
    // elesett katona kis fantomja: integet, ringatózik, elhalványul
    const n = Math.floor(time * 6 + p.r) % 4;
    g.globalAlpha = Math.min(1, k * 6, (1 - k) * 1.8) * 0.82;
    put(
      frameOf('soul' + n, 'misc2', () => {
        const w = Math.sin((n / 4) * TAU) * 3;
        DR.O(`M-13 13Q-17 -22 0 -23Q17 -22 13 13Q${9 + w} 7 ${6 + w} 13Q${3 + w} 19 ${w} 13Q${-3 + w} 7 ${-6 + w} 13Q${-10 + w} 18 -13 13Z`, '#ffffff', { w: 2.6, x: 5, y: 3, h: 0, oc: '#5a6a9a' });
        DR.O(`M-13 -4Q-22 ${-6 - w} -21 ${-13 - w * 2}Q-15 -12 -12 -10Z`, '#ffffff', { w: 2.4, flat: 1, oc: '#5a6a9a' });
        DR.O(`M13 -4Q22 ${-6 + w} 21 ${-13 + w * 2}Q15 -12 12 -10Z`, '#e4ecfb', { w: 2.4, flat: 1, oc: '#5a6a9a' });
        DR.F(DR.E(-5, -9, 2.4, 3.6), '#33406e');
        DR.F(DR.E(5, -9, 2.4, 3.6), '#33406e');
        DR.F(DR.E(0, -1, 2.6, 2), '#33406e');
      }),
      x + Math.sin(time * 3 + p.r) * u * 0.07,
      y,
      0,
      0,
      1,
      0.8
    );
    g.globalAlpha = 1;
  } else if (p.t === 'ring') {
    g.globalAlpha = 1 - k;
    g.strokeStyle = p.c;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, s, s * 0.4, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  } else if (p.t === 'slash') {
    g.save();
    g.translate(x, y);
    if (p.r) g.scale(-1, 1);
    g.globalAlpha = 1 - k;
    g.lineCap = 'round';
    for (const [w, c] of [
      [0.34, INK],
      [0.24, '#9ff06a'],
      [0.1, '#fff']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w * u * (1 - k * 0.6);
      g.beginPath();
      g.arc(-s * 0.4, 0, s, -1.1 + k * 0.4, 1.1);
      g.stroke();
    }
    g.restore();
  } else if (p.t === 'coin') {
    const w = Math.abs(Math.cos(p.l * 14)) * s + 1;
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(x, y, w + 1.5, s + 1.5, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ffc928';
    g.beginPath();
    g.ellipse(x, y, w, s, 0, 0, TAU);
    g.fill();
  } else if (p.t === 'plus') {
    g.fillStyle = INK;
    g.fillRect(x - s - 1, y - s * 0.4 - 1, s * 2 + 2, s * 0.8 + 2);
    g.fillRect(x - s * 0.4 - 1, y - s - 1, s * 0.8 + 2, s * 2 + 2);
    g.fillStyle = p.c;
    g.fillRect(x - s, y - s * 0.4, s * 2, s * 0.8);
    g.fillRect(x - s * 0.4, y - s, s * 0.8, s * 2);
  } else if (p.t === 'conf') {
    g.fillStyle = p.c;
    g.save();
    g.translate(x, y);
    g.rotate(p.r + time * 4);
    g.fillRect(-s, -s * 0.5 * Math.cos(time * 6 + p.r), s * 2, s * Math.cos(time * 6 + p.r));
    g.restore();
  }
}
function bubble(q) {
  const o = q.o,
    h = o === HQ ? 1.25 : o.E ? (o.E.hero ? 1.3 : 2.4) : o.x0 !== undefined ? 0.7 : 1.25,
    k = Math.min(1, (q.m - q.l) * 7, q.l * 6);
  if (o.dead > 0 || k <= 0) return;
  g.font = '700 14px Barlow, sans-serif';
  const w = g.measureText(q.t).width + 22,
    H = 30,
    px = sx(o.x),
    x = Math.max(w / 2 + 8, Math.min(vw - w / 2 - 8, px)),
    y = Math.max($('#rivals').childElementCount && Math.abs(px - vw / 2) < 170 ? 104 : 74, sy(o.z, h));
  if (px < -40 || px > vw + 40) return;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  const tip = Math.max(-w / 2 + 14, Math.min(w / 2 - 14, px - x)),
    p = new Path2D();
  p.roundRect(-w / 2, -H - 9, w, H, 10);
  const p2 = new Path2D();
  p2.moveTo(tip - 7, -11);
  p2.lineTo(tip, 0);
  p2.lineTo(tip + 7, -11);
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke(p);
  g.stroke(p2);
  g.fillStyle = '#fffaf0';
  g.fill(p);
  g.fill(p2);
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(q.t, 0, -H / 2 - 8.5);
  g.restore();
}
// ---- idő ----
let lastT = 0;
function advance(dt) {
  for (const p of P) {
    p.l -= dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.y += p.vy * dt;
    p.vy -= p.g * dt;
    if (p.y < 0 && p.g) {
      p.y = 0;
      p.vy *= -0.35;
      p.vx *= 0.6;
    }
    if (p.t === 'puff') {
      p.vx *= 1 - 2.4 * dt;
    }
  }
  P = P.filter(p => p.l > 0);
  for (const a of [tracers, floats, rings, decals, says]) for (const o of a) o.l -= dt;
  tracers = tracers.filter(o => o.l > 0);
  floats = floats.filter(o => o.l > 0);
  rings = rings.filter(o => o.l > 0);
  decals = decals.filter(o => o.l > 0);
  says = says.filter(o => o.l > 0 && !(o.o.hp <= 0));
  for (const c of corpses) c.t += dt;
  corpses = corpses.filter(c => c.t < 2.4);
  for (const f of flying) {
    f.t += dt;
    if (f.t >= f.m && f.f) f.f();
  }
  flying = flying.filter(f => f.t < f.m);
  for (const j of jets) j.t += dt;
  jets = jets.filter(j => j.t < (j.up ? 3 : j.fly ? 2.8 : 1.5));
  for (const b of bolts) b.l -= dt;
  bolts = bolts.filter(b => b.l > 0);
  if (flashT > 0) flashT -= dt;
  if (B)
    for (const t of B.tw) {
      t.kick = Math.max(0, (t.kick || 0) - dt * (t.k === 'gun' ? 14 : t.k === 'tesla' ? 5 : t.k === 'rail' ? 1.6 : t.k === 'sat' ? 1 : 3));
      if (t.lt !== undefined) t.lt += dt;
      if (t.door > 0) t.door -= dt;
    }
  cam.sh *= Math.pow(0.002, dt);
}
// kamera ráközelít egy pontra, ha a játékos épp nem mozgatja
function focus(x, z, u) {
  if (cam.hold || performance.now() - lastM < 1500) return;
  const v = Math.abs(sx(x) - vw / 2) < vw * 0.3 && Math.abs(sy(z) - vh / 2) < vh * 0.28;
  if (v && u) look(cam.x + (x - cam.x) * 0.5, cam.z + (z - cam.z) * 0.5, Math.max(cam.tu, u));
}
function frame(n) {
  requestAnimationFrame(frame);
  if (s.fps && n - lastT < 1000 / s.fps - 2.5) return;
  const t0 = performance.now();
  cacheTick();
  const raw = Math.max(0, Math.min(0.05, (n - lastT) / 1000 || 0));
  lastT = n;
  FK = Math.min(2, raw * 60);
  showFps(n);
  time += paused ? 0 : raw;
  if (scene === 'title') {
    titleScene(raw);
    return;
  }
  if (scene === 'map') {
    mapScene(raw);
    return;
  }
  if (scene === 'base') {
    baseScene(raw);
    return;
  }
  slow = Math.max(0, slow - raw);
  const dt = paused || TR.freeze ? 0 : raw * D.PACE.speed * (B && !B.over ? speed : 1) * (slow > 0 ? 0.28 : 1);
  if (B && dt) {
    let r = dt;
    while (r > 1e-6 && !paused) {
      const h = Math.min(0.025, r);
      B.step(h);
      r -= h;
    }
    events();
  }
  advance(dt);
  graze(dt);
  for (const t of timers) t.t -= t.real ? raw : dt;
  const due = timers.filter(t => t.t <= 0);
  timers = timers.filter(t => t.t > 0);
  for (const t of due) if (t.b === B) t.f();
  if (!cam.hold) {
    if (Math.abs(cam.vx) + Math.abs(cam.vz) > 0.05) {
      cam.tx += cam.vx * raw;
      cam.tz += cam.vz * raw;
      const f = Math.pow(0.006, raw);
      cam.vx *= f;
      cam.vz *= f;
      clampCam(cam);
    }
  }
  const k = 1 - Math.exp(-(cam.hold ? 40 : 9) * raw);
  cam.u += (cam.tu - cam.u) * k;
  cam.x += (cam.tx - cam.x) * k;
  cam.z += (cam.tz - cam.z) * k;
  if (B) {
    render(dt);
    hud();
    // amelyik képkocka új képek készítése miatt volt lassú, az nem számít a készülék lassúságának
    if (genOld < 2) watchSpeed(n - (frame.p || n));
    frame.p = n;
    warmStep(performance.now() - t0);
  }
}
