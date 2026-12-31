// ===== FŐMENÜ: mentés, hadjárat, tornyok, hős, ellenségek, kitüntetések =====
'use strict';
const KEY = 'fantomszazad-1';
let s = D.freshSave();
{
  const o = firstSave(KEY);
  if (o) Object.assign(s, o);
}
function prep() {
  // régi vagy betöltött mentés kiegészítése az új mezőkkel
  s = D.migrate(s);
  if (!s.sid) s.sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  if (!s.eAt) s.eAt = Date.now();
  s.duel = s.duel || { w: 0, l: 0 };
  s.nw = s.nw || {};
  {
    const st = Object.values(s.stars);
    if (st.length) s.cnt.wins = Math.max(s.cnt.wins || 0, st.length);
    if (st.includes(3)) s.cnt.three = Math.max(s.cnt.three || 0, 1);
  }
  if (s.stars[1] && s.deck.length < D.DECK)
    for (const k of ['radar', 'dock']) if (s.towers[k] && !s.deck.includes(k) && s.deck.length < D.DECK && !s.mig2) s.deck.push(k);
  s.mig2 = 1;
  D.fixCmds(s);
}
prep();
const save = () => {
  s.rev++;
  s.at = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {}
  keepLocal();
  cloudSoon();
};
const bfx = () => D.baseFx(s.base),
  eMax = () => bfx().eMax,
  eMs = () => bfx().eMin * 6e4;
const iCost = (l, id) => {
  const c = D.itemCost(l, id),
    q = 1 - bfx().idisc;
  return { cards: c.cards, steel: Math.round(c.steel * q), money: Math.round(c.money * q) };
};
const tCost = l => {
    const c = D.towerCost(l);
    return { cards: c.cards, money: Math.round(c.money * (1 - bfx().disc)) };
  },
  mSteel = k => Math.round(D.MODS[k].steel * (1 - bfx().mdisc)); // a Műhely árengedményével
function energy() {
  const n = Math.floor((Date.now() - s.eAt) / eMs());
  if (n > 0) {
    s.eAt += n * eMs();
    if (s.energy < eMax()) s.energy = Math.min(eMax(), s.energy + n);
  }
  if (s.energy >= eMax()) s.eAt = Date.now();
  return s.energy;
}
// ---- képek a menühöz (egyszer kirajzolva) ----
const pic = {},
  lazy = {};
function mkPic(f, w, h) {
  const c = document.createElement('canvas'),
    old = DR.g;
  c.width = w || 200;
  c.height = h || w || 200;
  const q = c.getContext('2d');
  DR.use(q);
  f(q);
  DR.use(old);
  return c.toDataURL();
}
const paintCol = k => {
  const t = s.towers[k];
  return (t && t.p && D.PAINTS[t.p] && D.PAINTS[t.p].col) || null;
};
// torony képe (fokozat, festés szerint), csak akkor rajzolja ki, amikor kell
function tp(k, l, pc) {
  const c = pc === undefined ? paintCol(k) : pc,
    id = `t${k}${l}${c || ''}`;
  return (
    lazy[id] ||
    (lazy[id] = mkPic(q => {
      const nw = G2.on && DR.FLAT && !NOTT[k], // az új, zömökebb tornyok nagyobban férnek el
        z = nw ? (k === 'rail' ? 1.3 : 1.5) : 1.2;
      q.translate(nw ? 140 : 150, nw ? 236 : 252);
      q.scale(z, z);
      DR.paint(c);
      DR.TB[k](l, { t: 1 });
      if (k === 'tank') {
        q.translate(8, 34);
        q.scale(0.62, 0.62);
        DR.UNIT['myt' + l]({ w: 0, t: 1 });
      }
      q.translate(0, DR.TOP[k](l));
      if (k === 'dock') {
        q.translate(0, -52);
        DR.UNIT.ally({ t: 0.3 });
      } else {
        const up = nw && DR.TIP && DR.TIP[k], // ezek a menüben enyhén fölfelé céloznak
          a = up ? -0.3 : 0.5;
        q.save();
        DR.TT[k](l, up ? DR.tilt(a) : a, 0, 1.03, 0);
        q.restore();
        if (DR.TX[k] && k !== 'cryo') DR.TX[k](l, a, k === 'tesla' ? 0.3 : 0, 1.03, 0);
      }
      DR.paint(null);
    }, 300))
  );
}
const ip = id =>
  lazy['i' + id] ||
  (lazy['i' + id] = mkPic(q => {
    q.translate(75, 75);
    q.scale(1.12, 1.12);
    DR.itemPic({ ...D.ITEMS[id], id });
  }, 150));
// a hős kinézete a felszerelésből áll össze
const BASE = { solyom: { ...DR.LOOK.hero }, bika: { ...DR.LOOK.bika }, szikra: { ...DR.LOOK.szikra } };
function lookOf(id, eq) {
  const me = s.heroes[id] || { eq: {} },
    H = D.HEROES[id],
    e = { weapon: H.w, armor: 'a_base', head: 'h_base', extra: 'e_none', ...me.eq, ...(eq || {}) },
    L = { ...BASE[id] };
  for (const k in e) Object.assign(L, D.ITEMS[e[k]].look);
  if (L.scarf) L.scarf = D.SCARVES[me.scarf || 0];
  return L;
}
const heroFace = (look, big) =>
  mkPic(q => {
    const r = q.createRadialGradient(130, 110, 10, 130, 130, 190);
    r.addColorStop(0, '#a8dce8');
    r.addColorStop(1, '#4a93ac');
    q.fillStyle = r;
    q.fillRect(0, 0, 260, 260);
    const b = big || 1.2,
      k = 3.7 / b;
    q.translate(114, 345);
    q.scale(k, k);
    DR.LOOK.__f = look;
    DR.man('__f', { t: 1 });
  }, 260);
function applyHero() {
  DR.LOOK.hero = lookOf(s.hero);
  for (const k of [...cache.keys()]) if (k.startsWith('hero')) cacheDrop(k);
  LASTF.delete('hero');
  pic.hero = heroFace(DR.LOOK.hero, DR.LOOK.hero.big);
  for (const h in D.HEROES) pic['h_' + h] = h === s.hero ? pic.hero : heroFace(lookOf(h), BASE[h].big);
  const e = $('#hero img');
  if (e) e.src = pic.hero;
}
const heroFull = look =>
  mkPic(
    q => {
      q.translate(150, 330);
      const k = 3.35 / (look.big || 1.2);
      q.scale(k, k);
      DR.F(DR.E(4, 2, 34, 9), '#2a1712', 0.35);
      DR.LOOK.__f = look;
      DR.man('__f', { t: 1 });
    },
    380,
    350
  );
function pics() {
  for (const k in D.TOWERS)
    pic['i_' + k] = mkPic(q => {
      q.translate(70, 70);
      q.scale(1.5, 1.5);
      DR.ICON[k]();
    }, 140);
  const face = (id, look, c1, c2, sc, x, y) => {
    pic[id] = mkPic(q => {
      const r = q.createRadialGradient(130, 110, 10, 130, 130, 190);
      r.addColorStop(0, c1);
      r.addColorStop(1, c2);
      q.fillStyle = r;
      q.fillRect(0, 0, 260, 260);
      q.save();
      q.translate(130, 130);
      q.fillStyle = '#ffffff22';
      for (let i = 0; i < 10; i++) {
        q.beginPath();
        q.moveTo(0, 0);
        q.arc(0, 0, 260, (i / 10) * 6.283, (i / 10) * 6.283 + 0.3);
        q.fill();
      }
      q.restore();
      q.translate(x, y);
      q.scale(sc, sc);
      DR.UNIT[look]({ t: 1 });
    }, 260);
  };
  face('viper', 'viper', '#d8c0f0', '#6a4a98', G2.on ? 2.5 : 2.95, 122, G2.on ? 322 : 345);
  face('cmdr', 'cmdr', '#d8e88a', '#7fa03a', 2.95, 118, 352);
  face('buldo', 'buldo', '#ffb07a', '#b8402a', 2.75, 116, 350);
  face('kv', 'buldokv', '#ffe0a8', '#c08040', 2.75, 112, 350);
  applyHero();
  const sc = {
      plane: [0.8, 152, 208],
      cargo: [0.8, 152, 186],
      comm: G2.on ? [2.0, 134, 264] : [2.4, 134, 264],
      gen: [1.4, 145, 244],
      raider: [1.8, 152, 158],
      jumbo: [0.74, 150, 236],
      fort: [0.74, 142, 256],
      yeti: [1.55, 136, 268],
      buldo2: [1.75, 116, 262],
      ski: [2.35, 126, 262],
      boss: [0.98, 142, 262],
      tank: [1.36, 142, 240],
      jeep: [1.7, 146, 245],
      apc: [1.5, 150, 232],
      bike: [2.3, 146, 245],
      drone: [3, 150, 170],
      shield: [2.35, 134, 270],
      viper: G2.on ? [1.85, 128, 264] : [2.3, 146, 266],
      vulture: [1.05, 160, 190],
      heli: [1.35, 158, 185],
      spider: [1.1, 150, 252],
      sniper: [2.2, 118, 256]
    },
    veh = k => VEH[k] || k === 'boss' || k === 'spider' || k === 'jumbo' || k === 'fort';
  for (const k in D.ENEMIES)
    pic['e_' + k] = mkPic(q => {
      const v = sc[k] || (G2.on ? [2.35, 134, 266] : [2.9, 134, 266]);
      q.translate(v[1], v[2]);
      q.scale(v[0], v[0]);
      if (D.ENEMIES[k].kind !== 'air')
        DR.F(
          DR.E(
            2,
            2,
            k === 'boss' || k === 'spider'
              ? 120
              : k === 'plane' || k === 'jumbo' || k === 'fort'
                ? 150
                : k === 'gen'
                  ? 74
                  : k === 'yeti' || k === 'buldo2'
                    ? 48
                    : k === 'tank' || k === 'apc'
                      ? 88
                      : k === 'jeep'
                        ? 74
                        : 26,
            k === 'boss' ? 26 : 9
          ),
          '#2a1712',
          0.3
        );
      DR.UNIT[k]({ t: 1, w: veh(k) ? 0 : null });
    }, 300);
  DR.use(g);
}
// ---- fejléc ----
const canUp = k => {
    const t = s.towers[k],
      c = tCost(t.l);
    return t.l < D.MAXT && t.c >= c.cards && s.money >= c.money;
  },
  me = () => s.heroes[s.hero],
  heroPts = () => D.heroLevel(me().xp) - 1 - Object.values(me().sk).reduce((a, b) => a + b, 0),
  canItem = id => {
    const l = s.items[id] || (D.ITEMS[id].rar === 'c' ? 1 : 0);
    if (id === 'e_none' || !l || l >= D.ITEM_MAX) return false;
    const c = iCost(l, id);
    return (s.itc[id] || 0) >= c.cards && s.steel >= c.steel && s.money >= c.money;
  },
  medalReady = m => (s.cnt[m.stat] || 0) >= m.n && !s.med[m.id];
function res() {
  const e = energy(),
    left = Math.ceil((eMs() - (Date.now() - s.eAt)) / 6e4);
  return `<div class="res"><span>${ic('money')}${s.money}</span><span>${ic('steel')}${s.steel}</span><button data-en>${ic('energy')}${e}/${eMax()}${e < eMax() ? `<small>${left} p</small>` : ''}</button></div>`;
}
const enTip = () =>
  toast(
    `<b>Energia</b>Csak az automata újrajátszáshoz kell (${D.ENERGY_COST}). ${String(bfx().eMin).replace('.', ',')} percenként jön egy.`
  );
const wire = (root, map) => {
  for (const k in map)
    root.querySelectorAll(`[data-${k}]`).forEach(
      b =>
        (b.onclick = e => {
          e.stopPropagation();
          map[k](b.dataset[k], b);
        })
    );
};
// ---- címképernyő ----
function title() {
  scene = 'title';
  document.body.className = 'title';
  music('menu');
}
$('#lost').onclick = () => {
  snd('ui');
  rfN = 0;
  refillPage();
};
$('#title').onclick = () => {
  snd('horn');
  menu();
};
$('#go').onclick = e => {
  e.stopPropagation();
  snd('horn');
  menu();
};
// ---- hadjárattérkép ----
function menu(sel0) {
  B = null;
  clearFx();
  timers = [];
  paused = false;
  armed = null;
  heroSel = false;
  close();
  hidePanel();
  $('#finger').style.display = 'none';
  scene = 'map';
  document.body.className = 'home';
  music('menu');
  if (cloud.pend) adoptCloud();
  if (sel0) battleDrop();
  home();
  if (!sel0) battleAsk();
  if (s.rearMsg && $('#modal').hidden) {
    const q = s.rearMsg;
    modal(
      `<h2>Új rend a táborban</h2><p>A Hátsó tábor nevű torony megszűnt. Helyette a bázison felépült a <b class="y">Készenléti sátor</b>: innen minden csatában maguktól indulnak katonák.</p><p>Amit a toronyra költöttél, visszakaptad${q.money ? `: ${q.money} zsold` : ''}${q.steel ? `, ${q.steel} acél` : ''}. ${q.cards} kártyája az Aknarakóhoz került.</p><div class="row"><button class="big" id="m1">Rendben</button></div>`
    );
    $('#m1').onclick = () => {
      delete s.rearMsg;
      save();
      unmodal();
    };
  }
  TR.ask();
  if (sel0 && D.LEVELS.some(L => L.id === sel0 + 1) && s.stars[sel0] && !s.stars[sel0 + 1])
    toast('<b>Új pálya nyílt meg!</b>' + D.LEVELS.find(L => L.id === sel0 + 1).name);
}
// a pálya három csillaga: mindegyik színe a legnehezebb fokozat, amin megvan (bronz, ezüst, arany)
const starRow = (L, z) =>
  [1, 2, 3]
    .map(i => {
      const k = D.starMode(s, L, i);
      return `<u class="${k ? 'y y-' + k : ''}">${ic('star', z)}</u>`;
    })
    .join('');
const open1 = L => L.id === 1 || s.stars[L.id - 1];
function home() {
  {
    const n = !Object.keys(s.stars).length;
    $('#lost').hidden = !n;
  }
  buildTick();
  $('#d-base').hidden = !baseReady();
  $('#dock [data-p=base]').classList.toggle('poor', !s.stars[1]);
  $('#hres').innerHTML = res();
  wire($('#hres'), { en: enTip });
  $('#d-tow').hidden = !Object.keys(s.towers).some(k => D.TOWERS[k] && canUp(k));
  $('#d-hero').hidden = !(
    heroPts() > 0 ||
    Object.keys(s.nw).length ||
    Object.values(D.HEROES[s.hero] ? { weapon: D.HEROES[s.hero].w, armor: 'a_base', head: 'h_base', ...me().eq } : {}).some(canItem)
  );
  $('#d-med').hidden = !D.MEDALS.some(medalReady);
  {
    const n = D.starSum(s),
      q = D.roadNext(s);
    $('#road').innerHTML = `${ic('star', 24)}<b>${n}</b><small>Csillagút</small>${q && n >= q.n ? '<i class="dot"></i>' : ''}`;
    $('#road').hidden = !n;
    $('#road').onclick = () => {
      snd('ui');
      road();
    };
  }
  $('#nodes').innerHTML =
    `<button class="node tr ${s.trn === 1 ? 'done' : ''}" data-tr><span>${ic('flag', 24)}</span><em>Kiképzés</em></button>` +
    D.WORLD.map((w, i) => {
    const L = D.LEVELS.find(L => L.id === i + 1),
      st = s.stars[i + 1] || 0,
      op = L && open1(L);
    return `<button class="node ${op ? (st ? 'done' : 'now') : 'lock'}" data-n="${i}"><span>${op ? `<b>${i + 1}</b>` : ic('lock', 22)}</span><em>${w[0]}${L ? '' : '<small>hamarosan</small>'}${L && st ? `<i>${starRow(L, 15)}</i>` : ''}</em></button>`;
  }).join('');
  placeNodes();
  wire($('#nodes'), {
    tr: () => {
      snd('ui');
      battle(D.TRAIN);
    },
    n: i => {
      const L = D.LEVELS.find(L => L.id === +i + 1);
      if (!L) {
        snd('no');
        toast(`<b>${D.WORLD[i][0]}</b>Ez a pálya még készül.`);
      } else if (!open1(L)) {
        snd('no');
        toast(`<b>${L.name}</b>Előbb nyerd meg az előző pályát!`);
      } else {
        snd('ui');
        levelPanel(L);
      }
    }
  });
}
function placeNodes() {
  document.querySelectorAll('.node').forEach(b => {
    const w = b.dataset.n ? D.WORLD[b.dataset.n] : D.WTRAIN,
      p = mapXY(w[1], w[2]);
    b.style.transform = `translate(${p[0]}px,${p[1]}px)`;
  });
}
// ---- lapok ----
let cur = '',
  armK = '',
  armT = 0;
const BUYS = ['bu', 'up', 'md', 'pt', 'iu', 'sk'];
// Vásárlás két koppintással: az első csak előnézetet mutat, a második fizet. why: ha hiányzik valami, ezt írja ki.
function buy2(key, why, render, go) {
  const now = performance.now();
  if (armK !== key) {
    armK = key;
    armT = now;
    snd('ui');
    $('#toast').classList.remove('on');
    keep(render);
    return;
  }
  if (now - armT < 260) return;
  if (why) {
    snd('no');
    toast(why);
    return;
  }
  armK = '';
  go();
}
const again = why => (why ? `<b class="ag no">${why}</b>` : '<b class="ag">Koppints újra!</b>');
function panel(id, titleT, html, map) {
  if (cur !== id) {
    $('#toast').classList.remove('on');
    if (armK && !armK.startsWith(id)) armK = '';
  }
  for (const k in map)
    if (!BUYS.includes(k)) {
      const f = map[k];
      map[k] = (...a) => {
        armK = '';
        f(...a);
      };
    }
  cur = id;
  const p = $('#panel');
  p.innerHTML = `<div class="ph"><button data-back aria-label="Vissza">${ic('back', 24)}</button><h2>${titleT}</h2>${res()}</div><div class="pc ${id}">${html}</div>`;
  p.hidden = false;
  wire(p, {
    back: () => {
      snd('ui');
      hidePanel();
      home();
    },
    en: enTip,
    ...map
  });
}
function hidePanel() {
  if (scene === 'base') {
    scene = 'map';
    bSel = '';
    document.body.className = 'home';
  }
  armK = '';
  if (cur) $('#toast').classList.remove('on');
  $('#panel').hidden = true;
  $('#panel').innerHTML = '';
  cur = '';
}
const keep = f => {
  const a = [...document.querySelectorAll('#panel [data-scroll]')].map(e => e.scrollTop),
    x = $('#panel [data-scrollx]')?.scrollLeft;
  f();
  [...document.querySelectorAll('#panel [data-scroll]')].forEach((e, i) => (e.scrollTop = a[i] || 0));
  if (x && $('#panel [data-scrollx]')) $('#panel [data-scrollx]').scrollLeft = x;
};
const barH = (v, m, t, c) =>
    `<div class="bar"><i style="width:${Math.min(100, (v / m) * 100)}%;${c ? 'background:' + c : ''}"></i><span>${t}</span></div>`,
  stR = (n, v, m, t) => `<div class="sr"><span>${n}</span>${barH(v, m, t)}</div>`;
// pálya
const pct = v => (v >= 0.995 ? 'biztos' : v < 0.1 ? (Math.round(v * 1000) / 10 + '').replace('.', ',') + '%' : Math.round(v * 100) + '%');
const deckLvl = () => {
  const a = s.deck.map(k => s.towers[k].l);
  return a.reduce((x, y) => x + y, 0) / a.length;
};
const noteNew = r => {
  for (const o of r) if (o.k === 'item') s.nw[o.id] = 1;
};
function levelPanel(L) {
  const m = s.ms[L.id] || {},
    st = m[s.mode] || 0,
    best = s.stars[L.id] || 0,
    foes = [...new Set(L.waves.flat().map(w => w[0]))],
    e = energy(),
    dl = deckLvl(),
    nd = D.needOf(L, s.mode),
    ok = dl >= nd - 0.05,
    W = L.weather.map(w => D.WEATHER[w[0]].name).join(', '),
    first = !best;
  panel(
    'level',
    `${L.id}. ${L.name}`,
    `<div class="lp"><canvas id="prev" width="640" height="350"></canvas><div class="mini">${starRow(L, 26)}</div><div class="lpb"><div class="need ${ok ? 'ok' : ''}">${ic('card', 18)} Ajánlott kártyaszint: <b>${(nd + '').replace('.', ',')}</b> · a paklid: <b>${n1(dl)}</b></div><p class="about">${L.text}</p></div>${s.best[L.id] ? `<div class="rec">Végtelen rekord: ${s.best[L.id]}. hullám</div>` : ''}</div><div class="lb"><div class="seg">${Object.keys(
      D.MODES
    )
      .map(
        k =>
          `<button data-mode="${k}" class="${s.mode === k ? 'on' : ''}">${D.MODES[k].name}<i class="st3">${[1, 2, 3].map(i => `<u class="${i <= (m[k] || 0) ? 'y y-' + k : ''}">${ic('star', 11)}</u>`).join('')}</i></button>`
      )
      .join('')}</div><div class="li" data-scroll>
    <b class="sec">Kártyák, amik eshetnek</b><div class="drops">${D.dropTable(L, s.mode)
      .map(
        d =>
          `<div class="dc q-${d.rar} ${s.towers[d.t] ? '' : 'unk'}"><img src="${tp(d.t, 1)}" alt=""><span><b>${D.TOWERS[d.t].name}</b><small>${d.a === d.b ? d.a : d.a + '–' + d.b} db · ${pct(d.ch)}</small></span></div>`
      )
      .join('')}</div>
    ${st < 3 ? `<small class="hint">Az első 3 csillag ezen a fokozaton: +${D.starGift(L, s.mode)} kártya a paklid két leggyengébb tornyának (epikusból, legendásból kevesebb).</small>` : ''}<b class="sec">Hősfelszerelés</b><small class="hint">Meglévő tárgyaidhoz ${D.ICPICK[s.mode]} helyen jár 1–4 kártya, a viselt tárgyakhoz nagyobb eséllyel.</small><div class="drops">${first ? `<div class="dc q-${D.ITEMS[L.gift].rar}"><img src="${ip(L.gift)}" alt=""><span><b>${D.ITEMS[L.gift].name}</b><small>első győzelem ajándéka</small></span></div>` : ''}${D.itemTable(
      s,
      L,
      s.mode
    )
      .map(
        d =>
          `<div class="dc q-${d.rar} ${d.own ? 'own' : ''}"><img src="${ip(d.id)}" alt=""><span><b>${D.ITEMS[d.id].name}</b><small>${pct(d.ch)}${d.own ? ' · +' + (D.ICARD[d.rar][1] + 1) + ' kártya' : ''}</small></span></div>`
      )
      .join('')}</div>
    <div class="ico"><small>Ellenfelek</small>${foes.map(k => `<img src="${pic['e_' + k]}" alt="${D.ENEMIES[k].name}">`).join('')}</div><small class="hint">${L.waves.length} hullám · lehet: ${W.toLowerCase()} · ${{ easy: 'kevesebb kártya, legendás nem eshet', norm: 'normál zsákmány', hard: 'több kártya, a ritkák esélye 1,6–3-szoros' }[s.mode]}</small></div>
    <div class="row"><button class="big" data-play>Harcra!</button>${best === 3 ? `<button data-end>${ic('inf', 22)} Végtelen</button>` : ''}${st === 3 ? `<button data-auto class="${e < D.ENERGY_COST ? 'poor' : ''}">Automata ${ic('energy', 18)}${D.ENERGY_COST}</button>` : ''}</div>${best < 3 ? '<small class="hint">3 csillagtól megnyílik a Végtelen mód és az Automata.</small>' : ''}</div>`,
    {
      mode: k => {
        s.mode = k;
        save();
        snd('ui');
        keep(() => levelPanel(L));
      },
      play: () => battle(L),
      end: () => battle(L, 1),
      auto: () => {
        if (energy() < D.ENERGY_COST) {
          snd('no');
          enTip();
          return;
        }
        if (s.energy >= eMax()) s.eAt = Date.now();
        s.energy -= D.ENERGY_COST;
        const r = D.grant(s, L, 3, false, s.mode);
        noteNew(r);
        save();
        snd('win');
        levelPanel(L);
        modal(
          `<h2>${L.name}: kész</h2>${lootRow(r)}<div class="row"><button class="big" id="m1">Rendben</button><button id="m2" class="${s.energy < D.ENERGY_COST ? 'poor' : ''}">Még egyszer ${ic('energy', 18)}${D.ENERGY_COST}</button></div>`,
          'wide'
        );
        $('#m1').onclick = unmodal;
        $('#m2').onclick = () => {
          unmodal();
          $('#panel [data-auto]').click();
        };
      }
    }
  );
  setTimeout(() => {
    const c = $('#prev');
    if (!c) return;
    world(L);
    const q0 = c.getContext('2d'),
      q = q0,
      k = c.width / (L.w * 2),
      k2 = Math.max(k, c.height / (L.h * 2));
    q.imageSmoothingQuality = 'high';
    const ox = c.width / 2,
      oy = c.height / 2;
    q.drawImage(gnd, ox - L.w * k2, oy - L.h * k2, L.w * 2 * k2, L.h * 2 * k2);
    for (const d of deco.slice().sort((a, b) => a.z - b.z)) {
      const u = (k2 / 100) * d.sc,
        o = d.s;
      q.drawImage(o.c, ox + d.x * k2 - o.l * u, oy + d.z * k2 - o.t * u, o.w * u, o.h * u);
    }
    for (const q of L.gim || [])
      if (q.k === 'block' || q.k === 'sluice') {
        DR.use(q0);
        q0.save();
        q0.translate(ox + q.x * k2, oy + q.z * k2);
        q0.scale(k2 / 100, k2 / 100);
        q.k === 'block' ? MAP.PROPS.block() : DR.MISC.sluice();
        q0.restore();
        DR.use(g);
      }
    for (const o of statics) {
      const u = (k2 / 100) * 0.85;
      q.drawImage(o.s.c, ox + o.x * k2 - o.s.l * u, oy + o.z * k2 - o.s.t * u, o.s.w * u, o.s.h * u);
    }
  }, 30);
}
// ---- tornyok ---- kártyák ritkaság szerint, statisztika, fejlesztési előnézet, testreszabás
let tSel = 'bar',
  tTier = 1,
  tTab = 'st';
const TROWS = [
  ['hp', 'Életerő', n0, 1],
  ['dmg', 'Sebzés', n1, 1],
  ['burn', 'Égés/mp', n0, 1],
  ['rate', 'Újratöltés', v => n1(v * 10) / 10 + '', -1],
  ['chain', 'Célpontok', n0, 1],
  ['splash', 'Terület', n1, 1],
  ['mark', 'Bemérés', v => '+' + n0(v * 100) + '%', 1],
  ['slow', 'Lassítás', v => n0(v * 100) + '%', 1],
  ['drones', 'Drónok', n0, 1],
  ['blk', 'Feltart', v => n0(v) + ' ellenséget', 1],
  ['cap', 'Legfeljebb', n0, 1],
  ['beam', 'Sugár ideje', v => n1(v) + ' mp', 1],
  ['range', 'Hatótáv', n1, 1],
  ['pierce', 'Páncéltörés', v => n0(v * 100) + '%', 1],
  ['cost', 'Ára csatában', n0, -1]
];
const TMAX = {
  blk: 4,
  cap: 10,
  hp: 420,
  dmg: 130,
  burn: 60,
  chain: 8,
  splash: 2.2,
  mark: 0.8,
  slow: 0.6,
  drones: 5,
  beam: 4,
  range: 13,
  pierce: 1,
  cost: 500
};
function statRows(k, tier, l, mod, l2, mod2) {
  // jelenlegi érték → új érték
  const A = D.towerStats(k, tier, l, mod),
    N = D.towerStats(k, tier, l2 || l, mod2 === undefined ? mod : mod2);
  return TROWS.map(([q, nm, f, dir]) => {
    if (!(q in A) || (q === 'pierce' && !A[q])) return null;
    let v = A[q],
      w = N[q],
      F0 = f,
      n = nm,
      d = dir,
      mx = TMAX[q];
    if (q === 'hp' && k === 'tank') mx = 2200;
    if (q === 'rate') {
      if (k === 'mine') n = 'Új akna';
      if (k === 'gun' || k === 'dock') {
        v = 1 / v;
        w = 1 / w;
        n = 'Lövés/mp';
        F0 = n1;
        d = 1;
        mx = 12;
      } else {
        F0 = x => (Math.round(x * 100) / 100 + '').replace('.', ',') + ' mp';
        mx = 10;
      }
    }
    if (q === 'dmg') {
      n = k === 'flame' || k === 'sat' ? 'Sebzés/mp' : 'Sebzés';
      mx = {
        tank: 80,
        mine: 400,
        bar: 60,
        gun: 45,
        dock: 45,
        flame: 130,
        cryo: 110,
        sat: 700,
        rail: 900,
        rocket: 280,
        tesla: 220
      }[k];
    }
    return {
      n,
      a: F0(v),
      b: F0(w),
      ch: F0(v) !== F0(w),
      good: (w - v) * d > 0,
      d,
      pa: Math.min(100, (v / mx) * 100),
      pb: Math.min(100, (w / mx) * 100)
    };
  }).filter(Boolean);
}
const statTable = (...a) =>
  `<div class="tbl">${statRows(...a)
    .map(
      o =>
        `<div class="${o.ch ? 'ch' : ''}"><span>${o.n}</span><i class="sb"><u style="width:${o.pa}%"></u>${o.ch && o.d > 0 ? `<u class="up" style="left:${o.pa}%;width:${Math.max(0, o.pb - o.pa)}%"></u>` : ''}</i><b>${o.a}</b><em class="${o.ch ? (o.good ? '' : 'bad') : 'no'}">${o.ch ? '→ ' + o.b : ''}</em></div>`
    )
    .join('')}</div>`;
const statDiff = (...a) =>
  statRows(...a)
    .filter(o => o.ch)
    .map(o => `<span>${o.n} ${o.a} <em class="${o.good ? '' : 'bad'}">→ ${o.b}</em></span>`)
    .join('') || '<span>A számokon nem változtat.</span>';
const chip = q => `<i class="chip q-${q}">${D.RAR[q].name}</i>`;
function towers() {
  if (armK === 'towers-up') tTab = 'st';
  const X = D.TOWERS[tSel],
    t = s.towers[tSel],
    own = !!t,
    l = own ? t.l : 1,
    mod = own ? t.mod || null : null,
    mx = l >= D.MAXT,
    c = tCost(l),
    dk = s.deck.includes(tSel),
    ks = Object.keys(D.TOWERS),
    src = D.LEVELS.filter(L => L.drops.some(d => d[0] === tSel)),
    aUp = armK === 'towers-up' && own && !mx,
    aMd = armK.startsWith('towers-md-') ? armK.slice(10) : '',
    aPt = armK.startsWith('towers-pt-') ? armK.slice(10) : '';
  const noUp = mx
      ? ''
      : t && t.c < c.cards
        ? `Még ${c.cards - t.c} ${X.card} kell.`
        : s.money < c.money
          ? `Még ${c.money - s.money} zsold kell.`
          : '',
    noMd = k => (s.steel < mSteel(k) ? `Még ${mSteel(k) - s.steel} acél kell.` : ''),
    noPt = k => (s.money < D.PAINTS[k].money ? `Még ${D.PAINTS[k].money - s.money} zsold kell.` : '');
  const card = k => {
    const Y = D.TOWERS[k],
      q = s.towers[k],
      n = q && tCost(q.l);
    return `<button data-t="${k}" class="cd q-${Y.rar} ${k === tSel ? 'on' : ''} ${q ? '' : 'unk'}">${q ? `<em>${q.l}</em>` : ''}<img src="${tp(k, 1)}" alt=""><b>${Y.name}</b>${q ? `<u class="${q.c >= n.cards ? 'ok' : ''}"><i style="width:${q.l >= D.MAXT ? 100 : Math.min(100, (q.c / n.cards) * 100)}%"></i><span>${q.l >= D.MAXT ? 'MAX' : q.c + '/' + n.cards}</span></u>` : `<u><span>nincs meg</span></u>`}${q && s.deck.includes(k) ? `<s>${ic('ok', 16)}</s>` : ''}${q && canUp(k) ? '<i class="dot"></i>' : ''}</button>`;
  };
  const body =
    tTab === 'st'
      ? `<div class="pcn"><i class="p"><b>Erős</b> ${X.pro}</i><i class="c"><b>Gyenge</b> ${X.con}</i></div>${own && !mx ? `<small class="hint">Most <b class="y">${l}. szint</b> <em class="g">→ ${l + 1}. szint</em>${aUp ? ' · ' + again(noUp) : ''}</small>` : ''}${statTable(tSel, tTier - 1, l, mod, own && !mx ? l + 1 : l)}<div class="mks">${Object.keys(
          D.CARD.marks
        )
          .map(q => `<i class="${l >= +q ? 'ok' : aUp && +q === l + 1 ? 'ok arm' : ''}">${q}. szint: ${D.CARD.marks[q].t}</i>`)
          .join('')}</div>`
      : tTab === 'ab'
        ? X.skills
            .map(
              k =>
                `<div class="sk1"><span>${SKI[k]}</span><div><b>${D.SKILLS[k].name}</b><small>${D.SKILLS[k].d}</small><small>${D.SKILLS[k].cost} pénz, 4. fokozaton</small></div></div>`
            )
            .join('')
        : !own
          ? '<p>Előbb szerezd meg a tornyot!</p>'
          : `<b class="sec">Beépített modul</b><div class="mods">${Object.keys(D.MODS)
              .map(k => {
                const M = D.MODS[k],
                  has = (t.mods || []).includes(k);
                if (M.works > s.base.works)
                  return `<button data-md="${k}" class="poor"><b>${M.name}</b><small>${M.d}</small><i>${ic('lock', 14)}Műhely ${M.works}. szint</i></button>`;
                return `<button data-md="${k}" class="${mod === k ? 'on' : ''} ${aMd === k ? (noMd(k) ? 'arm poor' : 'arm') : ''}"><b>${M.name}</b><small>${['bar', 'tank'].includes(tSel) && k === 'nehez' ? '+15% sebzés és életerő' : M.d}</small>${has ? (mod === k ? '<i>Beépítve</i>' : '<i>Csere</i>') : `<i>${ic('steel', 16)}${mSteel(k)}</i>`}</button>`;
              })
              .join('')}</div><b class="sec">Festés</b><div class="pts">${Object.keys(D.PAINTS)
              .map(k => {
                const P = D.PAINTS[k],
                  has = P.star ? (s.road || 0) >= P.star : !P.money || (t.pts || []).includes(k);
                return `<button data-pt="${k}" class="${(t.p || 'alap') === k ? 'on' : ''} ${P.star && !has ? 'poor' : ''} ${aPt === k ? (noPt(k) ? 'arm poor' : 'arm') : ''}" aria-label="${P.name}"><i style="background:${P.col || 'linear-gradient(135deg,#7f9b35 50%,#8d98a3 50%)'}"></i><small>${has ? P.name : P.star ? ic('star', 14) + P.star : ic('money', 14) + P.money}</small></button>`;
              })
              .join('')}</div>`;
  panel(
    'towers',
    'Tornyok',
    `<div class="tl2"><div class="deck"><small>Pakli<br><b>${s.deck.length}/${D.DECK}</b></small>${[0, 1, 2, 3, 4]
      .map(i => {
        const k = s.deck[i];
        return k
          ? `<button data-t="${k}" class="q-${D.TOWERS[k].rar}"><img src="${pic['i_' + k]}" alt="${D.TOWERS[k].name}"></button>`
          : '<i></i>';
      })
      .join('')}</div><div class="cg" data-scroll>${ks.map(card).join('')}</div></div>
    <div class="dt q-${X.rar}"><div class="ts"><div class="stage ${own ? '' : 'unk'}"><img src="${aPt ? tp(tSel, tTier, D.PAINTS[aPt].col || null) : tp(tSel, tTier)}" alt="">${aUp || aMd || aPt ? '<i class="pvt">Előnézet</i>' : ''}</div><div class="seg">${[1, 2, 3, 4].map(i => `<button data-tier="${i}" class="${i === tTier ? 'on' : ''}">${i}</button>`).join('')}</div><b class="tn">${X.names[tTier - 1]}</b></div>
    <div class="td"><div class="dh"><b>${X.name}</b>${chip(X.rar)}</div><small class="hint">${X.role}.</small><div class="seg sm">${[
      ['st', 'Adatok'],
      ['ab', 'Képesség'],
      ['cu', 'Szerelés']
    ]
      .map(q => `<button data-tab="${q[0]}" class="${tTab === q[0] ? 'on' : ''}">${q[1]}</button>`)
      .join('')}</div><div class="tb" data-scroll>${body}</div></div>
    <div class="tf">${aMd || aPt ? `<div class="pv">${aMd ? `<b>${D.MODS[aMd].name}</b><div>${statDiff(tSel, tTier - 1, l, mod, l, aMd)}</div>${noMd(aMd) ? again(noMd(aMd)) : ''}` : `<b>${D.PAINTS[aPt].name} festés</b><div><span>Csak a kinézetet változtatja.</span></div>${noPt(aPt) ? again(noPt(aPt)) : ''}`}</div><button class="big ${aMd ? (noMd(aMd) ? 'poor' : 'arm') : noPt(aPt) ? 'poor' : 'arm'}" ${aMd ? `data-md="${aMd}"` : `data-pt="${aPt}"`}>${ic('ok', 18)}Megveszem ${aMd ? ic('steel', 18) + mSteel(aMd) : ic('money', 18) + D.PAINTS[aPt].money}</button>` : own ? `${barH(mx ? 1 : t.c, mx ? 1 : c.cards, mx ? 'Legfelső szint' : `${ic('card', 16)} ${t.c}/${c.cards} kártya`)}${mx ? '' : `<button class="big ${canUp(tSel) ? '' : 'poor'} ${aUp ? 'arm' : ''}" data-up>${aUp && !noUp ? ic('ok', 18) + 'Megveszem' : 'Fejleszt'} ${ic('money', 18)}${c.money}</button>`}<button data-dk class="${dk ? 'in' : ''}">${dk ? 'Pakliban' : s.deck.length >= D.DECK ? 'Csere' : 'Beteszem'}</button>` : `<div class="lk">${ic('lock', 20)} Itt eshet: ${src.map(L => `${L.name} (${pct(D.dropTable(L, s.mode).find(d => d.t === tSel)?.ch || 0)})`).join(', ') || 'hamarosan'}</div>`}</div></div>`,
    {
      t: k => {
        tSel = k;
        tTier = 1;
        snd('ui');
        keep(towers);
      },
      tier: k => {
        tTier = +k;
        snd('ui');
        keep(towers);
      },
      tab: k => {
        tTab = k;
        snd('ui');
        keep(towers);
      },
      up: () =>
        buy2('towers-up', noUp, towers, () => {
          t.c -= c.cards;
          s.money -= c.money;
          t.l++;
          save();
          snd('win');
          const mk = D.CARD.marks[t.l];
          toast(
            `<b>${X.name}: ${t.l}. szint</b>+${Math.round(D.CARD.per * 100)}% ${X.hp ? 'sebzés és életerő' : X.mark ? 'bemérés' : 'sebzés'}${mk ? ', ' + mk.t : ''}`
          );
          keep(towers);
          $('.dt .stage').classList.add('lvup');
        }),
      dk: () => {
        if (dk) {
          if (s.deck.length < 2) return toast('Legalább egy torony kell.');
          s.deck = s.deck.filter(x => x !== tSel);
        } else if (s.deck.length >= D.DECK) {
          modal(
            `<h2>Melyik helyett?</h2><div class="swap">${s.deck.map(k => `<button data-sw="${k}" class="cd q-${D.TOWERS[k].rar}"><em>${s.towers[k].l}</em><img src="${tp(k, 1)}" alt=""><b>${D.TOWERS[k].name}</b></button>`).join('')}</div><div class="row"><button id="m1">Mégse</button></div>`,
            'wide'
          );
          $('#m1').onclick = unmodal;
          wire($('#modal'), {
            sw: k => {
              s.deck[s.deck.indexOf(k)] = tSel;
              save();
              snd('build');
              unmodal();
              keep(towers);
            }
          });
          return;
        } else s.deck.push(tSel);
        save();
        snd('ui');
        keep(towers);
      },
      md: k => {
        if (D.MODS[k].works > s.base.works) {
          armK = '';
          snd('no');
          toast(`<b>${D.MODS[k].name}</b>A bázison a Műhelyt fejleszd ${D.MODS[k].works}. szintre!`);
          return;
        }
        t.mods = t.mods || [];
        const put = () => {
          t.mod = t.mod === k ? null : k;
          save();
          keep(towers);
        };
        if (t.mods.includes(k)) {
          armK = '';
          snd('ui');
          put();
        } else
          buy2('towers-md-' + k, noMd(k), towers, () => {
            s.steel -= mSteel(k);
            t.mods.push(k);
            t.mod = null;
            snd('build');
            put();
          });
      },
      pt: k => {
        t.pts = t.pts || [];
        const P = D.PAINTS[k],
          put = () => {
            t.p = k;
            save();
            keep(towers);
          };
        if (P.star && (s.road || 0) < P.star) {
          snd('no');
          toast(`<b>${P.name} festés</b>A Csillagút ${P.star} csillagos jutalma. Minden toronyra feltehető.`);
        } else if (!P.money || t.pts.includes(k)) {
          armK = '';
          snd('ui');
          put();
        } else
          buy2('towers-pt-' + k, noPt(k), towers, () => {
            s.money -= P.money;
            t.pts.push(k);
            snd('build');
            put();
          });
      }
    }
  );
}
// ---- hős ---- öltöztetőbaba, felszerelés összehasonlítással, képességek
let hTab = 'ge',
  hSlot = 'weapon',
  hIt = null;
const HROWS = [
  ['hp', 'Életerő', n0, 1],
  ['dmg', 'Sebzés', n1, 1],
  ['aps', 'Lövés/mp', n1, 1],
  ['dps', 'Sebzés/mp', n1, 1],
  ['range', 'Hatótáv', n1, 1],
  ['spd', 'Sebesség', n1, 1],
  ['cd', 'Képesség töltése', v => n1(v) + ' mp', -1],
  ['crit', 'Kritikus esély', v => n0(v * 100) + '%', 1]
];
const hv = H => ({
  hp: H.hp,
  dmg: H.dmg,
  aps: 1 / H.rate,
  dps: H.dmg / H.rate,
  range: H.range,
  spd: H.spd,
  cd: H.ab.cd * H.cd,
  crit: H.crit
});
const spec = I =>
  [
    I.splash && 'robbanó lövés',
    I.burn && 'felgyújtja a célt',
    I.chain && `${I.chain} célpontra ugrik`,
    I.regen && 'harc közben is gyógyul',
    I.crit && 'dupla sebzés esélye'
  ].filter(Boolean);
function hero() {
  const id = s.hero,
    H0 = D.HEROES[id],
    M = me(),
    H = D.heroStats(s),
    lv = H.lvl,
    a = 40 * (lv - 1) ** 2,
    b = 40 * lv ** 2,
    p = heroPts(),
    eq = H.eq,
    its = Object.keys(D.ITEMS).filter(k => D.ITEMS[k].slot === hSlot && (!D.ITEMS[k].hero || D.ITEMS[k].hero === id));
  if (!its.includes(hIt)) hIt = eq[hSlot];
  const has = k => s.items[k] || D.ITEMS[k].rar === 'c',
    I = D.ITEMS[hIt],
    worn = eq[hSlot] === hIt,
    il = s.items[hIt] || 1,
    aIu = armK === 'hero-iu',
    aSk = armK.startsWith('hero-sk-') ? armK.slice(8) : '',
    c = iCost(il, hIt),
    ihave = s.itc[hIt] || 0,
    noIu =
      ihave < c.cards
        ? `Még ${c.cards - ihave} kártya kell ebből a tárgyból.`
        : s.steel < c.steel
          ? `Még ${c.steel - s.steel} acél kell.`
          : s.money < c.money
            ? `Még ${c.money - s.money} zsold kell.`
            : '';
  let V = hv(H);
  delete s.nw[hIt];
  let N, cap;
  if (aIu) {
    V = hv(D.heroStats(s, id, { [hSlot]: hIt }));
    N = hv(D.heroStats({ ...s, items: { ...s.items, [hIt]: il + 1 } }, id, { [hSlot]: hIt }));
    cap = `${il}. szint <em class="g">→ ${il + 1}. szint</em> · ${again(noIu)}`;
  } else if (worn) {
    if (il < D.ITEM_MAX && hIt !== 'e_none') {
      N = hv(D.heroStats({ ...s, items: { ...s.items, [hIt]: il + 1 } }));
      cap = `${il}. szint <em class="g">→ ${il + 1}. szint</em>`;
    } else {
      N = V;
      cap = `${il}. szint`;
    }
  } else {
    N = hv(D.heroStats(s, id, { [hSlot]: hIt }));
    cap = `ehhez képest: ${D.ITEMS[eq[hSlot]].name}`;
  }
  const cmp = HROWS.filter(q => V[q[0]] || N[q[0]])
      .map(([q, nm, f, dir]) => {
        const ch = f(V[q]) !== f(N[q]),
          good = (N[q] - V[q]) * dir > 0;
        return ch ? `<div><span>${nm}</span><b>${f(V[q])}</b><em class="${good ? '' : 'bad'}">→ ${f(N[q])}</em></div>` : '';
      })
      .join(''),
    src = D.LEVELS.filter(L => L.item.some(q => q[0] === hIt));
  const inv = `<div class="its" data-scrollx>${its.map(k => `<button data-it="${k}" class="q-${D.ITEMS[k].rar} ${k === hIt ? 'on' : ''} ${has(k) ? '' : 'unk'}"><img src="${ip(k)}" alt="${D.ITEMS[k].name}">${eq[hSlot] === k ? `<s>${ic('ok', 15)}</s>` : ''}${has(k) && k !== 'e_none' ? `<em>${s.items[k] || 1}</em>` : ''}${s.nw[k] || (has(k) && canItem(k)) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="idt q-${I.rar}"><div class="dh"><b>${I.name}</b>${chip(I.rar)}</div><small class="hint">${I.d}${spec(I).length ? ` <b class="y">${spec(I).join(', ')}.</b>` : ''}</small><small class="hint">${cap}</small><div class="cmp">${cmp || '<small class="hint">Nincs különbség.</small>'}</div>${hSlot === 'armor' && BASE[id].scarf ? `<div class="scf"><small>Sál:</small>${D.SCARVES.map((q, i) => `<button data-sc="${i}" class="${(M.scarf || 0) === i ? 'on' : ''}" style="background:${q}" aria-label="Sál színe"></button>`).join('')}</div>` : ''}${has(hIt) && hIt !== 'e_none' ? `<div class="icb">${il >= D.ITEM_MAX ? barH(1, 1, 'Legfelső szint') : barH(ihave, c.cards, `${ic('card', 16)} ${ihave}/${c.cards} kártya`, ihave >= c.cards ? '#5fae2a' : '')}</div>` : ''}<div class="row">${!has(hIt) ? `<div class="lk">${ic('lock', 20)} Itt eshet: ${src.map(L => `${L.name} (${pct(D.itemTable(s, L, s.mode).find(d => d.id === hIt)?.ch || 0)})`).join(', ') || 'hamarosan'}</div>` : `${worn ? '<button class="in">Rajta van</button>' : '<button class="big" data-eq>Felveszem</button>'}${il < D.ITEM_MAX && hIt !== 'e_none' ? `<button data-iu class="${canItem(hIt) ? '' : 'poor'} ${aIu ? 'arm' : ''}">${aIu && !noIu ? ic('ok', 18) + 'Megveszem' : 'Fejleszt'} ${ic('steel', 18)}${c.steel} ${ic('money', 18)}${c.money}</button>` : ''}`}</div></div>`;
  const skills =
    `<small class="hint">${p > 0 ? `<b class="y">${p} elkölthető pont</b>` : 'Minden új szint 1 pontot ad. Tapasztalat a csatákért jár.'}</small>` +
    Object.keys(D.HERO_SKILLS)
      .map(k => {
        const K = k === 'ab' ? { name: H0.ab.name, max: 3, d: H0.abd, ic: H0.ab.k } : D.HERO_SKILLS[k],
          l = M.sk[k] || 0;
        return `<div class="sk1 ${aSk === k ? 'arm' : ''}"><span>${SKI[K.ic]}</span><div><b>${K.name}</b><small>${k === 'ab' && !l ? H0.ab.d + ' ' : ''}${l < K.max ? 'Következő: ' + K.d[l] : 'Kész: ' + K.d[l - 1]}</small>${aSk === k ? `<small>${again(p > 0 ? '' : 'Ehhez új szintet kell lépned.')}</small>` : ''}<i class="pips">${[1, 2, 3].map(i => `<u class="${i <= l ? 'y' : aSk === k && i === l + 1 ? 'nx' : ''}"></u>`).join('')}</i></div>${l < K.max ? `<button data-sk="${k}" class="${p > 0 ? 'big' : 'poor'}" aria-label="Fejlesztés">${aSk === k && p > 0 ? ic('ok', 24) : '+'}</button>` : ic('ok', 24)}</div>`;
      })
      .join('');
  const story = `${id === 'solyom' ? `<div class="rv"><div><img src="${pic.h_solyom}" alt=""><b>${s.duel.w}</b></div><h2>vs</h2><div><b>${s.duel.l}</b><img src="${pic.viper}" alt=""></div></div>` : ''}${H0.story.map(q => `<p>${q}</p>`).join('')}`;
  panel(
    'hero',
    H0.name,
    `<div class="hsel">${Object.keys(D.HEROES)
      .map(h => {
        const Q = D.HEROES[h],
          o = s.heroes[h];
        return `<button data-h="${h}" class="${h === id ? 'on' : ''} ${o ? '' : 'unk'}"><img src="${pic['h_' + h]}" alt="${Q.name}"><small>${o ? Q.short : 'Zárolva'}</small></button>`;
      })
      .join('')}</div>
    <div class="hl"><div class="stage doll"><img src="${heroFull(lookOf(id, has(hIt) || hTab === 'ge' ? { [hSlot]: hTab === 'ge' ? hIt : eq[hSlot] } : {}))}" alt="">${Object.keys(
      D.SLOTS
    )
      .map(
        q =>
          `<button data-sl="${q}" class="sl-${q} q-${D.ITEMS[eq[q]].rar} ${hSlot === q && hTab === 'ge' ? 'on' : ''}" aria-label="${D.SLOTS[q]}"><img src="${ip(eq[q])}" alt=""><small>${D.SLOTS[q]}</small>${Object.keys(s.nw).some(k => D.ITEMS[k].slot === q && (!D.ITEMS[k].hero || D.ITEMS[k].hero === id)) ? '<i class="dot"></i>' : ''}</button>`
      )
      .join(
        ''
      )}</div><div class="hx"><b class="tn">${lv}. szint</b>${barH(M.xp - a, b - a, `${M.xp - a}/${b - a}`)}</div><div class="hs"><span>${ic('heart', 17)}${H.hp}</span><span>${ic('aim', 17)}${n1(H.dmg)}</span><span>${ic('fast', 17)}${n1(1 / H.rate)}/mp</span></div></div>
    <div class="hr"><div class="seg sm">${[
      ['ge', 'Felszerelés', Object.keys(s.nw).length],
      ['sk', 'Képességek', p > 0],
      ['st', 'Történet', 0]
    ]
      .map(q => `<button data-tab="${q[0]}" class="${hTab === q[0] ? 'on' : ''}">${q[1]}${q[2] ? '<em class="dot"></em>' : ''}</button>`)
      .join('')}</div><div class="hb" data-scroll>${hTab === 'ge' ? inv : hTab === 'sk' ? skills : story}</div></div>`,
    {
      h: h => {
        if (!s.heroes[h]) {
          snd('no');
          toast(
            `<b>${D.HEROES[h].name}</b>${D.HEROES[h].role}. Csatlakozik, ha megnyered ezt a pályát: ${D.LEVELS.find(L => L.id === D.HEROES[h].win).name}.`
          );
          return;
        }
        s.hero = h;
        hIt = null;
        save();
        applyHero();
        snd('horn');
        keep(hero);
      },
      tab: k => {
        hTab = k;
        snd('ui');
        hero();
      },
      sl: k => {
        hSlot = k;
        hTab = 'ge';
        hIt = null;
        snd('ui');
        hero();
      },
      it: k => {
        hIt = k;
        snd('ui');
        keep(hero);
      },
      sc: k => {
        M.scarf = +k;
        save();
        applyHero();
        snd('ui');
        keep(hero);
      },
      eq: () => {
        M.eq[hSlot] = hIt;
        save();
        applyHero();
        snd('build');
        keep(hero);
      },
      iu: () =>
        buy2('hero-iu', noIu, hero, () => {
          s.itc[hIt] = ihave - c.cards;
          s.steel -= c.steel;
          s.money -= c.money;
          s.items[hIt] = il + 1;
          save();
          snd('win');
          toast(`<b>${I.name}: ${il + 1}. szint</b>`);
          keep(hero);
        }),
      sk: k =>
        buy2('hero-sk-' + k, p < 1 ? 'Nincs elkölthető pont. Nyerj csatákat!' : '', hero, () => {
          M.sk[k] = (M.sk[k] || 0) + 1;
          save();
          snd('build');
          keep(hero);
        })
    }
  );
}
// ellenségek
let fSel = 'merc';
function foes() {
  const E = D.ENEMIES[fSel],
    ty = E.kind === 'air' ? 'Légi' : E.kind === 'veh' ? 'Jármű' : 'Gyalogos';
  panel(
    'foes',
    'Ellenségek',
    `<div class="fg" data-scroll>${Object.keys(D.ENEMIES)
      .map(k => `<button data-f="${k}" class="${k === fSel ? 'on' : ''}"><img src="${pic['e_' + k]}" alt="${D.ENEMIES[k].name}"></button>`)
      .join(
        ''
      )}</div><div class="fd"><div class="stage red"><img src="${pic['e_' + fSel]}" alt=""></div><div class="fi" data-scroll><b class="tn">${E.name}</b><small>${ty}${E.boss ? ' · Főellenség' : E.hero ? ' · Rivális hős' : ''}</small><p>${E.d}</p>${stR('Életerő', Math.sqrt(E.hp), 45, E.hp)}${stR('Páncél', E.armor, 0.8, Math.round(E.armor * 100) + '%')}${stR('Sebesség', E.spd, 2.2, (E.spd + '').replace('.', ','))}${stR('Sebzés', Math.sqrt(E.dmg), 9, E.dmg)}<p class="tip"><b>Tipp:</b> ${E.tip || (E.kind === 'air' ? 'Gépágyú és dróndokk kell ellene, a katonák nem érik el.' : E.armor >= 0.4 ? 'Rakétával és radarral a leghatásosabb.' : 'A laktanya katonái feltartják, a gépágyú elintézi.')}</p></div></div>`,
    {
      f: k => {
        fSel = k;
        snd('ui');
        keep(foes);
      }
    }
  );
}
// kitüntetések
function medals() {
  panel(
    'medals',
    'Kitüntetések',
    `<div class="mg" data-scroll>${D.MEDALS.slice()
      .sort((a, b) => medalReady(b) - medalReady(a))
      .map(m => {
        const v = Math.min(m.n, s.cnt[m.stat] || 0),
          got = s.med[m.id],
          r = medalReady(m);
        return `<div class="md ${got ? 'got' : r ? 'rdy' : ''}"><span>${ic('medal', 40)}</span><div><b>${m.name}</b><small>${m.d}</small>${got ? '<small class="y">Átvéve</small>' : r ? `<button class="big" data-m="${m.id}">Átveszem ${m.money ? ic('money', 18) + m.money : ic('steel', 18) + m.steel}</button>` : barH(v, m.n, `${v}/${m.n}`)}</div></div>`;
      })
      .join('')}</div>`,
    {
      m: id => {
        const m = D.MEDALS.find(m => m.id === id);
        s.med[id] = 1;
        s.money += m.money || 0;
        s.steel += m.steel || 0;
        save();
        snd('win');
        toast(`<b>${m.name}</b>+${m.money ? m.money + ' zsold' : m.steel + ' acél'}`);
        keep(medals);
      }
    }
  );
}
// Csillagút: a pályákon gyűjtött csillagokért sorban járó jutalmak
const roadPic = q =>
  q.item
    ? [ip(q.item), D.ITEMS[q.item].name, D.ITEMS[q.item].rar]
    : q.card
      ? [tp(q.card[0], 1), `${q.card[1]} ${D.TOWERS[q.card[0]].name}-kártya`, D.TOWERS[q.card[0]].rar]
      : q.paint
        ? [tp('gun', 4, D.PAINTS[q.paint].col), `${D.PAINTS[q.paint].name} festés minden toronyra`, 'e']
        : q.weak
          ? ['', `${q.weak}–${q.weak} kártya a két leggyengébb tornyodnak`, 'r']
          : ['', '', 'c'];
function road() {
  const n = D.starSum(s),
    nx = D.roadNext(s),
    max = D.ROAD[D.ROAD.length - 1].n;
  panel(
    'road',
    'Csillagút',
    `<div class="rdh"><div class="rdn">${ic('star', 34)}<b>${n}</b><small>/${max}</small></div><p>Pályánként 9 csillag jár: Könnyűn 3, Normálon 6, Nehézen 9. A nehezebb fokozat a könnyebbet is beszámítja.</p><div class="rdl">${D.LEVELS.map(L => `<span>${L.id}. ${L.name} <b class="${D.starPts(s, L) === 9 ? 'y' : ''}">${D.starPts(s, L)}/9</b></span>`).join('')}</div></div>
    <div class="rdt" data-scrollx>${D.ROAD.map(q => {
      const got = (s.road || 0) >= q.n,
        rdy = !got && n >= q.n,
        now = rdy && nx === q,
        [src, t, rar] = roadPic(q),
        pay = `${q.money ? ic('money', 18) + q.money : ''} ${q.steel ? ic('steel', 18) + q.steel : ''}`;
      return `<div class="rd q-${rar} ${got ? 'got' : rdy ? 'rdy' : ''}"><em>${ic('star', 18)}${q.n}</em><span class="rdi">${src ? `<img src="${src}" alt="">` : q.weak ? ic('card', 54) : ic('money', 54)}</span><b>${t || pay}</b>${t && q.money ? `<small>${pay}</small>` : ''}${got ? `<u>${ic('ok', 18)} Átvéve</u>` : now ? '<button class="big" data-take>Átveszem</button>' : `<u>${rdy ? 'Vár rád' : `még ${q.n - n}`}</u>`}</div>`;
    }).join('')}</div>`,
    {
      take: () => {
        const r = D.roadTake(s);
        if (!r) return;
        noteNew(r);
        save();
        snd('win');
        keep(road);
        modal(`<h2>Csillagút: ${s.road} csillag</h2>${lootRow(r)}<div class="row"><button class="big" id="m1">Rendben</button></div>`, 'wide');
        $('#m1').onclick = unmodal;
        party(0);
      }
    }
  );
  const e = $('#panel .rd.rdy') || $('#panel .rd:not(.got)');
  if (e) $('#panel .rdt').scrollLeft = Math.max(0, e.offsetLeft - 120);
}
// beállítások
function settings() {
  modal(
    `<h2>Beállítások</h2><div class="set"><button id="q1">Hang: ${s.mute ? 'ki' : 'be'}</button><button id="q2">Zene: ${s.nomusic ? 'ki' : 'be'}</button><button id="q4">Képfrissítés: ${s.fps ? 'legfeljebb ' + s.fps : 'amennyit a kijelző tud'}</button><button id="q5">Képkockaszám kiírása: ${s.showfps ? 'be' : 'ki'}</button><button id="q7">Grafika: ${s.g2 === 0 ? 'régi' : 'új'}</button><button id="q6">Mentés és visszaállítás</button><button id="q3">Bevezető és párbeszédek újra</button></div><p><small>${cloudText()}<br>Kijelző: ${screen.width}×${screen.height}, oldal ${innerWidth}×${innerHeight}, játék ${vw}×${vh}, felső behúzás ${view.top}, levonva ${view.cut}</small></p><div class="row"><button class="big" id="q0">Kész</button></div>`
  );
  $('#q0').onclick = unmodal;
  $('#q1').onclick = () => {
    s.mute = s.mute ? 0 : 1;
    save();
    settings();
  };
  $('#q2').onclick = () => {
    s.nomusic = s.nomusic ? 0 : 1;
    save();
    settings();
  };
  $('#q4').onclick = () => {
    s.fps = s.fps ? (s.fps === 60 ? 30 : 0) : 60;
    no120 = 0;
    qf = 1;
    canvasSize();
    save();
    settings();
  };
  $('#q7').onclick = () => {
    s.g2 = s.g2 === 0 ? 1 : 0;
    save();
    setG2();
    settings();
  };
  $('#q6').onclick = () => {
    snd('ui');
    keepPage();
  };
  $('#q5').onclick = () => {
    s.showfps = s.showfps ? 0 : 1;
    save();
    settings();
  };
  $('#q3').onclick = () => {
    s.tut = 0;
    s.seen = {};
    save();
    unmodal();
    toast('A következő csatában újra látod őket.');
  };
}
const PAGES = {
  base: () => {
    if (!s.stars[1]) {
      snd('no');
      toast('<b>Bázis</b>Az első győzelem után nyílik meg.');
      return;
    }
    bSel = '';
    bc.on = 0;
    base();
    talk('base');
  },
  tow: towers,
  hero,
  foe: foes,
  med: medals,
  set: settings
};
document.querySelectorAll('#menu [data-p]').forEach(
  b =>
    (b.onclick = () => {
      snd('ui');
      PAGES[b.dataset.p]();
    })
);
setInterval(() => {
  if (scene === 'base' || scene === 'map') buildTick();
  if (scene === 'base') baseTime();
}, 1000);
setInterval(() => {
  if (scene === 'map' && !cur && $('#modal').hidden) {
    const a = s.energy;
    energy();
    if (a !== s.energy) home();
  }
}, 15000);
let rz = 0;
const resized = () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    titleBg = mapBg = baseBg = null;
    bc.on = 0;
    layout();
    if (B) close();
  }, 120);
};
addEventListener('resize', resized);
// az alkalmazáson belüli nézet néha szól nélkül változtat méretet
setInterval(() => viewMoved() && resized(), 700);
// ---- indulás ----
// grafika: új (festett, sprite-os) vagy régi (tiszta vonalrajz); a Beállításokban váltható
function setG2() {
  G2.on = s.g2 === 0 ? 0 : 1;
  cacheClear();
  for (const k in lazy) delete lazy[k];
  titleBg = mapBg = baseBg = null;
  bc.on = 0;
  pics();
  if (lvl) {
    const L = lvl;
    world(L, 1);
  }
  if (cur && PAGES[cur]) PAGES[cur]();
}
AI.load()
  .then(setG2)
  .catch(() => {});
setTimeout(() => {
  G2.on = s.g2 === 0 ? 0 : 1;
  layout();
  pics();
  applyHero();
  $('#hero').insertAdjacentHTML('afterbegin', `<img src="${pic.hero}" alt="">`);
  title();
  battleAuto(); // frissítés vagy megszakadás után egyből vissza a csatába
  $('#load').remove();
  cloudInit();
  try {
    navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {});
  } catch (e) {}
  requestAnimationFrame(frame);
  window.__g = {
    get B() {
      return B;
    },
    get s() {
      return s;
    },
    sx,
    sy,
    look,
    cam,
    loc,
    get paused() {
      return paused;
    },
    get GIMS() {
      return B.gim;
    },
    home,
    base,
    applyHero,
    towers,
    hero,
    world,
    battle: (id, e) =>
      battle(
        D.LEVELS.find(L => L.id === id),
        e
      )
  };
}, 30);
