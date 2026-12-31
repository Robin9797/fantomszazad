// ===== MENTÉS: helyi tartalék, felhő, kód, pótlás, félbemaradt csata =====
// A haladás a telefonon ÉS a játékos Claude-fiókjához kötött, privát tárban is megvan. A felhő csak akkor él, ha a játékos be van jelentkezve.
const BKEY = 'fantomszazad-1-tartalek',
  WKEY = 'fantomszazad-1-csata',
  OKEY = 'fantomszazad-1-regi'; // az előző évad félretett mentése
const lsGet = k => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  },
  lsSet = (k, v) => {
    try {
      v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
const okSave = o => o && typeof o === 'object' && o.v === 1 && o.towers && o.stars,
  sum = (o, f) => Object.values(o || {}).reduce((a, q) => a + f(q), 0);
const oldEra = o => (o.era || 1) < D.ERA; // előző évadból való mentés: nem töltjük be magától
// mennyi haladás van egy mentésben: ez dönti el, melyik a „nagyobb”
const progress = o =>
  sum(o.stars, q => q * 40) +
  sum(o.towers, t => (t.l - 1) * 25 + Math.min(20, t.c || 0)) +
  sum(o.base, q => (q || 0) * 25) +
  sum(o.heroes, h => (h.xp || 0) * 0.1) +
  sum(o.items, q => q * 8) +
  (o.money || 0) * 0.02;
const FRESH = progress(D.freshSave()) + 12,
  newer = (a, b) => {
    const d = progress(a) - progress(b);
    return a.sid !== b.sid || Math.abs(d) > 60 ? d > 0 : (a.at || 0) > (b.at || 0);
  };
// új évad: a régi mentések közül a legtöbb haladást tartalmazó félrekerül, és tiszta lap indul
function eraArchive(key) {
  const old = [key, BKEY].filter(k => {
    const o = lsGet(k);
    return okSave(o) && oldEra(o);
  });
  if (!old.length) return;
  const best = [...old.map(lsGet), lsGet(OKEY)].filter(okSave).sort((a, b) => progress(b) - progress(a))[0];
  lsSet(OKEY, best);
  if (!okSave(lsGet(OKEY))) return; // nem sikerült eltenni: semmit sem törlünk (firstSave akkor sem tölti be)
  for (const k of old) lsSet(k, null);
  lsSet(WKEY, null);
}
// indításkor: a fő mentés, vagy ha az eltűnt, a tartalék
function firstSave(key) {
  eraArchive(key);
  const a = lsGet(key),
    b = lsGet(BKEY),
    A = okSave(a) && !oldEra(a) ? a : null,
    B0 = okSave(b) && !oldEra(b) ? b : null;
  return A && B0 ? (progress(A) < FRESH && progress(B0) > FRESH ? B0 : A) : A || B0;
}
function keepLocal() {
  if (progress(s) < FRESH) return;
  const b = lsGet(BKEY);
  if (!okSave(b) || oldEra(b) || b.sid === s.sid || progress(s) >= progress(b)) lsSet(BKEY, s);
}
// ---- felhő ----
const cloud = { st: 'wait', ref: null, bak: null, busy: 0, last: '', at: 0, tm: 0, pend: null };
const body = o => ({ v: 1, sid: o.sid || '', at: o.at || 0, score: Math.round(progress(o)), json: JSON.stringify(o) }),
  unbody = d => {
    try {
      const o = JSON.parse(d.json);
      return okSave(o) ? o : null;
    } catch (e) {
      return null;
    }
  };
async function cloudInit() {
  try {
    if (!window.claude || !claude.use) {
      cloud.st = 'none';
      return;
    }
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]),
      id = db && user ? await user.id() : null;
    if (!id) {
      cloud.st = 'none';
      return;
    }
    cloud.ref = db.doc('data/users/' + id + '/save');
    cloud.bak = db.doc('data/users/' + id + '/backup');
    cloud.old = db.doc('data/users/' + id + '/regi');
    let first = 1;
    cloud.ref.onSnapshot(
      q => {
        if (!first || q.metadata.fromCache) return;
        first = 0;
        cloudFirst(q.exists ? unbody(q.data()) : null);
      },
      () => {
        cloud.st = 'none';
      }
    );
  } catch (e) {
    cloud.st = 'none';
  }
}
function cloudFirst(o) {
  // előző évad mentése a felhőben: előbb félretesszük, és csak utána írhat rá az új
  if (o && oldEra(o)) {
    const b = lsGet(OKEY);
    if (!okSave(b) || progress(o) > progress(b)) lsSet(OKEY, o);
    cloud.old.set(body(o)).then(
      () => cloudFirst(null),
      () => (cloud.st = 'none') // legközelebbi indításkor újra megpróbálja
    );
    return;
  }
  // az első biztos válasz: ha a felhőben több haladás van, azt töltjük be
  cloud.st = 'ok';
  if (o && newer(o, s)) {
    if (progress(s) > FRESH && s.sid !== o.sid) cloud.bak.set(body(s)).catch(() => {});
    cloud.pend = o;
    if (scene !== 'battle') adoptCloud();
  } else {
    if (o && s.sid !== o.sid && progress(o) > FRESH) cloud.bak.set(body(o)).catch(() => {});
    cloudSoon(100);
  }
}
function adoptCloud() {
  const o = cloud.pend;
  cloud.pend = null;
  if (!o || !newer(o, s)) return;
  adopt(o);
  toast('<b>Megvan a haladásod!</b>A felhőmentésből töltöttem be.');
}
function adopt(o) {
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, D.freshSave(), JSON.parse(JSON.stringify(o)), { era: D.ERA });
  prep();
  applyHero();
  save();
  if (scene === 'map') {
    hidePanel();
    home();
  }
}
function cloudSoon(ms) {
  if (cloud.st !== 'ok' || progress(s) < FRESH) return;
  clearTimeout(cloud.tm);
  cloud.tm = setTimeout(cloudPush, ms || 3500);
}
async function cloudPush() {
  if (cloud.st !== 'ok' || cloud.pend || progress(s) < FRESH) return;
  if (cloud.busy) {
    cloud.again = 1;
    return;
  }
  const b = body(s);
  if (b.json === cloud.last) return;
  cloud.busy = 1;
  try {
    await cloud.ref.set(b);
    cloud.last = b.json;
    cloud.at = Date.now();
    cloud.err = 0;
  } catch (e) {
    cloud.err = (cloud.err || 0) + 1;
    if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) cloud.st = 'none';
    else if (cloud.err < 6) setTimeout(cloudPush, 6000 * cloud.err);
  }
  cloud.busy = 0;
  if (cloud.again) {
    cloud.again = 0;
    cloudSoon(1500);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(cloud.tm);
    cloudPush();
  }
});
addEventListener('pagehide', () => cloudPush());
const cloudText = () =>
  cloud.st === 'ok'
    ? cloud.at
      ? `Felhőmentés: rendben, ${new Date(cloud.at).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}`
      : 'Felhőmentés: bekapcsolva'
    : cloud.st === 'wait'
      ? 'Felhőmentés: kapcsolódás…'
      : 'Felhőmentés: itt nem érhető el. A Claude alkalmazásban, bejelentkezve működik.';
// ---- mentés lap ----
const enc = o => 'FSZ1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))),
  dec = t => {
    try {
      t = t.trim().replace(/\s/g, '');
      if (!t.startsWith('FSZ1.')) return null;
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(5)), c => c.charCodeAt(0))));
      return okSave(o) ? o : null;
    } catch (e) {
      return null;
    }
  };
function keepPage(msg) {
  modal(
    `<h2>Mentés</h2><p>${cloudText()}</p><div class="set"><button id="k1">Elveszett haladás pótlása</button><button id="k2">Mentés kódjának másolása</button>${okSave(lsGet(OKEY)) ? '<button id="k4">Régi haladás visszahozása</button>' : ''}</div><textarea id="kc" rows="2" placeholder="Ide illeszd be a mentés kódját" aria-label="Mentés kódja"></textarea><p class="y" id="km">${msg || ''}</p><div class="row"><button class="big" id="k0">Kész</button><button id="k3">Kód betöltése</button></div>`
  );
  $('#k0').onclick = () => {
    unmodal();
    if (scene === 'map') home();
  };
  $('#k1').onclick = () => refillPage();
  let sure = 0;
  if ($('#k4'))
    $('#k4').onclick = () => {
      if (!sure++) {
        snd('ui');
        $('#km').textContent = 'Ez felülírja a mostani haladást. Koppints még egyszer, ha biztos vagy benne!';
        return;
      }
      snd('win');
      adopt(lsGet(OKEY));
      keepPage('Visszahoztam a régi haladásodat.');
    };
  $('#k3').onclick = () => {
    const o = dec($('#kc').value);
    if (!o) {
      snd('no');
      $('#km').textContent = 'Ez a kód hiányos vagy hibás.';
      return;
    }
    snd('win');
    adopt(o);
    keepPage('Betöltöttem a mentést.');
  };
  $('#k2').onclick = () => {
    const c = enc(s),
      t = $('#kc'),
      ok = () => {
        $('#km').textContent = 'Kimásoltam. Tedd el egy jegyzetbe!';
      },
      no = () => {
        t.value = c;
        t.focus();
        t.select();
        $('#km').textContent = 'Jelöld ki és másold ki a fenti kódot!';
      };
    snd('ui');
    try {
      navigator.clipboard.writeText(c).then(ok, no);
    } catch (e) {
      no();
    }
  };
}
// ---- pótlás: a játékos megmondja, meddig jutott; semmi meglévőt nem csökkent ----
let rfN = 0,
  rfL = 0;
const rfDef = n => Math.min(8, Math.round(D.needOf(D.LEVELS[Math.min(n, D.LEVELS.length - 1)], 'norm')));
function refill(n, lv) {
  const up = (k, l) => {
      const t = (s.towers[k] = s.towers[k] || { l: 1, c: 0, m: [] });
      t.l = Math.max(t.l, Math.max(1, l));
      t.c = Math.max(t.c, 4);
    },
    off = { c: 0, r: 0, e: 1, l: 2 };
  for (const L of D.LEVELS) {
    if (L.id > n) break;
    s.stars[L.id] = 3;
    s.ms[L.id] = { ...(s.ms[L.id] || {}), norm: 3 };
    for (const t of L.first) up(t, lv - off[D.TOWERS[t].rar]);
    for (const [t, , , ch] of L.drops) if (ch >= 0.3) up(t, lv - off[D.TOWERS[t].rar]);
    s.items[L.gift] = Math.max(s.items[L.gift] || 0, 2);
    s.itc[L.gift] = Math.max(s.itc[L.gift] || 0, 3);
    for (const h in D.HEROES) if (D.HEROES[h].win === L.id && !s.heroes[h]) s.heroes[h] = { xp: 0, sk: {}, eq: {}, scarf: 0 };
  }
  for (const k of ['bar', 'gun', 'rocket']) up(k, lv);
  for (const k of ['flame', 'radar', 'cryo', 'dock']) if (s.deck.length < D.DECK && s.towers[k] && !s.deck.includes(k)) s.deck.push(k);
  for (const h in s.heroes) s.heroes[h].xp = Math.max(s.heroes[h].xp || 0, 40 * (n * 1.5) ** 2 * (h === s.hero ? 1 : 0.5));
  for (const k in s.base)
    s.base[k] = Math.max(s.base[k], Math.min(D.BMAX, Math.max(k === 'hq' || k === 'comms' ? 1 : 0, k === 'hq' ? n : n - 1)));
  s.money = Math.max(s.money, 260 * n);
  s.steel = Math.max(s.steel, 130 * n);
  s.tut = 1;
  for (const k of ['start', 'viper1', 'flee', 'viper2', 'base']) s.seen[k] = 1;
  for (let i = 2; i <= n; i++) for (const k of ['start' + i, 'v' + i + 'in', 'v' + i + 'boss']) s.seen[k] = 1;
  prep();
  applyHero();
  save();
}
function refillPage() {
  if (!rfN) {
    rfN = Math.max(1, Object.keys(s.stars).length);
    rfL = rfDef(rfN);
  }
  const chips = (id, a, on) =>
      `<div class="kch">${a.map(([v, t]) => `<button data-${id}="${v}" class="${v === on ? 'sel' : ''}">${t}</button>`).join('')}</div>`,
    tw = new Set(['bar', 'gun', 'rocket']);
  for (const L of D.LEVELS)
    if (L.id <= rfN) {
      L.first.forEach(t => tw.add(t));
      L.drops.forEach(d => d[3] >= 0.3 && tw.add(d[0]));
    }
  const hs = 1 + Object.values(D.HEROES).filter(h => h.win && h.win <= rfN).length;
  modal(
    `<h2>Haladás pótlása</h2><p>Melyik volt az utolsó pálya, amit megnyertél?</p>${chips(
      'rn',
      D.LEVELS.map(L => [L.id, L.name]),
      rfN
    )}<p>Körülbelül hányas szintűek voltak a tornyaid?</p>${chips(
      'rl',
      [1, 2, 3, 4, 5, 6, 7, 8].map(q => [q, q]),
      rfL
    )}<p class="y">Visszakapod: ${rfN} pálya, ${tw.size} torony, ${hs} hős, zsold és acél. Ami most megvan, abból semmi sem vész el.</p><div class="row"><button class="big" id="r1">Kérem vissza</button><button id="r0">Mégse</button></div>`,
    'wide'
  );
  $('#modal')
    .querySelectorAll('[data-rn]')
    .forEach(
      b =>
        (b.onclick = () => {
          rfN = +b.dataset.rn;
          rfL = rfDef(rfN);
          snd('ui');
          refillPage();
        })
    );
  $('#modal')
    .querySelectorAll('[data-rl]')
    .forEach(
      b =>
        (b.onclick = () => {
          rfL = +b.dataset.rl;
          snd('ui');
          refillPage();
        })
    );
  $('#r0').onclick = () => {
    rfN = 0;
    unmodal();
  };
  $('#r1').onclick = () => {
    refill(rfN, rfL);
    rfN = 0;
    unmodal();
    snd('win');
    if (scene === 'map') {
      hidePanel();
      home();
    }
    toast('<b>Visszakaptad a haladásod!</b>Nézd meg a tornyaidat és a hőseidet is.');
  };
}
// ---- félbemaradt csata: minden hullám elején elteszi az állást ----
function battleKeep(n) {
  const L = B.L;
  lsSet(WKEY, {
    at: Date.now(),
    id: L.id,
    E: L.endless ? 1 : 0,
    mode: B.lo.mode,
    deck: s.deck,
    wave: n,
    cash: B.cash - (n > 1 && L.bonus ? L.bonus[0] + L.bonus[1] * (n - 1) : 0),
    lives: B.lives,
    kills: B.kills,
    pk: Object.keys(B.pk).filter(k => B.pk[k]),
    h: [B.hero.x, B.hero.z],
    gim: B.gim.map(q => q.used),
    tnt: B.tnt.map(q => q.on),
    tw: B.tw
      .filter(t => !t.life)
      .map(t => ({ i: t.i, k: t.k, l: t.l, sk: Object.keys(t.sk).filter(k => t.sk[k]), pri: t.pri, r: t.men.length ? [t.rx, t.rz] : null }))
  });
}
const battleDrop = () => lsSet(WKEY, null);
let askedB = 0;
function battleAsk() {
  if (askedB) return;
  askedB = 1;
  const q = lsGet(WKEY),
    L = q && D.LEVELS.find(L => L.id === q.id);
  if (!L || Date.now() - q.at > 432e5 || !(L.id === 1 || s.stars[L.id - 1])) return battleDrop();
  modal(
    `<h2>Félbemaradt csata</h2><p>${L.name}, ${q.wave}. hullám, ${q.lives} élet. Folytatod?</p><div class="row"><button class="big" id="b1">Folytatom</button><button id="b0">Elvetem</button></div>`
  );
  $('#b0').onclick = () => {
    battleDrop();
    unmodal();
  };
  $('#b1').onclick = () => battleBack(q, L);
}
function battleBack(q, L) {
  const old = s.deck;
  if (q.deck.every(k => s.towers[k])) s.deck = q.deck;
  s.mode = q.mode;
  s.seen['start' + (L.id > 1 ? L.id : '')] = 1;
  battle(L, q.E);
  s.deck = old;
  B.cash = 1e7;
  for (const k of q.pk) B.perk(k);
  for (const t of q.tw) {
    const b = B.build(t.i, t.k);
    if (!b) continue;
    while (b.l < t.l && B.upgrade(b));
    for (const k of t.sk) B.skillBuy(b, k);
    b.pri = t.pri;
    if (t.r) B.rally(b, t.r[0], t.r[1]);
  }
  B.ev.length = 0;
  B.cash = q.cash;
  B.lives = q.lives;
  B.kills = q.kills || 0;
  B.wave = q.wave - 1;
  if (B.wave) B.next = B.nextMax = 25;
  B.gim.forEach((g0, i) => {
    g0.used = q.gim[i] || 0;
    if (g0.used && g0.once) g0.t0 = -9;
  });
  B.tnt.forEach((t, i) => (t.on = q.tnt[i]));
  B.hero.x = B.hero.hx = q.h[0];
  B.hero.z = B.hero.hz = q.h[1];
  lsSet(WKEY, q);
  toast('<b>Folytatjuk!</b>A következő hullám mindjárt indul.');
}
