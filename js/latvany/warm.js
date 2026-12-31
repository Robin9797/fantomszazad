// ===== KÉPEK ELŐKÉSZÍTÉSE =====
// Egy figura minden mozdulatát egyszer kell megrajzolni. Ha ez a csata hevében történne, akadozna a játék,
// ezért a pálya figurái és a pakli tornyai apránként, a csata elejétől előre elkészülnek, a hullámok sorrendjében.
'use strict';
const WARM = { q: [], n: 0 }; // q: hátralévő teendők, n: képkockaszámláló harc közben (ott csak minden tizedikben dolgozik)
// egy figura összes mozdulata: [állapot, játékidő] párok a pose() számára
function warmPoses(k) {
  const ai = AI.who(k),
    out = [],
    add = (st, t) => out.push([st, t]),
    steps = (n, f) => {
      for (let i = 0; i < n; i++) f((i + 0.5) / n, i);
    };
  if (ai && ai[0] === 't') {
    steps(4, (_, i) => add({ a: 9, mv: 1, w: (i + 0.5) / 9 }));
    add({ a: 9 });
    steps(6, q => add({ a: q * 0.34 }));
    return out;
  }
  if (VEH[k]) {
    const m = VEH[k] === 'tank' ? 7 : 6;
    for (const a of [9, 0.05, 0.17, 0.28]) steps(8, q => add({ a, w: (q * TAU) / m }));
    return out;
  }
  if (k === 'heli' || k === 'raider' || k === 'drone' || k === 'ally') {
    steps(6, (_, i) => add({ a: 9 }, (i + 0.5) / 24));
    if (k === 'heli') steps(6, (_, i) => add({ a: 0.1 }, (i + 0.5) / 24));
    return out;
  }
  steps(14, q => add({ a: 9, mv: 1, w: (q * TAU) / 11 }));
  steps(7, q => add({ a: q * 0.26 }));
  steps(7, q => add({ a: q * 0.42, m: 1 }));
  steps(14, q => add({ d: q }));
  if (ai) steps(15, (_, i) => add({ a: 9 }, (i + 0.5) / 7));
  else {
    steps(14, (_, i) => add({ a: 9 }, ((i + 0.5) / 28) * 4.2));
    add({ a: 9 }, 4.1);
  }
  if (k === 'viper' || k === 'buldo2') steps(5, q => add({ a: 9, u: q }));
  return out;
}
function warmStart() {
  // másik pálya (vagy tele tár és másik pakli): az előző képei ne foglalják a helyet
  const dk = Object.keys(B.lo.towers).join();
  if (WARM.id !== B.L.id || (WARM.dk !== dk && cacheB > CMAX * 0.6)) cacheClear();
  WARM.dk = dk;
  WARM.id = B.L.id;
  const seen = new Set(),
    q = [];
  const fig = k => {
    if (seen.has(k)) return;
    seen.add(k);
    for (const [st, t] of warmPoses(k))
      q.push(() => {
        const t0 = time;
        if (t !== undefined) time = t; // az álló és repülő mozdulat az órától függ
        pose(k, st);
        time = t0;
      });
  };
  const foe = k => {
    const E = D.ENEMIES[k];
    if (!E || (E.boss && !E.hero)) return; // a főellenségeket élőben rajzolja a játék
    if (k === 'merc') for (const v of ['merc', 'merc_1', 'merc_2']) fig(v);
    else if (k === 'runner') for (const v of ['runner', 'runner_1']) fig(v);
    else fig(k);
    if (k === 'plane') for (const v of ['para', 'cargo', 'comm']) fig(v);
    if (E.crew) foe('merc');
  };
  const deck = Object.keys(B.lo.towers),
    has = k => deck.includes(k),
    tower = l => {
      for (const k of deck) {
        const pn = paintOf({ k });
        if (AI.ok() && AI.TK[k]) q.push(() => AI.warmTower(k, l, pn));
        else {
          const flag = k === 'bar' || k === 'tank';
          for (let f = 0; f < (flag ? 8 : 1); f += 2) q.push(() => towerFrame(k, l, false, f, pn));
          if (k === 'bar') for (let f = 0; f < 8; f += 2) q.push(() => towerFrame(k, l, true, f, pn));
        }
      }
    },
    // a forgó felső rész minden iránya
    turret = l => {
      for (const k of deck) {
        if (NOTT[k] || k === 'radar') continue;
        const pn = paintOf({ k }),
          N = new Set();
        for (let n = -20; n <= 20; n++) N.add(FIXD[k] ? 0 : G2.on && DR.FLAT[k] ? Math.round((DR.tilt((n * Math.PI) / 40) / Math.PI) * 40) : n);
        for (const n of N) q.push(() => turFrame(k, l, n, 0, 0, false, 0, pn));
      }
    };
  tower(1);
  fig('hero');
  const waves = B.L.waves;
  for (const w of waves.slice(0, 2)) for (const [k] of w) foe(k);
  if (has('bar')) for (const v of ['gi', 'gi_1', 'gi_2']) fig(v);
  if (has('tank')) fig('myt1');
  if (B.troop) for (const v of ['gi', 'gi_1', 'gi_2']) fig(v);
  if (has('dock')) fig('ally');
  turret(1);
  if ('squad' in B.cd) fig('squad');
  tower(2);
  for (const w of waves.slice(2, 5)) for (const [k] of w) foe(k);
  tower(3);
  if (has('tank')) for (const v of ['myt2', 'myt3']) fig(v);
  if (B.troop >= D.TROOP.med) fig('smed');
  if (B.troop >= D.TROOP.storm) fig('roham');
  for (const w of waves.slice(5, 8)) for (const [k] of w) foe(k);
  tower(4);
  if (has('bar')) for (const v of ['gi4', 'gi4_1', 'gi4_2']) fig(v);
  if (has('tank')) fig('myt4');
  for (const w of waves.slice(8)) for (const [k] of w) foe(k);
  // a magasabb szintű felső részek csak a végén: ha a képtár betelik, ezek készülnek menet közben
  const n0 = q.length;
  for (const l of [2, 3, 4]) turret(l);
  WARM.low = q.length - n0;
  WARM.q = q.reverse(); // hátulról fogy, így olcsó a kivétel
}
// képkockánként hívja a view.js; used: ennyi ms ment el eddig ebben a képkockában
function warmStep(used) {
  if (!WARM.q.length || !B) return;
  // tele a tár: ami már kész, azt ne szorítsa ki az, ami csak később kell
  if (cacheB > CMAX * 0.97) return;
  // álló képnél (párbeszéd, szünet) sok idő jut rá, az első hullám előtt közepes, harc közben csak annyi, ami nem látszik
  const still = paused || !$('#dlg').hidden,
    calm = still || !B.wave || !B.en.length;
  if (!calm && (WARM.q.length <= WARM.low || ++WARM.n % 10 || genMs > 0 || used > 4)) return; // a lista vége harc közben nem sürgős
  const end = performance.now() + (still ? 24 : calm ? Math.max(2, 7 - used) : 1);
  do {
    const g0 = genMs;
    genMs = 0; // előkészítéskor mindig a valódi kép készüljön el, ne a helyettesítő
    WARM.q.pop()();
    genMs += g0;
  } while (WARM.q.length && performance.now() < end);
}
