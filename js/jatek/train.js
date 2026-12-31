// ===== KIKÉPZÉS: lépésenként vezetett gyakorlópálya ===== (a pálya és a szövegek: data.js, TRAIN)
// Egy lépés mezői:
//   t: a szöveg kulcsa · read: olvasnivaló, a „Tovább” gomb viszi tovább · go(): belépéskor fut · ok(): igaz, ha a lépés kész
//   at(): mire mutasson a karika és a nyíl ([x, z, emelés] a pályán vagy egy gomb) · pad, k: ide ez a torony épülhet · up: csak a rakétavető fejleszthető
//   skull: a hullám kézzel indítható · hero: a hős irányítható · ice: áll az idő, amíg a játékos meg nem csinálja · free: szabad kéz
const TR = {
  on: false,
  i: -1,
  freeze: 0,
  t0: 0,
  fast: 0, // a gyorsítógombot már kipróbálta
  st: () => TR.steps[TR.i] || {},
  free: () => !!TR.st().free,
  skull: () => !!TR.st().skull,
  may: (i, k) => TR.free() || (TR.st().pad === i && TR.st().k === k),
  // induló felszerelés: mindig az alaptornyok 1. szinten, hogy a lecke mindenkinél ugyanúgy menjen
  kit() {
    const f = D.freshSave();
    f.hero = s.hero;
    f.heroes = { [s.hero]: { xp: 0, sk: {}, eq: {}, scarf: 0 } };
    f.mode = 'easy';
    return f;
  },
  // a pályára koppintás szűrése: bi: toronyhely, u: egység; hamis, ha most nem lehet
  tap(bi, u) {
    const S0 = TR.st();
    if (u && u.kind === 'hero') return !!(S0.hero || S0.free);
    if (S0.free || bi < 0) return true;
    const t = B.tw.find(t => t.i === bi);
    if (t ? S0.up && t.k === 'rocket' : S0.pad === bi) return true;
    close();
    if (S0.read) return false;
    snd('no');
    if (S0.pad !== undefined || S0.up) toast(D.TRAIN.txt.wrong);
    return false;
  },
  begin(L) {
    $('#coach').hidden = true;
    if (!TR.on) return;
    document.body.classList.add('train');
    TR.fast = 0;
    for (const q of ['#hero', '#snipe', '#c-squad', '#c-air']) $(q).hidden = true;
    look(0, 0, uMin, 1);
    later(0.5, () => TR.next(), 1);
  },
  // újratöltés után: ugyanaz a lépés, de a belépéskor futó rész (hullám indítása, pénz) nélkül
  back(i) {
    document.body.classList.add('train');
    TR.i = i - 1;
    TR.next(1);
  },
  next(quiet) {
    TR.i++;
    const S0 = TR.steps[TR.i];
    close();
    armed = null;
    heroSel = false;
    TR.freeze = S0 && (S0.read || S0.ice) ? 1 : 0;
    TR.t0 = time;
    TR.show = '';
    if (!S0) return ($('#coach').hidden = true);
    if (S0.go && !quiet) S0.go();
    if (!S0.t) return ($('#coach').hidden = true);
    const A = D.HEROES[s.hero].ab,
      n = TR.steps.filter(q => q.t).length,
      k = TR.steps.slice(0, TR.i + 1).filter(q => q.t).length;
    $('#coach').innerHTML =
      `<img src="${pic.cmdr}" alt=""><div><p>${D.TRAIN.txt[S0.t].replace('{A}', A.name).replace('{D}', A.d)}</p><u><s style="width:${(k / n) * 100}%"></s></u></div>` +
      (S0.read ? '<button class="big">Tovább</button>' : '');
    $('#coach').hidden = false;
    $('#coach').classList.remove('in');
    void $('#coach').offsetWidth;
    $('#coach').classList.add('in');
    if (S0.read)
      $('#coach button').onclick = () => {
        if (paused) return;
        snd('ui');
        TR.next();
      };
    if (TR.i) snd('ui');
  },
  // minden képkockában: kész van-e a lépés, és hova mutasson a karika
  tick() {
    const f = $('#finger'),
      S0 = TR.st();
    if (TR.i < 0 || paused || B.over) {
      f.style.display = 'none';
      return;
    }
    if (S0.ok && S0.ok()) {
      TR.next();
      return TR.tick();
    }
    // nyitott építőgyűrűnél arra a gombra mutat, amelyiket most meg kell nyomni
    pointAt(sel ? $('#rad button.hl') : S0.at ? S0.at() : null);
    set(f.querySelector('span'), '');
  },
  end() {
    battleDrop();
    close();
    $('#finger').style.display = 'none';
    $('#coach').hidden = true;
    const first = !s.seen.trnok;
    s.seen.trnok = 1;
    s.trn = 1;
    s.tut = 1;
    if (first) s.money += D.TRAIN.prize;
    save();
    music('');
    snd('win');
    modal(
      `<h2>Kész a kiképzés!</h2><ul class="tlst"><li>${pic.i_bar ? `<img src="${pic.i_bar}" alt="">` : ''}<span><b>Laktanya</b> a csomópontba: megállítja a gyalogosokat.</span></li><li><img src="${pic.i_rocket}" alt=""><span><b>Rakétavető</b> mellé: tömeg és páncél ellen.</span></li><li><img src="${pic.i_gun}" alt=""><span><b>Gépágyú</b>: futárok és repülő egységek ellen.</span></li></ul>${first ? `<div class="pills"><span class="pill">${ic('money', 22)}+${D.TRAIN.prize}</span></div>` : ''}<div class="row"><button class="big" id="m1">${s.stars[1] ? 'Tovább' : 'Irány az első pálya!'}</button><button id="m2">Újra</button></div>`,
      'wide'
    );
    party(3);
    $('#m1').onclick = () => {
      unmodal();
      menu();
      if (!s.stars[1]) levelPanel(D.LEVELS[0]);
    };
    $('#m2').onclick = () => battle(D.TRAIN);
  },
  // első indításkor a térkép felajánlja
  ask() {
    if (s.trn || s.tut || Object.keys(s.stars).length || !$('#modal').hidden) return;
    s.trn = 2;
    save();
    modal(
      `<h2>Új vagy itt?</h2><p>Dobos tábornok néhány perc alatt megmutatja az alapokat: a tornyokat, a hőst és a parancsokat. A kiképzést később is megtalálod a térképen.</p><div class="row"><button class="big" id="m1">Jöhet a kiképzés!</button><button id="m2">Kihagyom</button></div>`
    );
    $('#m1').onclick = () => battle(D.TRAIN);
    $('#m2').onclick = () => {
      unmodal();
      snd('ui');
    };
  }
};
{
  const N = D.TRAIN.node,
    cleared = n => () => B.wave >= n && !B.queue.length && !B.en.length,
    live = m => B.en.filter(e => e.hp > 0 && !e.gone && e.s > (m || 0)),
    pads = D.TRAIN.pads,
    show = q => {
      $(q).hidden = false;
    },
    purse = n => {
      if (B.cash < n) {
        B.cash = n;
        snd('coin');
      }
    },
    price = (k, l) => D.TOWERS[k].cost[l],
    build = (t, pad, k) => ({
      t,
      pad,
      k,
      go: () => purse(price(k, 0)),
      at: () => [...pads[pad], 0.25],
      ok: () => B.tw.some(q => q.k === k)
    }),
    // az első látható koponya
    skull = () => lvl.paths.map((_, i) => $('#w' + i)).find(q => !q.hidden),
    // csak a lépés elején mutat rá, utána eltűnik
    first = (q, n) => () => (time - TR.t0 < n ? $(q) : null),
    wave = (t, n) => ({
      t,
      skull: 1,
      at: skull,
      ok: () => B.wave >= n
    }),
    // a legsűrűbb csoport közepe
    crowd = () => {
      let b = null,
        bn = 0;
      for (const e of live(2)) {
        const n = live(2).filter(o => Math.hypot(o.x - e.x, o.z - e.z) < 1.8).length;
        if (n > bn) {
          bn = n;
          b = e;
        }
      }
      return [b, bn];
    },
    // pont az úton, valamivel a legelöl járó ellenség előtt
    ahead = () => {
      const e = live().sort((a, b) => b.s - a.s)[0];
      if (!e) return N;
      const o = S.at(B.paths[e.p], e.s + 1.6, {});
      return [o.x, o.z];
    },
    slam = () => D.HEROES[s.hero].ab.k === 'slam',
    // ide álljon a hős: a katonák mögé; a földrengéshez közelebb kell lennie
    spot = () => [slam() ? 1 : 2.6, 0],
    rocket = () => B.tw.find(t => t.k === 'rocket');
  let cd0 = 0;
  TR.steps = [
    { t: 'hello', read: 1, at: () => $('#lvb') },
    { t: 'node', read: 1, at: () => N },
    build('bar', 0, 'bar'),
    build('rocket', 1, 'rocket'),
    wave('wave1', 1),
    {
      t: 'see1',
      at: () => {
        if (speed > 1) TR.fast = 1;
        return TR.fast ? null : $('#spd');
      },
      ok: cleared(1)
    },
    build('gun', 2, 'gun'),
    wave('wave2', 2),
    { t: 'see2', ok: cleared(2) },
    wave('wave3', 3),
    { t: 'see3', ok: cleared(3) },
    {
      t: 'up',
      up: 1,
      go: () => purse(price('rocket', 1)),
      at: () => [...pads[1], 0.4],
      ok: () => rocket().l > 1
    },
    {
      t: 'hero',
      hero: 1,
      go: () => show('#hero'),
      at: () => (heroSel ? spot() : $('#hero')),
      ok: () => B.hero.go === 0 && Math.hypot(B.hero.x - spot()[0], B.hero.z) < (slam() ? 1.3 : 2.6)
    },
    {
      t: 'jeep',
      hero: 1,
      go: () => B.startWave(),
      // a földrengéshez a hős mellett kell ellenség, a többi képességhez elég, ha a terepjáró már jól látszik
      ok: () =>
        cleared(4)() ||
        (slam()
          ? live(3).some(e => Math.hypot(e.x - B.hero.x, (e.z - B.hero.z) * 1.3) < 2.2)
          : live(6.5).some(e => e.k === 'jeep'))
    },
    {
      t: 'skill',
      ice: 1,
      go: () => {
        show('#snipe');
        if (B.hero.dead > 0) {
          B.hero.dead = 0;
          B.hero.hp = B.hero.max;
        }
        B.hero.skill = 0;
      },
      at: () => $('#snipe'),
      ok: () => B.hero.skill > 0 || !live(1).length
    },
    { t: 'see4', hero: 1, at: first('#snipe', 5), ok: cleared(4) },
    {
      t: 'many',
      hero: 1,
      go: () => B.startWave(),
      ok: () => cleared(5)() || live(5.5).length > 2
    },
    {
      t: 'squad',
      ice: 1,
      go: () => show('#c-squad'),
      at: () => (armed === 'squad' ? ahead() : $('#c-squad')),
      ok: () => B.cd.squad > 0
    },
    {
      t: 'hold',
      hero: 1,
      go: () => {
        cd0 = B.t;
      },
      ok: () => cleared(5)() || (B.t - cd0 > 2.5 && (crowd()[1] > 4 || B.t - cd0 > 7))
    },
    {
      t: 'air',
      ice: 1,
      go: () => show('#c-air'),
      at: () => {
        const e = crowd()[0];
        return armed === 'air' ? (e ? [e.x, e.z] : N) : $('#c-air');
      },
      ok: () => B.cd.air > 0
    },
    { t: 'see5', hero: 1, at: first('#c-air', 5), ok: cleared(5) },
    { t: 'sum', read: 1, at: () => N },
    {
      t: 'last',
      skull: 1,
      hero: 1,
      free: 1,
      go: () => purse(D.TRAIN.final),
      ok: () => B.wave >= 6
    },
    { free: 1, hero: 1 }
  ];
}
