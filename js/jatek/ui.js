// ===== KEZELŐFELÜLET: gombok, menük, mentés =====
'use strict';
const I = {
  // ikonok
  wx_rain:
    '<path d="M6 14a4 4 0 0 1 .5-8 5.500 5.500 0 0 1 10.500 1 3.600 3.600 0 0 1 .5 7z" fill="#b9d4ea" stroke="#2a1712" stroke-width="1.500"/><path d="M8 16l-1.500 4M12.500 16L11 20M17 16l-1.500 4" stroke="#6ac0ff" stroke-width="2.200" stroke-linecap="round"/>',
  wx_storm:
    '<path d="M6 13a4 4 0 0 1 .5-8 5.500 5.500 0 0 1 10.500 1 3.600 3.600 0 0 1 .5 7z" fill="#7a86a0" stroke="#2a1712" stroke-width="1.500"/><path d="M13 11l-4 6h3l-1 5 5-7h-3l1.500-4z" fill="#ffe25a" stroke="#2a1712" stroke-width="1.200" stroke-linejoin="round"/>',
  wx_snow:
    '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9 4.500l3 3 3-3M9 19.500l3-3 3 3" fill="none" stroke="#e8f8ff" stroke-width="2.200" stroke-linecap="round"/>',
  wx_wind:
    '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.500 2.500 0 1 1-2.500 2.500" fill="none" stroke="#e8f4f0" stroke-width="2.400" stroke-linecap="round"/>',
  wx_sand: '<path d="M3 8h14M6 12h15M3 16h12M9 20h9" stroke="#ffd27a" stroke-width="2.800" stroke-linecap="round"/>',
  wx_fog: '<path d="M4 8h16M3 12h13M7 16h14M4 20h11" stroke="#dfe6e8" stroke-width="2.800" stroke-linecap="round"/>',
  hero: '<circle cx="12" cy="8" r="5" fill="#f2b684" stroke="#2a1712" stroke-width="1.600"/><path d="M6.500 7.500Q6 2 12 2t5.500 5.500Q12 4.500 6.500 7.500z" fill="#7f9b35" stroke="#2a1712" stroke-width="1.500"/><path d="M4 21q0-7 8-7t8 7z" fill="#4b7f96" stroke="#2a1712" stroke-width="1.600"/>',
  slam: '<path d="M12 3v8M8 8l4 4 4-4" stroke="#fff" stroke-width="3" fill="none"/><path d="M3 17l4-2 3 3 3-4 3 4 2-2 3 2" stroke="#ffc928" stroke-width="2.600" fill="none" stroke-linejoin="round"/>',
  turret: '<path d="M4 20l4-7h6l4 7M8 13V8h7v5M15 10h7" fill="#ffc928" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  back: '<path d="M14 4l-8 8 8 8M6 12h13" fill="none" stroke="#fff3d8" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',
  inf: '<path d="M7.500 8a4 4 0 1 0 0 8c3 0 6-8 9-8a4 4 0 1 1 0 8c-3 0-6-8-9-8z" fill="none" stroke="#4fe0f0" stroke-width="2.800"/>',
  medal:
    '<path d="M6 2h5l2 8H9zM18 2h-5l-2 8h4z" fill="#d23a2a" stroke="#2a1712" stroke-width="1.400" stroke-linejoin="round"/><circle cx="12" cy="15" r="6.500" fill="#ffc928" stroke="#2a1712" stroke-width="1.500"/><path d="M12 11l1.200 2.600 2.800.3-2.100 1.900.6 2.800-2.500-1.400-2.500 1.400.6-2.800L8 13.900l2.800-.3z" fill="#fff6d0"/>',
  tower:
    '<path d="M5 21l1.500-9h11L19 21zM4 12V6h3v2h3V6h4v2h3V6h3v6z" fill="#9db84a" stroke="#2a1712" stroke-width="1.600" stroke-linejoin="round"/><path d="M10 21v-4q0-2 2-2t2 2v4z" fill="#2a1712"/>',
  skull:
    '<path d="M12 3c5.500 0 8.500 3.500 8.500 8 0 3-1.500 4.500-3.500 5.500V20H7v-3.500C5 15.500 3.500 14 3.500 11 3.500 6.500 6.500 3 12 3z" fill="#fff6e0" stroke="#2a1712" stroke-width="1.800" stroke-linejoin="round"/><circle cx="8.500" cy="11.500" r="2.300" fill="#2a1712"/><circle cx="15.500" cy="11.500" r="2.300" fill="#2a1712"/><path d="M10 17v3M14 17v3M12 14.500v1.500" stroke="#2a1712" stroke-width="1.500"/>',
  flag: '<path d="M6 3v18" stroke="#fff" stroke-width="2.400"/><path d="M7 4l12 4-12 5z" fill="#4fe0f0" stroke="#2a1712" stroke-width="1.500" stroke-linejoin="round"/>',
  gear: '<path d="M10.300 2h3.400l.5 2.700 2 .9 2.300-1.600 2.400 2.400-1.600 2.300.9 2 2.700.5v3.400l-2.700.5-.9 2 1.600 2.300-2.400 2.400-2.300-1.600-2 .9-.5 2.700h-3.400l-.5-2.700-2-.9-2.300 1.600-2.400-2.400 1.600-2.300-.9-2-2.700-.5v-3.400l2.700-.5.9-2-1.600-2.300 2.400-2.400 2.300 1.600 2-.9z" transform="translate(1.200 1.200) scale(.9)" fill="#ffc928"/><circle cx="12" cy="12" r="3.400" fill="#2a1712"/>',
  money:
    '<circle cx="12" cy="12" r="9" fill="#ffc53a" stroke="#7a4d00" stroke-width="2"/><path d="M12 7v10M9 9.5h4.500a2 2 0 0 1 0 4H9" fill="none" stroke="#7a4d00" stroke-width="2"/>',
  steel:
    '<path d="M3 15l4-7h12l3 7-4 4H7z" fill="#b9c8cc" stroke="#33454c" stroke-width="2" stroke-linejoin="round"/><path d="M7 8l3 7H3M10 15l8 4" stroke="#33454c" stroke-width="1.500" fill="none"/>',
  energy: '<path d="M13 2L5 14h6l-1 8 9-13h-6z" fill="#3df0e0" stroke="#0c4a4c" stroke-width="1.800" stroke-linejoin="round"/>',
  card: '<rect x="5" y="2.500" width="14" height="19" rx="2.500" fill="#ff6a2e" stroke="#5e2208" stroke-width="2"/><path d="M9 17v-5l-1-2h2l2 1.500 2-1.500h2l-1 2v5z" fill="#fff"/>',
  heart:
    '<path d="M12 21C3 14 3 9 5 6.500S10.500 4 12 7.500C13.500 4 17 4 19 6.500S21 14 12 21z" fill="#ff5a4a" stroke="#5e1410" stroke-width="1.800"/>',
  star: '<path d="M12 2.500l2.900 6.200 6.600.8-4.900 4.600 1.300 6.700L12 17.500l-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z" fill="currentColor" stroke="#4a2f00" stroke-width="1.500" stroke-linejoin="round"/>',
  air: '<path d="M12 2l2 7 7 5v2l-7-2-.5 5 2.500 2v1l-4-1-4 1v-1l2.500-2-.5-5-7 2v-2l7-5z" fill="#eceee6" stroke="#1d2428" stroke-width="1.500" stroke-linejoin="round"/>',
  squad:
    '<g fill="#eceee6" stroke="#1d2428" stroke-width="1.500"><circle cx="8" cy="7" r="3.500"/><path d="M2.500 21v-5q0-4 5.500-4t5.500 4v5z"/><circle cx="17" cy="9" r="3"/><path d="M13.500 21v-4q0-3.500 4-3.500t4 3.500v4z"/></g>',
  aim: '<g fill="none" stroke="#fff" stroke-width="2.200"><circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/></g>',
  hammer:
    '<path d="M13 9L4 18l2.500 2.500 9-9z" fill="#c08a4a" stroke="#3a2210" stroke-width="1.300"/><path d="M10 6l4-3.500 7 6.500-3 3.500-3-1.500-1.500.5-3.500-3z" fill="#c8d0d8" stroke="#1d2428" stroke-width="1.500" stroke-linejoin="round"/>',
  clock:
    '<circle cx="12" cy="12" r="9" fill="#fff3d8" stroke="#1d2428" stroke-width="2"/><path d="M12 6.500V12l4 2.500" fill="none" stroke="#1d2428" stroke-width="2.200" stroke-linecap="round"/>',
  base: '<path d="M3 21V11l9-7 9 7v10z" fill="#c9a468" stroke="#1d2428" stroke-width="1.600" stroke-linejoin="round"/><path d="M1.500 11.500L12 3l10.500 8.500" fill="none" stroke="#7f9b35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.500 21v-7h5v7z" fill="#4a3527"/>',
  drop: '<path d="M3 10q0-7.500 9-7.500T21 10q-3-2-4.500 0-1.500-2-4.500 0-3-2-4.500 0Q6 8 3 10z" fill="#e8eee0" stroke="#1d2428" stroke-width="1.400" stroke-linejoin="round"/><path d="M4 10l5 6M20 10l-5 6M12 10v5" stroke="#e8eee0" stroke-width="1.300"/><rect x="7.500" y="15" width="9" height="7" rx="1" fill="#c89448" stroke="#1d2428" stroke-width="1.500"/>',
  arty: '<g fill="#f0a83a" stroke="#1d2428" stroke-width="1.400" stroke-linejoin="round"><path d="M5 3q3 1 3 5v5H2V8q0-4 3-5zM13 7q3 1 3 5v5h-6v-5q0-4 3-5zM20 2q2.500 1 2.500 4v4h-5V6q0-3 2.500-4z"/></g><path d="M5 15v4M13 19v3M20 12v5" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
  pause: '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="#fff"/>',
  fast: '<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="#fff"/>',
  up: '<path d="M12 4l7 8h-4v8H9v-8H5z" fill="#7dff9a"/>',
  ok: '<path d="M4 13l5 5L20 6" fill="none" stroke="#7dff9a" stroke-width="3.500"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.500"/>',
  snd: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8q3 4 0 8" stroke="#fff" stroke-width="2" fill="none"/>'
};
const ic = (k, s) => `<svg class="ic" viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" aria-hidden="true">${I[k]}</svg>`;
// ---- csata közbeni kijelzők ----
const CM = ['squad', 'air', 'drop', 'arty']; // parancsgombok sorrendje
let tt = 0,
  lastM = 0,
  sel = null,
  heroSel = false,
  armed = null,
  over = false;
const set = (e, v) => {
  if (e.textContent !== v) e.textContent = v;
};
function toast(h) {
  const t = $('#toast');
  t.innerHTML = h;
  t.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove('on'), 2300);
}
// meglepetés-szalag a csata közepén (data.js, SURP)
function surBand(k) {
  const q = D.SURP[k],
    e = $('#sur');
  e.innerHTML = `<b>${q.name}</b>${q.d}`;
  e.classList.remove('on');
  void e.offsetWidth; // hogy az animáció elölről induljon
  e.classList.toggle('good', !!q.good);
  e.classList.add('on');
  $('#toast').classList.remove('on');
}
// számlálók a kitüntetésekhez
let newMed = null; // csata végén itt gyűlnek az új kitüntetések
function count(k, n, abs) {
  const o = s.cnt[k] || 0,
    v = abs ? Math.max(o, n) : o + n;
  s.cnt[k] = v;
  for (const m of D.MEDALS)
    if (m.stat === k && o < m.n && v >= m.n) {
      if (newMed) {
        newMed.push(m.name);
        continue;
      }
      const t = `<b>Kitüntetés: ${m.name}</b>A jutalom a főmenüben vár.`;
      setTimeout(() => {
        toast(t);
        snd('combo');
      }, 700);
      save();
    }
}
const hurtHud = () => {
  const e = $('#lvb');
  e.classList.remove('hit');
  void e.offsetWidth;
  e.classList.add('hit');
};
function hud() {
  set($('#lv'), '' + B.lives);
  set($('#cs'), '' + B.cash);
  $('#esb').hidden = !B.esc;
  if (B.esc) set($('#es'), '' + B.esc);
  set($('#wv'), B.L.endless ? '' + B.wave : `${B.wave}/${B.L.waves.length}`);
  const h = B.hero,
    cd = (e, v, m) => {
      const p = Math.max(0, Math.min(1, v / m)) * 100;
      e.style.setProperty('--c', p.toFixed(1) + '%');
      e.classList.toggle('wait', v > 0);
      set(e.querySelector('i'), v > 0 ? '' + Math.ceil(v) : '');
    };
  cd($('#hero'), h.dead, h.deadM || 15);
  $('#hhp').style.width = Math.max(0, h.dead > 0 ? 0 : (h.hp / h.max) * 100) + '%';
  cd($('#snipe'), h.dead > 0 ? h.dead : h.skill, h.skillM || h.S.ab.cd);
  $('#hero').classList.toggle('on', heroSel);
  for (const c of CM) {
    if (!(c in B.cd)) continue;
    cd($('#c-' + c), B.cd[c], D.CMDS[c].cd * B.cdf);
    $('#c-' + c).classList.toggle('on', armed === c);
  }
  const W = B.en.find(e => e.wind > 0 && e.duel),
    db = $('#dodge');
  db.hidden = !W;
  if (W && (s.cnt.dodges || 0) < 2) {
    info('<b>Most!</b> Koppints a Kitérésre, mielőtt lesújt!');
    db._t = 1;
  } else if (db._t) {
    db._t = 0;
    $('#info').hidden = true;
  }
  if (W) db.style.setProperty('--p', (1 - W.wind / W.windM) * 360 + 'deg');
  rivals();
  for (const b of document.querySelectorAll('#rad button[data-c]')) b.classList.toggle('poor', B.cash < +b.dataset.c);
  placeRad();
  waveBtns();
  tutorial();
  if (sel && sel.E) {
    if (sel.hp <= 0 || sel.gone) close();
    else unitInfo(sel);
  } else if (sel && sel.kind) unitInfo(sel);
}
// a főellenségek életereje felül
function rivals() {
  const L = B.en.filter(e => e.E.hero || e.E.boss).slice(0, 2),
    el = $('#rivals'),
    key = L.map(e => e.id).join();
  if (el._k !== key) {
    el._k = key;
    el.innerHTML = L.map(
      e => `<div><img src="${pic[e.E.face || (e.E.hero ? 'viper' : 'buldo')]}" alt=""><b>${e.E.name}</b><u><s></s>${(e.E.phase || []).map(p => `<i style="left:${p * 100}%"></i>`).join('')}</u></div>`
    ).join('');
  }
  L.forEach((e, i) => {
    el.children[i].querySelector('s').style.width = Math.max(0, (e.hp / e.max) * 100) + '%';
  });
}
// hullámjelző koponyák az utak elején: 1. koppintás megmutatja, mi jön, a 2. indítja
let wq = false;
const wavePt = i => S.at(B.paths[i], 3.6, {});
function waveBtns() {
  const show = (!TR.on || TR.skull()) && !B.over && B.wave < B.L.waves.length && (B.wave === 0 || (B.next > 0 && !B.queue.length)) && !(!s.tut && !B.tw.length && !TR.on),
    W = B.waveInfo(B.wave);
  let py = -99;
  lvl.paths.forEach((p, i) => {
    const b = $('#w' + i);
    if (!b) return;
    const on = show && W[i];
    b.hidden = !on;
    if (!on) return;
    const wp = wavePt(i),
      rx = sx(wp.x),
      ry = sy(wp.z + 0.1),
      x = Math.max(108, rx),
      y0 = Math.max(92, Math.min(vh - 120, ry)),
      y = Math.abs(y0 - py) < 68 ? py + 68 : y0;
    py = y;
    b.style.transform = `translate(${x}px,${y}px)`;
    b.style.setProperty('--p', B.wave ? (1 - B.next / B.nextMax) * 360 + 'deg' : '360deg');
    b.classList.toggle('sel', wq);
  });
  if (!show && wq) {
    wq = false;
    $('#wave').hidden = true;
  }
  if (wq) set($('#wave em'), B.wave && !TR.on ? `Korai hívás: +${Math.round(Math.max(0, B.next) * 1.4)} pénz` : 'Koppints újra az indításhoz');
}
function waveTap() {
  if (!wq) {
    close();
    $('#toast').classList.remove('on');
    wq = true;
    const W = B.waveInfo(B.wave),
      all = {};
    for (const p in W) for (const k in W[p]) all[k] = (all[k] || 0) + W[p][k];
    $('#wave').innerHTML = `<b>${B.wave + 1}. hullám</b><div>${Object.keys(all)
      .map(k => `<span><img src="${pic['e_' + k]}" alt="">${D.ENEMIES[k].name} ×${all[k]}</span>`)
      .join('')}</div><em></em>`;
    $('#wave').hidden = false;
    snd('ui');
    return;
  }
  wq = false;
  $('#wave').hidden = true;
  if (!B.wave) {
    say(HQ, pickR(D.TALK.start), 3.2);
    snd('horn');
  }
  B.startWave();
}
function close() {
  sel = null;
  rad = null;
  $('#rad').innerHTML = '';
  $('#info').hidden = true;
  area.on = 0;
  if (wq) {
    wq = false;
    $('#wave').hidden = true;
  }
}
const ring = (x, z, r, r2, c) => {
    area.on = 1;
    area.x = x;
    area.z = z;
    area.r = r;
    area.r2 = r2 || 0;
    area.c = c;
  },
  info = h => {
    if ($('#info').hidden || $('#info')._h !== h) {
      $('#info')._h = h;
      $('#info').innerHTML = h;
      $('#info').hidden = false;
    }
  };
function unitInfo(o) {
  const E = o.E,
    n = E
      ? E.name
      : o.kind === 'hero'
        ? D.HEROES[s.hero].name
        : o.kind === 'gi'
          ? 'Katona'
          : o.kind === 'tank'
            ? D.TOWERS.tank.names[o.lv - 1]
            : o.kind === 'sold'
              ? { smed: 'Szanitéc', roham: 'Rohamosztagos' }[o.sub] || 'Tartalékos'
              : 'Ejtőernyős';
  info(
    `<b>${n}</b> ${ic('heart', 16)} ${Math.max(0, Math.ceil(o.hp))}/${Math.round(o.max)}${E ? ` · páncél ${['nincs', 'gyenge', 'közepes', 'erős'][E.armor === 0 ? 0 : E.armor < 0.35 ? 1 : E.armor < 0.5 ? 2 : 3]} · ${E.lives} élet<br><small>${E.d}</small>` : ` · sebzés ${Math.round(o.dmg)}`}`
  );
}
// ---- gyűrűmenü ----
let rad = null;
const RR0 = 70;
function placeRad() {
  if (!rad) return;
  const m = 36,
    x = Math.max(RR0 + m, Math.min(vw - RR0 - m, sx(rad.x))),
    y = Math.max(RR0 + m, Math.min(vh - RR0 - m - 4, sy(rad.z, 0.35)));
  $('#rad').style.transform = `translate(${x}px,${y}px)`;
}
function radial(x, z, bs) {
  rad = { x, z, cur: -1, t: performance.now() };
  $('#rad').innerHTML =
    `<svg width="${RR0 * 2 + 20}" height="${RR0 * 2 + 20}" style="left:${-RR0 - 10}px;top:${-RR0 - 10}px"><circle cx="${RR0 + 10}" cy="${RR0 + 10}" r="${RR0}" class="c1"/><circle cx="${RR0 + 10}" cy="${RR0 + 10}" r="${RR0}" class="c2"/></svg>` +
    bs
      .map(
        (b, i) =>
          `<button style="left:${(Math.cos(b.a) * RR0).toFixed(1)}px;top:${(Math.sin(b.a) * RR0).toFixed(1)}px" class="${b.cls || ''}" ${b.cost ? `data-c="${b.cost}"` : ''} aria-label="${b.label}"><span>${b.img}</span>${b.t === '' ? '' : `<small>${b.t}</small>`}</button>`
      )
      .join('');
  placeRad();
  const el = [...$('#rad').querySelectorAll('button')];
  el.forEach(
    (e, i) =>
      (e.onclick = () => {
        const b = bs[i],
          now = performance.now();
        if (!rad || now - rad.t < (rad.cur < 0 ? 130 : 45)) return;
        rad.t = now;
        if (b.now) {
          b.go();
          return;
        }
        if (rad.cur !== i) {
          rad.cur = i;
          snd('ui');
          el.forEach((o, j) => {
            o.classList.toggle('sel', j === i);
            o.querySelector('span').innerHTML = j === i ? ic('ok', 34) : bs[j].img;
          });
          b.pre();
          if (b.cost || b.label === 'Eladás')
            $('#info').insertAdjacentHTML(
              'beforeend',
              b.cost && B.cash < b.cost
                ? ` <b class="ag no">Még ${b.cost - B.cash} pénz kell.</b>`
                : ` <b class="ag">Koppints újra${b.cost ? '' : ' az eladáshoz'}!</b>`
            );
        } else if (b.cost && B.cash < b.cost) {
          snd('no');
          toast('Ehhez még kevés a pénz.');
        } else {
          close();
          b.go();
          hud();
        }
      })
  );
}
const at5 = (i, n) => -Math.PI / 2 + (i * TAU) / n;
function padMenu(i) {
  const p = lvl.pads[i];
  close();
  sel = 'p' + i;
  const ks = TR.on ? Object.keys(B.lo.towers) : s.deck.filter(k => D.TOWERS[k]);
  radial(
    p[0],
    p[1],
    ks.map((k, j) => {
      const X = D.TOWERS[k],
        c = B.tcost(k, 0),
        q = B.lo.towers[k],
        T = D.towerStats(k, 0, q.lvl, q.mod),
        ft = TR.on || k === 'sat' ? -1 : B.padFit(i, k); // mennyire jó ez a hely ennek a toronynak
      if (TR.on && !TR.may(i, k))
        return {
          a: at5(j, ks.length),
          cls: 'poor',
          img: `<img src="${pic['i_' + k]}" alt="">`,
          t: '',
          label: X.name,
          now: 1,
          go: () => {
            snd('no');
            info(`<b>${X.name}</b> ${X.role}. Ez is sorra kerül!`);
          }
        };
      return {
        a: at5(j, ks.length),
        cls: 'q-' + X.rar + (TR.on && !TR.free() ? ' hl' : '') + (ft < 0 ? '' : ' ft ft' + ft),
        img: `<img src="${pic['i_' + k]}" alt="">`,
        t: c,
        cost: c,
        label: `${X.name}, ${c} pénz`,
        pre: () => {
          ring(p[0], p[1], T.range);
          info(
            `<b>${X.names[0]}</b> ${TR.on ? X.role + '.' : proCon(X)}<br><i>${statLine(k, T)}</i>${ft < 0 ? '' : ` · <em class="fw${ft}">${['gyenge hely neki', 'jó hely neki', 'kiváló hely neki'][ft]}</em>`}`
          );
        },
        go: () => {
          const t = B.build(i, k);
          if (t && !s.tut && !TR.on && B.tw.length === 1) say(HQ, 'Ez az! Jöhet a következő.');
        }
      };
    })
  );
}
const n1 = v => (Math.round(v * 10) / 10 + '').replace('.', ','),
  n0 = v => Math.round(v) + '';
// miben nagyon jó és miben nagyon gyenge a torony
const proCon = X => `<em class="fw2">${ic('ok', 14)} ${X.pro}</em> <em class="fw0">✕ ${X.con}</em>`;
// egysoros statisztika a csatában
const statLine = (k, S0) =>
  ({
    tank: () => `${ic('heart', 15)} ${n0(S0.hp)} · ${S0.blk} ellenséget tart fel · sebzés ${n0(S0.dmg)} területre`,
    mine: () => `${n1(S0.rate)} mp-enként egy akna, legfeljebb ${S0.cap} · sebzés ${n0(S0.dmg)}`,
    radar: () => `célpont +${n0(S0.mark * 100)}% sebzés, −${n0(S0.slow * 100)}% sebesség`,
    bar: () => `3 katona · ${ic('heart', 15)} ${n0(S0.hp)} · sebzés ${n0(S0.dmg)}`,
    gun: () => `sebzés ${n0(S0.dmg)} · ${n1(1 / S0.rate)} lövés/mp`,
    dock: () => `sebzés ${n0(S0.dmg)} · ${S0.n || S0.drones} drón`,
    rocket: () => `sebzés ${n0(S0.dmg)} területre · ${n1(S0.rate)} mp-enként`,
    flame: () => `sebzés ${n0(S0.dmg)}/mp mindenkire · égés ${n0(S0.burn)}/mp`,
    cryo: () => `sebzés ${n0(S0.dmg)} területre · −${n0(S0.slow * 100)}% sebesség`,
    tesla: () => `sebzés ${n0(S0.dmg)} · ${S0.chain} célpont`,
    rail: () => `sebzés ${n0(S0.dmg)} vonalban · ${n1(S0.rate)} mp-enként`,
    sat: () => `sugár ${n0(S0.dmg)}/mp · ${n1(S0.beam)} mp-ig · ${n1(S0.rate)} mp-enként`
  })[k]();
function towMenu(t) {
  close();
  sel = t;
  const X = D.TOWERS[t.k],
    c = B.cost(t),
    S0 = t.S,
    bs = [],
    q = B.lo.towers[t.k];
  ring(t.x, t.z, S0.range);
  info(`<b>${X.names[t.l - 1]}</b> <i>${t.l}/4</i> ${statLine(t.k, S0)}`);
  if (c)
    bs.push({
      a: -Math.PI / 2,
      cls: 'gold',
      img: ic('up', 32),
      t: c,
      cost: c,
      label: 'Fejlesztés: ' + X.names[t.l],
      pre: () => {
        const A = D.towerStats(t.k, t.l - 1, q.lvl, q.mod),
          N = D.towerStats(t.k, t.l, q.lvl, q.mod);
        ring(t.x, t.z, S0.range, (S0.range * N.range) / A.range);
        info(
          `<b>${X.names[t.l]}</b> ${A.dmg ? `sebzés ${n0(A.dmg)} <em>→ ${n0(N.dmg)}</em>` : `bemérés ${n0(A.mark * 100)}% <em>→ ${n0(N.mark * 100)}%</em>`}${A.hp ? `, életerő ${n0(A.hp)} <em>→ ${n0(N.hp)}</em>` : ''}, hatótáv ${n1(A.range)} <em>→ ${n1(N.range)}</em>` +
            (t.l === 3 ? '<br><em>Két különleges képesség nyílik meg!</em>' : '')
        );
      },
      go: () => {
        if (B.upgrade(t)) towMenu(t);
      }
    });
  else
    X.skills.forEach((k, i) => {
      const K = D.SKILLS[k],
        own = t.sk[k];
      bs.push({
        a: -Math.PI / 2 + (i ? 0.85 : -0.85),
        cls: own ? 'own' : 'gold',
        img: `<b class="ab">${SKI[k]}</b>`,
        t: own ? 'Megvan' : K.cost,
        cost: own ? 0 : K.cost,
        label: K.name,
        pre: () => info(`<b>${K.name}</b> ${K.d}`),
        go: () => {
          if (!own && B.skillBuy(t, k)) {
            toast(`<b>${K.name}</b>${K.d}`);
            towMenu(t);
          }
        }
      });
    });
  if (t.k === 'bar' || t.k === 'tank')
    bs.push({
      a: Math.PI * 0.8,
      img: ic('flag', 28),
      t: '',
      label: 'Gyülekezőhely',
      now: 1,
      go: () => {
        snd('ui');
        $('#rad').innerHTML = '';
        rad = null;
        armed = 'rally';
        ring(t.x, t.z, S0.range, 0, '#4fe0f0');
        info('<b>Gyülekezőhely.</b> Koppints az útra: ide ' + (t.k === 'tank' ? 'álljon a tank.' : 'álljanak a katonák.'));
      }
    });
  const PR = ['Elöl', 'Erős', 'Gyenge'],
    pri = !['bar', 'radar', 'tank', 'mine'].includes(t.k);
  if (pri)
    bs.push({
      a: Math.PI * 0.8,
      img: ic('aim', 28),
      t: PR[t.pri || 0],
      label: 'Célzás',
      now: 1,
      go: () => {
        t.pri = ((t.pri || 0) + 1) % 3;
        snd('ui');
        [...$('#rad').querySelectorAll('small')].find(q => PR.includes(q.textContent)).textContent = PR[t.pri];
        info(`<b>Célzás: ${PR[t.pri]}.</b> ${['A bázishoz legközelebbi', 'A legtöbb életű', 'A legkevesebb életű'][t.pri]} ellenségre lő.`);
      }
    });
  if (TR.on && !TR.free()) {
    bs.length = 1; // kiképzésen csak a fejlesztés
    bs[0].cls += ' hl';
    return radial(t.x, t.z, bs);
  }
  const v = Math.round(t.spent * 0.65);
  bs.push({
    a: Math.PI * (t.k === 'bar' || t.k === 'tank' || pri ? 0.2 : 0.5),
    img: ic('money', 28),
    t: '+' + v,
    label: 'Eladás',
    pre: () => info(`<b>Eladás</b> ${v} pénzt kapsz vissza.`),
    go: () => B.sell(t)
  });
  radial(t.x, t.z, bs);
}
const sv = d =>
  `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#fff6d0" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SKI = {
  plate: sv('<path d="M12 2l8 3v7q0 7-8 10-8-3-8-10V5z" fill="#8d98a3"/><path d="M12 6v12M7 9h10"/>'),
  salvo: sv('<path d="M12 2l2 6 6-2-3 5 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-5 6 2z" fill="#f07a1e"/>'),
  vet: sv('<path d="M6 3h12v7l-6 4-6-4z" fill="#d23a2a"/><path d="M12 12l2 4h4l-3 2.500 1 3.500-4-2-4 2 1-3.500L6 16h4z" fill="#ffc928"/>'),
  jump: sv(
    '<path d="M4 18h16l-2 3H6z" fill="#8a9a4a"/><ellipse cx="12" cy="9" rx="6" ry="3" fill="#8a9a4a"/><path d="M12 17v-5M8 16l-2-3M16 16l2-3"/>'
  ),
  emine: sv('<ellipse cx="12" cy="17" rx="8" ry="4" fill="#5a7a8a"/><path d="M13 2l-4 7h4l-2 6 6-8h-4l2-5z" fill="#ffc928"/>'),
  cash: ic('money', 34),
  life: ic('heart', 34),
  sale: sv('<path d="M4 12l8-8h8v8l-8 8z" fill="#7f9b35"/><circle cx="16" cy="8" r="1.500"/><path d="M9 12l4 4"/>'),
  gren: sv('<circle cx="11" cy="14" r="6.500" fill="#7f9b35"/><path d="M12 7V4h4l3 4"/>'),
  med: sv('<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z" fill="#d23a2a"/>'),
  ap: sv('<path d="M8 21V10q0-5 4-7 4 2 4 7v11zM8 16h8" fill="#8d98a3"/>'),
  over: sv('<path d="M13 2L6 13h5l-1 9 8-12h-5z" fill="#f07a1e"/>'),
  fire: sv('<path d="M12 21c-5 0-7-3-7-7 0-4 4-5 4-10 4 1 5 5 5 7l2-2c2 2 3 4 3 6 0 4-3 6-7 6z" fill="#f07a1e"/>'),
  clus: sv(
    '<circle cx="12" cy="7" r="3.500" fill="#d23a2a"/><circle cx="6.500" cy="16" r="3.500" fill="#d23a2a"/><circle cx="17.500" cy="16" r="3.500" fill="#d23a2a"/>'
  ),
  emp: sv(
    '<circle cx="12" cy="12" r="2.500" fill="#4fe0f0"/><path d="M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16"/>'
  ),
  arty: sv('<circle cx="12" cy="12" r="8"/><path d="M12 2v7M12 15v7M2 12h7M15 12h7"/>'),
  cryo: sv('<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6l-3-2.500M12 6l3-2.500M12 18l-3 2.500M12 18l3 2.500" stroke="#bff0fa"/>'),
  napalm: sv('<path d="M3 20q0-5 3-7 0 3 2 4 0-7 5-11 0 5 3 7l1-3q4 3 4 10z" fill="#f07a1e"/>'),
  melt: sv('<path d="M5 4h14v7l-3 4v4l-3-3-2 5-2-5-3 2v-4l-1-3z" fill="#8d98a3"/>'),
  deep: sv('<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10" stroke="#8fdcf4"/><circle cx="12" cy="12" r="4" fill="#dff8ff"/>'),
  shatter: sv('<path d="M12 2l7 6-2 11-5 3-5-3L5 8z" fill="#8fdcf4"/><path d="M12 2l-1 8 4 3-3 9M11 10l-6-2"/>'),
  storm: sv('<path d="M7 2L3 10h4l-2 7 7-9H8l2-6zM17 8l-4 7h4l-2 7 7-9h-4l2-5z" fill="#ffc928"/>'),
  keep: sv('<circle cx="5" cy="12" r="3" fill="#8fdcf4"/><circle cx="19" cy="12" r="3" fill="#8fdcf4"/><path d="M8 12l3-3 2 6 3-3"/>'),
  dbl: sv('<path d="M3 8h13l5 0M3 16h13l5 0M17 5l4 3-4 3M17 13l4 3-4 3"/>'),
  tag: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="#ff5a3a"/>'),
  twin: sv('<path d="M8 2v16M16 2v16" stroke="#ffb05a" stroke-width="4"/><path d="M4 21h16"/>'),
  scorch: sv('<path d="M12 2v9" stroke="#ffb05a" stroke-width="4"/><path d="M3 21q1-6 5-7l1 3 3-5 3 5 1-3q4 1 5 7z" fill="#f07a1e"/>'),
  snipe: ic('aim', 34),
  slam: ic('slam', 34),
  turret: ic('turret', 34),
  more: sv('<path d="M12 5v14M5 12h14"/>'),
  bomb: sv('<path d="M12 21c-4-3-5-7-5-10q0-4 5-4t5 4c0 3-1 7-5 10zM8 3l4 4 4-4" fill="#5a6472"/>')
};
// ---- ujjmozdulatok: koppintás, húzás, csippentés ----
const PT = new Map();
let moved = 0,
  pinch = 0;
cv.addEventListener('pointerdown', e => {
  const p = loc(e);
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (x) {}
  PT.set(e.pointerId, { x: p[0], y: p[1], x0: p[0], y0: p[1] });
  if (PT.size === 1) {
    moved = 0;
    cam.vx = cam.vz = 0;
    cam.hold = 1;
  } else {
    moved = 99;
    pinch = dist2();
  }
});
const dist2 = () => {
  const [a, b] = [...PT.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
cv.addEventListener('pointermove', e => {
  const q = PT.get(e.pointerId);
  if (!q || !B) return;
  const p = loc(e),
    dx = p[0] - q.x,
    dy = p[1] - q.y;
  q.x = p[0];
  q.y = p[1];
  moved = Math.max(moved, Math.hypot(p[0] - q.x0, p[1] - q.y0));
  if (moved < 9) return;
  const n = PT.size;
  cam.tx -= dx / cam.tu / n;
  cam.tz -= dy / cam.tu / n;
  const now = performance.now(),
    dt = Math.max(0.008, (now - lastM) / 1000);
  lastM = now;
  if (n === 1) {
    cam.vx = cam.vx * 0.6 - (dx / cam.tu / dt) * 0.4;
    cam.vz = cam.vz * 0.6 - (dy / cam.tu / dt) * 0.4;
  } else if (n === 2) {
    const d = dist2();
    if (pinch > 0) {
      const [a, b] = [...PT.values()],
        mx = (a.x + b.x) / 2 - vw / 2,
        my = (a.y + b.y) / 2 - vh / 2,
        o = cam.tu;
      cam.tu = Math.max(uMin, Math.min(uMax, (o * d) / pinch));
      cam.tx += mx * (1 / o - 1 / cam.tu);
      cam.tz += my * (1 / o - 1 / cam.tu);
    }
    pinch = d;
  }
  clampCam(cam);
});
const up = e => {
  const had = PT.delete(e.pointerId);
  if (!PT.size) {
    cam.hold = 0;
    if (performance.now() - lastM > 70 || moved < 9) cam.vx = cam.vz = 0;
    cam.vx = Math.max(-26, Math.min(26, cam.vx));
    cam.vz = Math.max(-20, Math.min(20, cam.vz));
    if (had && moved < 9 && e.type === 'pointerup') tap(...ground(...loc(e)));
  }
};
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener(
  'wheel',
  e => {
    if (!B) return;
    const p = loc(e),
      o = cam.tu;
    cam.tu = Math.max(uMin, Math.min(uMax, o * Math.exp(-e.deltaY * 0.0015)));
    cam.tx += (p[0] - vw / 2) * (1 / o - 1 / cam.tu);
    cam.tz += (p[1] - vh / 2) * (1 / o - 1 / cam.tu);
    clampCam(cam);
  },
  { passive: true }
);
function tap(x, z) {
  if (!B || paused || B.over) return;
  const near = (a, b, y) => Math.hypot(a - x, b - (y || 0) - z);
  for (const c of B.crates)
    if (c.t > 0.9 && near(c.x, c.z, 0.35) < Math.max(0.7, 26 / cam.u)) {
      B.open(c);
      return;
    }
  for (const c of B.clouds)
    if (Math.hypot(c.x - x, c.z - 3.15 - z) < Math.max(1.1, 34 / cam.u)) {
      B.bolt(c);
      return;
    }
  for (const c of B.hail || [])
    if (c.t > 0 && Math.min(near(c.x, c.z, hailY(c)), near(c.x, c.z, 0.5)) < Math.max(1.05, 36 / cam.u)) {
      B.shoot(c);
      return;
    }
  for (const c of B.weeds || [])
    if (near(c.x, c.z, 0.45) < Math.max(0.8, 30 / cam.u)) {
      B.grab(c);
      return;
    }
  if (!$('#dodge').hidden && near(B.hero.x, B.hero.z, 0.5) < 1.6) {
    tryDodge();
    return;
  }
  if (armed === 'rally') {
    const t = sel;
    armed = null;
    B.rally(t, x, z);
    snd('ui');
    close();
    return;
  }
  if (armed) {
    const c = armed;
    armed = null;
    close();
    if (B.cmd(c, x, z)) {
      snd('ui');
      if (c === 'air') cam.sh = 0.05;
    } else snd('no');
    return;
  }
  if (heroSel) {
    B.moveHero(x, z);
    if (Math.random() < 0.6) say(B.hero, pickR(D.TALK[s.hero] || D.TALK.hero), 1.3);
    selHero(false);
    snd('ui');
    return;
  }
  for (const t of B.tw)
    if (t.ice > 0 && Math.min(near(t.x, t.z), near(t.x, t.z, 0.7)) < Math.max(1, 30 / cam.u)) {
      close();
      B.thaw(t);
      return;
    }
  if (!heroSel && !armed)
    for (let i = 0; i < B.gim.length; i++) {
      const q = B.gim[i],
        h = { block: 1.1, ctower: 0.9, cart: 0.4, cannon: 0.4, aval: 0.4, coffee: 0.5, sluice: 0.5, valve: 0.5, pump: 0.5 }[q.k] || 0.3;
      if (q.once && q.used) continue;
      if (near(q.x, q.z, h) < Math.max(q.k === 'block' || q.k === 'cart' || q.k === 'aval' ? 0.95 : 0.7, 26 / cam.u)) {
        close();
        if (q.cdT > 0) {
          snd('no');
          toast(`${GIM[q.k][0]}: még ${Math.ceil(q.cdT)} mp`);
          return;
        }
        if (!s.seen['g_' + q.k] && q.k !== 'pump' && q.k !== 'hay') {
          s.seen['g_' + q.k] = 1;
          sel = { gx: 1 };
          info(`<b>${GIM[q.k][0]}.</b> ${GIM[q.k][1]} <em>Koppints rá újra!</em>`);
          snd('ui');
          return;
        }
        if (!B.gimmick(i) && q.k === 'cannon') {
          snd('no');
          toast('<b>Zsákmányolt ágyú</b>Nincs kire lőni.');
        }
        return;
      }
    }
  if (!B.tnt.every((q, i) => !(q.on && near(q.x, q.z, 0.3) < Math.max(0.5, 22 / cam.u)) || !B.blast(i))) {
    close();
    return;
  }
  const min = Math.max(0.55, 24 / cam.u);
  let bi = -1,
    bd = Math.max(1, 30 / cam.u);
  lvl.pads.forEach((p, i) => {
    const d = Math.min(near(p[0], p[1]), near(p[0], p[1], 0.6));
    if (d < bd) {
      bd = d;
      bi = i;
    }
  });
  let u = null,
    ud = min;
  for (const o of [...B.en, ...B.df]) {
    if (o.dead > 0) continue;
    const d = near(o.x, o.z, o.E && o.E.kind === 'air' ? 1.4 : 0.4) / (o.E ? Math.max(1, o.r * 1.5) : 1);
    if (d < ud) {
      ud = d;
      u = o;
    }
  }
  if (TR.on && !TR.tap(bi, u)) return;
  if (u && u.kind === 'hero') {
    close();
    selHero(true);
    return;
  }
  if (u && (bi < 0 || ud < bd * 0.8)) {
    close();
    sel = u;
    snd('ui');
    unitInfo(u);
    return;
  }
  if (bi >= 0) {
    snd('ui');
    const t = B.tw.find(t => t.i === bi);
    if (t) towMenu(t);
    else padMenu(bi);
    return;
  }
  const w = flock.find(w => near(w.x, w.z, 0.2) < Math.max(0.4, 20 / cam.u));
  if (w) petSheep(w);
  close();
}
function selHero(v) {
  heroSel = v;
  armed = null;
  if (v) {
    close();
    info(`<b>${D.HEROES[s.hero].name}.</b> Koppints oda, ahová menjen.`);
  } else $('#info').hidden = true;
}
$('#hero').onclick = () => {
  if (B.hero.dead > 0) return snd('no');
  snd('ui');
  selHero(!heroSel);
}; // a kamera szándékosan nem mozdul
$('#snipe').onclick = () => {
  const A = D.HEROES[s.hero].ab;
  if (!B.ability()) {
    snd('no');
    toast(
      B.hero.dead > 0
        ? 'A hősöd még gyógyul.'
        : B.hero.skill > 0
          ? `${A.name}: még ${Math.ceil(B.hero.skill)} mp`
          : A.k === 'slam'
            ? 'Nincs ellenség a közelben.'
            : 'Nincs célpont.'
    );
  }
};
for (const c of CM)
  $('#c-' + c).onclick = () => {
    if (B.cd[c] > 0) return snd('no');
    if (!D.CMDS[c].target) {
      if (paused || !B.cmd(c, 0, 0)) return snd('no');
      close();
      armed = null;
      heroSel = false;
      toast(`<b>${D.CMDS[c].name}</b>${D.CMDS[c].d}`);
      return;
    }
    snd('ui');
    const on = armed !== c;
    close();
    heroSel = false;
    armed = on ? c : null;
    if (on) info(`<b>${D.CMDS[c].name}.</b> ${D.CMDS[c].d} Koppints az útra!`);
  };
$('#spd').onclick = () => {
  speed = speed === 1 ? 2 : 1;
  $('#spd').classList.toggle('on', speed === 2);
  snd('ui');
};
$('#pau').onclick = () => {
  if (!B || B.over) return;
  paused = true;
  modal(
    `<h2>Szünet</h2><div class="row"><button class="big" id="m1">Folytatás</button><button id="m2">${s.mute ? 'Hang be' : 'Hang ki'}</button><button id="m5">${s.nomusic ? 'Zene be' : 'Zene ki'}</button></div><div class="row"><button id="m4">Újrakezdés</button><button id="m3">Kilépés</button></div>`
  );
  $('#m1').onclick = () => {
    paused = false;
    unmodal();
  };
  $('#m2').onclick = e => {
    s.mute = s.mute ? 0 : 1;
    save();
    e.target.textContent = s.mute ? 'Hang be' : 'Hang ki';
  };
  $('#m3').onclick = () => {
    unmodal();
    battleDrop();
    menu(lvl.id);
  };
  $('#m4').onclick = () => battle(lvl, B.L.endless);
  $('#m5').onclick = e => {
    s.nomusic = s.nomusic ? 0 : 1;
    save();
    music('fight');
    e.target.textContent = s.nomusic ? 'Zene be' : 'Zene ki';
  };
};
// ---- időjárás-ablak ---- a jelvényre koppintva: melyik mit befolyásol; addig áll a csata
function wxRows(W) {
  const pc = v => Math.round(Math.abs(1 - v) * 100),
    row = (k, n) => {
      const [t, d] = D.WXINFO[k];
      return `<li><b>${t.replace('{n}', n)}</b>${d.replace('{n}', n)}</li>`;
    },
    up = [],
    dn = [];
  if (W.clouds) up.push(row('clouds', W.charge));
  if (W.weeds) up.push(row('weeds'));
  if (W.first) up.push(row('first', W.first));
  if (W.cryo) up.push(row('cryo', pc(W.cryo)));
  if (W.fire > 1) up.push(row('fireUp', pc(W.fire)));
  if (W.chain) up.push(row('chain'));
  if (W.inf) up.push(row('inf', pc(W.inf)));
  if (W.spd < 1) up.push(row(W.air ? 'ground' : 'spd', pc(W.spd)));
  if (W.radar) up.push(row('radar'));
  if (W.first) dn.push(row('hide'));
  if (W.ice) dn.push(row('ice', W.ice));
  if (W.range < 1) dn.push(row('range', pc(W.range)));
  if (W.fire < 1) dn.push(row('fireDn', pc(W.fire)));
  if (W.miss) dn.push(row('miss'));
  if (W.air) dn.push(row('air', pc(W.air)));
  return [up, dn];
}
function wxInfo(k) {
  const now = B.wx && B.wx.k,
    W = D.WEATHER[k],
    [up, dn] = wxRows(W),
    here = (B.L.weather || []).some(w => w[0] === k),
    sub = k === now ? `Most ez tart, még kb. ${Math.max(1, Math.ceil(B.wx.t / D.PACE.speed / speed))} másodpercig` : here ? 'Ezen a pályán előfordulhat' : 'Ezen a pályán nem fordul elő';
  modal(
    `<div class="wh"><div><h2>${W.name}</h2><p>${sub}</p></div><div class="wt">${Object.keys(D.WEATHER)
      .map(q => `<button data-w="${q}" class="${q === k ? 'on' : ''}${q === now ? ' now' : ''}" aria-label="${D.WEATHER[q].name}">${ic('wx_' + q, 28)}</button>`)
      .join('')}</div></div><div class="wc"><ul class="up"><h3>Segít neked</h3>${up.join('')}</ul><ul class="dn"><h3>Nehezíti a dolgod</h3>${dn.join('') || '<li>Semmi, ez most neked kedvez.</li>'}</ul></div><div class="row"><button class="big" id="m1">Vissza a csatába</button></div>`,
    'wxb'
  );
  document.querySelectorAll('.wt button').forEach(
    b =>
      (b.onclick = () => {
        snd('ui');
        wxInfo(b.dataset.w);
      })
  );
  $('#m1').onclick = () => {
    paused = false;
    unmodal();
  };
}
$('#wx').onclick = () => {
  if (!B || B.over || paused || !B.wx) return;
  snd('ui');
  close();
  paused = true;
  wxInfo(B.wx.k);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && B && !paused) $('#pau').onclick();
});
// ---- párbaj, párbeszéd, erősítőkártyák ----
function tryDodge() {
  if (B && !paused && !B.dodge()) snd('no');
  $('#dodge').hidden = true;
}
$('#dodge').onpointerdown = e => {
  e.preventDefault();
  tryDodge();
};
addEventListener('keydown', e => {
  if (e.code === 'Space' && B && !$('#dodge').hidden) {
    e.preventDefault();
    tryDodge();
  }
});
function versus(q) {
  const v = $('#vs');
  v.innerHTML = `<div class="l"><img src="${pic.hero}" alt=""><b>${D.HEROES[s.hero].short}</b></div><h2>Párbaj!</h2><div class="r"><b>${q && q.k === 'buldo2' ? 'Buldó' : 'Vipera'}</b><img src="${pic[q && q.k === 'buldo2' ? 'buldo' : 'viper']}" alt=""></div>`;
  v.classList.remove('on');
  void v.offsetWidth;
  v.classList.add('on');
}
const WHO = {
  get hero() {
    return D.HEROES[s.hero].name;
  },
  viper: 'Vipera őrnagy',
  cmdr: 'Dobos tábornok',
  boss: 'Buldó ezredes',
  kv: 'Buldó ezredes'
};
function talk(key, done) {
  // párbeszéd: pályánként csak egyszer, koppintásra lép tovább
  const L = D.DIALOG[key];
  if (!L || s.seen[key]) {
    if (done) done();
    return false;
  }
  s.seen[key] = 1;
  save();
  paused = true;
  close();
  let i = -1,
    tm = 0;
  const el = $('#dlg'),
    bad = w => w === 'viper' || w === 'boss' || w === 'kv';
  const next = () => {
    if (tm) {
      clearInterval(tm);
      tm = 0;
      el.querySelector('p').textContent = L[i][1];
      return;
    }
    if (++i >= L.length) return end();
    const [w, t] = L[i];
    snd('ui');
    el.innerHTML = `<div class="dl ${bad(w) ? 'r' : ''}"><img src="${pic[w === 'boss' ? 'buldo' : w]}" alt=""><div><b>${WHO[w]}</b><p></p><em>${i + 1}/${L.length} · koppints</em></div></div><button id="skip">Átugrás</button>`;
    el.querySelector('#skip').onclick = e => {
      e.stopPropagation();
      clearInterval(tm);
      end();
    };
    let n = 0;
    const p = el.querySelector('p');
    tm = setInterval(() => {
      n += 2;
      p.textContent = t.slice(0, n);
      if (n >= t.length) {
        clearInterval(tm);
        tm = 0;
      }
    }, 28);
  };
  const end = () => {
    el.hidden = true;
    el.onclick = null;
    tm = 0;
    paused = false;
    if (done) done();
  };
  el.hidden = false;
  el.onclick = next;
  next();
  return true;
}
let pkT = 0;
function perkAsk(o) {
  if (!o.length) return true;
  B.pkO = o; // újratöltés után is megkapja a választást
  pkT = performance.now() + 200;
  paused = true;
  close();
  modal(
    `<h2>Válassz erősítést!</h2><p>Koppints egyre, aztán még egyszer, ha azt kéred.</p><div class="perks">${o
      .map(k => {
        const P = D.PERKS[k];
        return `<button data-k="${k}"><span>${SKI[P.ic]}</span><b>${P.name}</b><small>${P.d}</small></button>`;
      })
      .join('')}</div>`,
    'wide'
  );
  snd('horn');
  $('#modal')
    .querySelectorAll('[data-k]')
    .forEach(
      b =>
        (b.onclick = () => {
          const now = performance.now();
          if (now - pkT < 260) return;
          pkT = now;
          if (!b.classList.contains('sel')) {
            snd('ui');
            $('#modal')
              .querySelectorAll('[data-k]')
              .forEach(o => o.classList.toggle('sel', o === b));
            return;
          }
          unmodal();
          paused = false;
          B.pkO = null;
          B.perk(b.dataset.k);
          toast(`<b>${D.PERKS[b.dataset.k].name}</b>${D.PERKS[b.dataset.k].d}`);
        })
    );
  return true;
}
// ---- első lépések ----
function tips() {
  later(6, () => {
    if (!B.over) toast('<b>Tipp</b>Húzd az ujjad a térkép mozgatásához, csippents a nagyításhoz.');
  });
  later(16, () => {
    if (!B.over) toast('<b>Tipp</b>Koppints a hősöd arcképére, majd az útra, és odamegy.');
  });
  later(30, () => {
    if (!B.over) toast('<b>Tipp</b>A piros hordó koppintásra felrobban. Várd meg, míg közel érnek!');
  });
  later(50, () => {
    if (!B.over) toast('<b>Tipp</b>Ami fölött sárga jel lebeg, azt is megkoppinthatod!');
  });
}
// jelölőkör és nyíl: q egy gomb, vagy [x, z] a pályán; ott a harmadik szám az emelés egységben, mert a rajzok a talppontjuk fölé nyúlnak
function pointAt(q) {
  const f = $('#finger');
  if (!q) {
    f.style.display = 'none';
    return;
  }
  let x, y, w, h, br;
  if (Array.isArray(q)) {
    x = sx(q[0]);
    y = sy(q[1], q[2]);
    w = h = Math.max(74, cam.u * 2.3);
    br = w;
  } else {
    // a gomb tényleges helye a képernyőn, visszaforgatva a játék fekvő képére
    const r = q.getBoundingClientRect(),
      a = app.getBoundingClientRect(),
      X = r.left + r.width / 2,
      Y = r.top + r.height / 2;
    x = (rotd ? Y - a.top : X - a.left) / uiK;
    y = (rotd ? a.right - X : Y - a.top) / uiK;
    w = q.offsetWidth + 16;
    h = q.offsetHeight + 16;
    br = q.closest('#waves, #rad') ? w : 24;
  }
  f.style.display = 'block';
  f.style.transform = `translate(${x}px,${y}px)`;
  f.style.setProperty('--w', w + 'px');
  f.style.setProperty('--h', h + 'px');
  f.style.setProperty('--br', br + 'px');
  f.classList.toggle('low', y - h / 2 < (x < 300 ? 128 : 74)); // fent a nyíl alulról mutat felfelé, bal felül a számlálók miatt hamarabb
  return x;
}
function tutorial() {
  if (TR.on) return TR.tick();
  const f = $('#finger'),
    TPAD = lvl.tpad;
  if (s.tut && s.trn === 1 && !s.seen.tips && B.wave > 0) {
    s.seen.tips = 1; // a kiképzés után az első éles csatában jönnek a maradék tippek
    tips();
  }
  if (s.tut || paused) {
    f.style.display = 'none';
    return;
  }
  let p = null,
    t = '';
  const n = B.tw.length;
  if (n === 0 && !sel) {
    p = [...lvl.pads[TPAD[0]], 0.25];
    t = 'Koppints ide, és építs tornyot';
  } else if (n === 1 && !sel && B.cash >= 70 && !wq && !B.wave) {
    p = [...lvl.pads[TPAD[1]], 0.25];
    t = 'Jöhet még egy torony';
  } else if (n >= 1 && B.wave === 0 && !sel) {
    p = $('#w0');
    t = wq ? '' : 'Koppints a koponyára';
  }
  if (!p) {
    f.style.display = 'none';
    if (B.wave > 0) {
      s.tut = 1;
      save();
      tips();
    }
    return;
  }
  const x = pointAt(p);
  set(f.querySelector('span'), $('#toast').classList.contains('on') ? '' : t);
  f.classList.toggle('flip', x > vw * 0.6);
}
// ---- csata indítása és vége ----
function battle(L, endless) {
  unmodal();
  battleDrop();
  hidePanel();
  clearFx();
  flood = chick = null;
  $('#wx').hidden = true;
  world(L);
  scene = 'battle';
  timers = [];
  TR.on = !!L.train;
  TR.i = -1;
  TR.freeze = 0;
  B = new S.Battle(endless ? D.endlessLevel(L) : L, D.loadout(L.train ? TR.kit() : s));
  paused = false;
  for (const c of CM) $('#c-' + c).hidden = !(c in B.cd);
  $('#hero').hidden = $('#snipe').hidden = false; // a kiképzés elrejti őket, és félbehagyva rejtve maradnának
  speed = 1;
  slow = 0;
  $('#spd').classList.remove('on');
  armed = null;
  heroSel = false;
  close();
  $('#finger').style.display = 'none';
  $('#dodge').hidden = true;
  $('#snipe').querySelector('.ic').outerHTML = ic({ snipe: 'aim' }[D.HEROES[s.hero].ab.k] || D.HEROES[s.hero].ab.k, 34);
  document.body.className = 'fight';
  $('#waves').innerHTML = L.paths
    .map((_, i) => `<button id="w${i}" hidden aria-label="Következő hullám"><span>${ic('skull', 34)}</span><u></u></button>`)
    .join('');
  L.paths.forEach((_, i) => ($('#w' + i).onclick = waveTap));
  look(0, 0, uMin, 1);
  warmStart();
  hud();
  music('fight');
  const go = () => {
    later(0.5, () => look(L.pads[L.tpad[0]][0] - 2, L.pads[L.tpad[0]][1] + 1.2, uDef), 1);
    later(1.2, () => say(HQ, pickR(D.TALK.start), 3), 1);
  };
  TR.begin(L);
  if (!TR.on) later(0.3, () => talk(endless ? '' : L.id > 1 ? 'start' + L.id : 'start', go), 1);
}
// zsákmány: nyersanyagok kis címkéken, kártyák és tárgyak nagy lapokon, sorban felfordulva
const resRow = r =>
  r
    .filter(o => 'money steel xp'.includes(o.k))
    .map(o => `<span class="pill">${o.k === 'xp' ? ic('hero', 22) : ic(o.k, 22)}+${o.n}${o.k === 'xp' ? ' tapasztalat' : ''}</span>`)
    .join('');
const RORD = { c: 0, r: 1, e: 2, l: 3 };
const merge = r => {
  const N = r.filter(o => o.k === 'unlock'),
    out = r.filter(o => !(o.k === 'card' && N.some(q => q.t === o.t)));
  return out.map(o => (o.k === 'unlock' ? { ...o, n: 1 + r.filter(q => q.k === 'card' && q.t === o.t).reduce((a, q) => a + q.n, 0) } : o));
}; // új torony és a kártyái egy lapon
const cardRow = r =>
  merge(r)
    .filter(o => o.rar)
    .sort((a, b) => RORD[a.rar] - RORD[b.rar])
    .map((o, i) => {
      const st = `style="--d:${0.25 + i * 0.28}s"`;
      if (o.k === 'card' || o.k === 'unlock') {
        const t = s.towers[o.t],
          c = tCost(t.l),
          ok = t.c >= c.cards && t.l < D.MAXT;
        return `<div class="rc q-${o.rar} ${o.k === 'unlock' ? 'new' : ''}" ${st}><img src="${tp(o.t, 1)}" alt=""><b>${o.k === 'unlock' ? 'Új! +' + o.n : '+' + o.n}</b><small>${D.TOWERS[o.t].name}</small>${o.k === 'card' ? `<u class="${ok ? 'ok' : ''}"><i style="width:${Math.min(100, (t.c / c.cards) * 100)}%"></i></u>` : ''}</div>`;
      }
      if (o.k === 'paint')
        return `<div class="rc q-e new" ${st}><img src="${tp('gun', 4, D.PAINTS[o.p].col)}" alt=""><b>Új festés!</b><small>${D.PAINTS[o.p].name}</small></div>`;
      if (o.k === 'hero')
        return `<div class="rc q-l new" ${st}><img src="${pic['h_' + o.h]}" alt=""><b>Új hős!</b><small>${D.HEROES[o.h].short}</small></div>`;
      if (o.k === 'icard') {
        const c = D.itemCost(s.items[o.id] || 1, o.id).cards,
          n = s.itc[o.id] || 0;
        return `<div class="rc q-${o.rar}" ${st}><img src="${ip(o.id)}" alt=""><b>+${o.n}</b><small>${D.ITEMS[o.id].name}</small><u class="${n >= c ? 'ok' : ''}"><i style="width:${Math.min(100, (n / c) * 100)}%"></i></u></div>`;
      }
      return `<div class="rc q-${o.rar} ${o.k === 'item' ? 'new' : ''}" ${st}><img src="${ip(o.id)}" alt=""><b>${o.k === 'item' ? 'Új!' : ic('steel', 18) + '+' + o.n}</b><small>${D.ITEMS[o.id].name}</small></div>`;
    })
    .join('');
const lootRow = r => {
  const h = cardRow(r),
    n = h.split('class="rc ').length - 1;
  return `<div class="pills">${resRow(r)}</div><div class="rcs" style="--n:${n}" data-scroll>${h}</div>`;
};
const stars = (n, mode) =>
  '<div class="stars" aria-label="' +
  n +
  ' csillag, ' +
  D.MODES[mode].name +
  '">' +
  [1, 2, 3]
    .map(i => `<span class="${i <= n ? 'y y-' + mode : ''}" style="animation-delay:${i * 0.18}s">${ic('star', i === 2 ? 58 : 46)}</span>`)
    .join('') +
  '</div>';
// ünneplés az eredményablak körül: konfetti és forgó fénysugarak (n: ennyi csillag csendül fel sorban)
function party(n) {
  const C = ['#ffc83a', '#ff6a4a', '#7fd64a', '#5cc8f0', '#c48cff', '#fff3c8'],
    q = document.createElement('div');
  q.className = 'party';
  q.innerHTML =
    '<b></b>' +
    Array.from({ length: 34 }, (_, i) => {
      const r = Math.random;
      return `<i style="left:${(i / 34) * 100 + r() * 3}%;background:${C[i % 6]};--x:${(r() * 16 - 8).toFixed(1)}cqw;--r:${(r() * 1400 - 700) | 0}deg;animation-duration:${(2.2 + r() * 1.8).toFixed(2)}s;animation-delay:${(r() * 0.9).toFixed(2)}s"></i>`;
    }).join('');
  $('#modal').prepend(q);
  for (let i = 1; i <= n; i++) setTimeout(() => !$('#modal').hidden && snd('coin'), i * 180 + 120);
}
function finish() {
  if (TR.on) return TR.end();
  if (!$('#dlg').hidden) {
    later(0.3, finish, 1);
    return;
  }
  battleDrop(); // előbb a záró párbeszéd
  $('#finger').style.display = 'none';
  $('#dodge').hidden = true;
  close();
  heroSel = false;
  const L = lvl,
    E = B.L.endless,
    w = B.wave;
  music('');
  newMed = [];
  const med = () => {
    const t = newMed.length ? `<p class="y">${ic('medal', 20)} Új kitüntetés: ${newMed.join(', ')}</p>` : '';
    newMed = null;
    return t;
  };
  if (E) {
    const old = s.best[L.id] || 0,
      r = D.endlessLoot(s, L, w);
    s.best[L.id] = Math.max(old, w);
    count('endless', w, 1);
    noteNew(r);
    save();
    snd('win');
    modal(
      `<h2>${w > old ? 'Új rekord!' : 'Kitartottál!'}</h2><p class="huge">${w}. hullám</p><p>Legjobb eredményed: ${s.best[L.id]}. hullám</p>${med()}${lootRow(r)}<div class="row"><button class="big" id="m1">Tovább</button><button id="m2">Újra</button></div>`,
      'wide'
    );
    if (w > old) party(0);
  } else if (B.over > 0) {
    const L3 = s.stars[L.id] || 0,
      f = !s.stars[L.id],
      f3 = B.stars === 3 && ((s.ms[L.id] || {})[s.mode] || 0) < 3, // ezen a fokozaton most először lett meg a 3 csillag
      sp0 = D.starSum(s),
      r = D.grant(s, L, B.stars, f, s.mode);
    s.stars[L.id] = Math.max(s.stars[L.id] || 0, B.stars);
    {
      const m = (s.ms[L.id] = s.ms[L.id] || {});
      m[s.mode] = Math.max(m[s.mode] || 0, B.stars);
    }
    count('towers', Object.keys(s.towers).length, 1);
    count('wins', 1);
    if (s.build) s.build.end -= D.BWIN * 6e4;
    if (B.stars === 3) count('three', 1);
    if (s.mode === 'hard') count('hard', 1);
    noteNew(r);
    save();
    snd('win');
    const fin = f && L.id === 5,
      sp = D.starSum(s) - sp0; // ennyivel nőtt a Csillagút
    modal(
      `<h2>${fin ? 'Vége a hadjáratnak!' : 'Győzelem!'}</h2>${fin ? '<p>Buldó azóta a bázison főzi a kávét. Irány a Nehéz fokozat vagy a Végtelen mód!</p>' : ''}<div class="wt">${stars(B.stars, s.mode)}<div class="pills">${resRow(r)}${s.build ? `<span class="pill">${ic('hammer', 22)}−${D.BWIN} perc</span>` : ''}${sp ? `<span class="pill y">${ic('star', 20)}+${sp} a Csillagúton</span>` : ''}</div></div><div class="rcs" data-scroll>${cardRow(r)}</div>${med()}${B.stars === 3 ? (f3 ? `<p>${{ easy: 'Bronz', norm: 'Ezüst', hard: 'Arany' }[s.mode]} csillagok: ráadás kártyák a pakli két leggyengébb tornyának!${L3 < 3 ? ' Megnyílt a Végtelen mód és az Automata!' : ''}</p>` : '') : '<p>A 3 csillaghoz legfeljebb 2 életet veszíthetsz.</p>'}<div class="row"><button class="big" id="m1">Tovább</button><button id="m2">Újra</button></div>`,
      'wide'
    );
    party(B.stars);
  } else {
    med();
    snd('lose');
    const r = D.consolation(s, L, w);
    save();
    modal(
      `<h2>Áttörtek</h2><p>${w}. hullámig jutottál a ${B.L.waves.length} közül. ${r.length ? 'Fejleszd a tornyokat a zsákmányból, és vágj neki újra!' : 'Próbáld meg Könnyű fokozaton, vagy cseréld ki a pakli egyik tornyát!'}</p>${r.length ? `${lootRow(r)}` : ''}<div class="row"><button class="big" id="m2">Újra</button><button id="m1">Vissza</button></div>`,
      'wide'
    );
  }
  $('#m1').onclick = () => {
    unmodal();
    menu(L.id);
  };
  $('#m2').onclick = () => battle(L, E);
}
function modal(h, c) {
  $('#toast').classList.remove('on');
  $('#modal').innerHTML = `<div class="box ${c || ''}">${h}</div>`;
  $('#modal').hidden = false;
}
function unmodal() {
  $('#modal').hidden = true;
  $('#modal').innerHTML = '';
}
for (const [q, k, z] of [
  ['#lvi', 'heart', 24],
  ['#csi', 'money', 24],
  ['#wvi', 'skull', 24],
  ['#pau', 'pause', 24],
  ['#spd', 'fast', 26]
])
  $(q).innerHTML = ic(k, z);
for (const c of CM) $('#c-' + c).insertAdjacentHTML('afterbegin', ic(c, 32));
$('#snipe').insertAdjacentHTML('afterbegin', ic('aim', 34));
document.querySelectorAll('[data-ic]').forEach(e => {
  e.innerHTML = ic(e.dataset.ic, 28);
  e.style.display = 'flex';
});
