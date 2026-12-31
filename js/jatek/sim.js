// ===== CSATAMOTOR (rajzolás nélkül) =====
(function (root) {
  'use strict';
  const D = root.D || require('./data.js').D,
    KZ = 1.3; // a pálya ferdén látszik, ezért a függőleges távolság többet ér
  const hyp = Math.hypot,
    dst = (ax, az, bx, bz) => Math.hypot(ax - bx, (az - bz) * KZ);
  function smooth(pts) {
    const P = [],
      n = pts.length,
      g = i => pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < 24; k++) {
        const t = k / 24,
          a = g(i - 1),
          b = g(i),
          c = g(i + 1),
          d = g(i + 2),
          f = j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        P.push([f(0), f(1)]);
      }
    P.push(pts[n - 1].slice());
    const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, L, len: L[L.length - 1] };
  }
  function at(path, s, o) {
    const { P, L } = path;
    let a = 0,
      b = L.length - 1;
    s = Math.max(0, Math.min(path.len, s));
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (L[m] <= s) a = m;
      else b = m;
    }
    const t = (s - L[a]) / (L[b] - L[a] || 1),
      dx = P[b][0] - P[a][0],
      dz = P[b][1] - P[a][1];
    o.x = P[a][0] + dx * t;
    o.z = P[a][1] + dz * t;
    o.a = Math.atan2(dz, dx);
    return o;
  }
  // pályánkénti és fokozatonkénti nehezítés (data.js, up); a főellenség és Vipera csak a felét kapja, hogy ne egyetlen ellenfélen múljon a csata
  const upOf = (L, mode, E) => {
    const u = (L.up || {})[mode] || 1;
    return E.boss || E.hero ? 1 + (u - 1) * 0.5 : u;
  };
  class Battle {
    constructor(level, lo, rng) {
      this.R = rng || Math.random;
      this.L = level;
      this.lo = lo;
      this.paths = level.paths.map(smooth);
      this.cash = level.cash;
      this.lives = this.life0 = 20 + (lo.lives || 0);
      this.t = 0;
      if (level.rw) this.paths.rw = smooth(level.rw);
      if (level.sky) this.paths.sky = smooth(level.sky);
      this.esc = 0; // ennyi felszállt gép jár vissza (Reptér)
      this.troop = level.train ? 0 : lo.troop || 0; // a Készenléti sátor szintje a bázison
      this.troopT = 6;
      this.pds = [];
      this.carts = [];
      this.ev = [];
      this.id = 1;
      this.en = [];
      this.tw = [];
      this.sh = [];
      this.df = [];
      this.dr = [];
      this.fires = [];
      this.beams = [];
      this.bombs = [];
      this.wx = null;
      this.wxT = 0;
      this.clouds = [];
      this.weeds = [];
      this.hail = []; // tornyokra hulló bombák (Ágyútűz)
      this.sur = null;
      this.dry = 0; // hány hullám telt el meglepetés nélkül
      this.goldT = this.rushT = 0;
      this.gim = (level.gim || []).map(q => ({ ...q, cdT: 0, used: 0 }));
      this.oil = [];
      this.wave = 0;
      this.queue = [];
      this.next = -1;
      this.over = 0;
      this.kills = 0;
      const p = at(this.paths[0], this.paths[0].len * 0.7, {}),
        h = lo.hero;
      this.hero = this.mk('hero', p.x, p.z, h);
      this.hero.S = h;
      this.hero.skill = 0;
      this.hs = h.sk || {};
      this.pk = {};
      this.cdf = lo.cdf || 1;
      this.crates = [];
      this.mines = [];
      this.tnt = (level.tnt || []).map(q => ({ x: q[0], z: q[1], on: 1 }));
      this.save1 = this.hs.tough > 2 ? 1 : 0;
      this.duels = { w: 0, l: 0 };
      this.cd = {};
      for (const c of lo.cmds) this.cd[c] = 0;
    }
    emit(k, o) {
      o = o || {};
      o.k = k;
      this.ev.push(o);
    }
    mk(kind, x, z, s) {
      const d = {
        id: this.id++,
        kind,
        x,
        z,
        hx: x,
        hz: z,
        hp: s.hp,
        max: s.hp,
        dmg: s.dmg,
        rate: s.rate,
        range: s.range,
        spd: s.spd || 1.7,
        cd: this.R() * 0.4,
        a: Math.PI,
        foe: null,
        dead: 0,
        hitT: 9,
        atk: 9,
        go: 0,
        mv: 0
      };
      this.df.push(d);
      return d;
    }
    waveInfo(n) {
      const o = {};
      for (const [k, c, , , p0] of this.L.waves[n] || []) {
        const p = typeof p0 === 'string' && p0[0] === 'd' ? +p0[1] : p0 || 0;
        o[p] = o[p] || {};
        o[p][k] = (o[p][k] || 0) + c;
      }
      return o;
    }
    startWave() {
      if (this.wave >= this.L.waves.length || this.over) return 0;
      let bonus = 0;
      if (this.next > 0 && !this.L.train) {
        bonus = Math.round(this.next * 1.4);
        this.cash += bonus;
        for (const c in this.cd) this.cd[c] -= this.next;
      }
      if (this.wave && this.L.bonus) this.cash += this.L.bonus[0] + this.L.bonus[1] * this.wave;
      const w = this.L.waves[this.wave++];
      let end = 0;
      for (const [t, n, gap, del, pa] of w) {
        const ds = this.R();
        for (let i = 0; i < n; i++) {
          const tm = this.t + (this.L.train ? 0.4 : D.PACE.waveDelay) + (del || 0) + i * gap;
          this.queue.push({ t: tm, k: t, p: pa || 0, i, ds });
          end = Math.max(end, tm);
        }
      }
      // a korábban felszállt gépek visszajönnek
      if (this.esc)
        for (let i = 0; i < Math.min(this.esc, this.L.endless ? D.SKYDROP.endless : D.SKYDROP.max); i++)
          this.queue.push({ t: this.t + D.PACE.waveDelay + 4 + i * 3.2, k: 'cargo', p: 'sky', i });
      this.queue.sort((a, b) => a.t - b.t);
      this.next = this.wave < this.L.waves.length ? end - this.t + D.PACE.gap : -1;
      this.nextMax = this.next;
      this.emit('wave', { n: this.wave, bonus });
      if (this.L.train) return 0; // a kiképzésen nincs erősítőkártya, időjárás, láda
      if (
        D.PERK_WAVES.includes(this.wave) ||
        (this.wave === 12 && this.L.waves.length > 12 && !this.L.endless) ||
        (this.L.endless && this.wave % 4 === 3 && this.wave > 9)
      )
        this.emit('perk', { opts: this.perkOpts() });
      this.rollWeather();
      this.rollSur();
      if (this.wave > 1 && this.wave % 2 === 0) this.crateT = this.t + 5 + this.R() * 8;
      return bonus;
    }
    // ---- erősítőkártyák ----
    perkOpts() {
      const o = Object.keys(D.PERKS).filter(k => !this.pk[k] && (!D.PERKS[k].need || this.lo.towers[D.PERKS[k].need]) && (!D.PERKS[k].troop || this.troop)),
        r = [];
      while (r.length < 3 && o.length) r.push(o.splice(Math.floor(this.R() * o.length), 1)[0]);
      return r;
    }
    perk(k) {
      this.pk[k] = 1;
      if (k === 'cash') this.cash += 150;
      if (k === 'life') this.lives += 3;
      if (k === 'cd') this.cdf *= 0.75;
      if (k === 'hero') {
        this.hero.dmg *= 1.3;
        this.hero.hp = this.hero.max;
      }
      if (['cash', 'life'].includes(k)) this.pk[k] = 0;
      this.relink();
      this.emit('perked', { p: k });
    }
    tcost(k, tier) {
      const lo = this.lo.towers[k] || { lvl: 1 };
      return Math.round(D.towerStats(k, tier, lo.lvl, lo.mod).cost * (tier && this.pk.sale ? 0.88 : 1));
    }
    cost(t) {
      return t.l < 4 && !t.life ? this.tcost(t.k, t.l) : 0;
    }
    // ---- időjárás ----
    rollWeather() {
      if (this.nowx) return;
      if (this.L.lastWx && this.wave === this.L.waves.length) {
        this.wxNext = { k: this.L.lastWx, t: this.t + 4, dur: 120 };
        return;
      }
      if (this.wx || this.wave < 2 || !this.L.weather) return;
      for (const [k, ch] of this.L.weather)
        if (this.R() < ch) {
          this.wxNext = { k, t: this.t + 5 + this.R() * 5 };
          return;
        }
    }
    setWeather(k, dur) {
      this.wx = k ? { k, W: D.WEATHER[k], t: dur || 26 + this.R() * 14, c: 4 } : null;
      if (!k || k !== 'snow') for (const t of this.tw) if (t.ice > 0) this.melt(t);
      this.emit('weather', { w: k });
    }
    weather(dt) {
      if (this.wxNext && this.t > this.wxNext.t) {
        this.setWeather(this.wxNext.k, this.wxNext.dur);
        this.wxNext = null;
      }
      const w = this.wx;
      if (w) {
        if ((w.t -= dt) <= 0) {
          this.setWeather(null);
        } else if (w.W.clouds && (w.c -= dt) <= 0) {
          w.c = 7;
          const p = this.paths[Math.floor(this.R() * this.paths.length)],
            o = at(p, p.len * (0.2 + this.R() * 0.5), {});
          this.clouds.push({ id: this.id++, x: o.x - 2, z: o.z, t: 0 });
        } else if (w.W.weeds && (w.c -= dt) <= 0) {
          w.c = 8;
          const p = this.paths[Math.floor(this.R() * this.paths.length)],
            o = at(p, p.len * (0.3 + this.R() * 0.4), {});
          this.weeds.push({ id: this.id++, x: o.x - 6, z: o.z, t: 0 });
        } else if (w.W.ice && (w.c -= dt) <= 0) {
          w.c = w.W.iceEvery || 8;
          this.freeze(w.W.ice);
        }
      }
      // régebbi, félbemaradt csatában még nincs ilyen lista
      this.weeds = (this.weeds || []).filter(c => {
        c.t += dt;
        c.x += dt * 2.3;
        return !c.got && c.t < 7;
      });
      for (const c of this.clouds) {
        c.t += dt;
        c.x += dt * 0.45;
      }
      this.clouds = this.clouds.filter(c => !c.got && c.t < 9);
    }
    // hóvihar: egy torony befagy; koppintásokra (3–5) vagy magától kiolvad
    freeze(sec, x, z, r) {
      const l = this.tw.filter(
          t => !t.life && t.k !== 'tank' && !(t.off > 0) && !(t.warm > this.t) && (r === undefined || dst(t.x, t.z, x, z) < r)
        ),
        t = l[Math.floor(this.R() * l.length)];
      if (!t) return null;
      t.off = sec;
      t.ice = t.ice0 = 3 + Math.floor(this.R() * 3);
      this.emit('iced', { t });
      return t;
    }
    // ---- meglepetések ---- (data.js, SURP)
    rollSur() {
      const q = this.L.sur;
      if (!q || this.sur || this.wave < q.from || (this.wave === this.L.waves.length && !this.L.endless)) return;
      if (this.dry < 2 && this.R() > q.ch) {
        this.dry++;
        return;
      }
      this.dry = 0;
      const ks = Object.keys(q.pool).filter(k => k !== this.surOld);
      let n = this.R() * ks.reduce((a, k) => a + q.pool[k], 0),
        k = ks[0];
      for (const c of ks)
        if ((n -= q.pool[c]) <= 0) {
          k = c;
          break;
        }
      this.sur = { k, t: this.t + 5 + this.R() * 7 };
    }
    surprise(k) {
      const Q = D.SURP[k],
        p = Math.floor(this.R() * this.paths.length);
      this.surOld = k;
      let e = null;
      if (k === 'thief') {
        e = this.spawn('merc', p, 1);
        e.gold = 1;
        e.max = e.hp *= Q.hp;
        e.fast = Q.spd;
      }
      if (k === 'elite') {
        const l = this.L.sur.elite;
        e = this.spawn(l[Math.floor(this.R() * l.length)], p, 1);
        e.elite = 1;
        e.off = 0;
        e.max = e.hp *= Q.hp;
        e.fast = Q.spd;
      }
      if (k === 'gold') this.goldT = Q.t;
      if (k === 'rush') this.rushT = Q.t;
      if (k === 'para') {
        const n = Math.min(8, Q.n + Math.floor(this.wave / 3)),
          ds = this.R();
        for (let i = 0; i < n; i++) this.queue.push({ t: this.t + 0.6 + i * 0.45, k: 'para', p: 'd' + p, i, ds });
        this.queue.sort((a, b) => a.t - b.t);
      }
      if (k === 'help') {
        // a legelöl járó ellenség elé érkeznek
        const f = this.en.filter(o => o.E.kind !== 'air' && o.s > 3 && o.p !== 'rw').sort((a, b) => b.s / this.paths[b.p].len - a.s / this.paths[a.p].len)[0],
          P = this.paths[f ? f.p : p],
          o = at(P, f ? Math.min(P.len * 0.9, f.s + 2.5) : P.len * 0.6, {});
        this.squad(o.x, o.z);
        for (const c in this.cd) this.cd[c] *= 0.5;
      }
      if (k === 'shell') {
        const l = this.tw.filter(t => !t.life && !(t.off > 0));
        for (let i = 0; i < Q.n + (this.wave > 8 ? 1 : 0) && l.length; i++) {
          const t = l.splice(Math.floor(this.R() * l.length), 1)[0];
          this.hail.push({ id: this.id++, tw: t, x: t.x, z: t.z, t: -i * 0.7, m: Q.fall });
        }
      }
      if (k === 'frost') for (let i = 0; i < Q.n; i++) this.freeze(Q.t);
      this.emit('sur', { s: k, e });
    }
    // hulló bomba lelövése koppintással
    shoot(c) {
      if (c.got) return;
      c.got = 1;
      const n = 6 + this.wave;
      this.cash += n;
      this.emit('hailgot', { c, t: '+' + n + ' pénz' });
    }
    surStep(dt) {
      if (this.sur && this.t > this.sur.t) {
        const k = this.sur.k;
        this.sur = null;
        this.surprise(k);
      }
      if (this.goldT > 0) this.goldT -= dt;
      if (this.rushT > 0) this.rushT -= dt;
      if (this.hail.length)
        this.hail = this.hail.filter(c => {
          if (c.got) return false;
          if ((c.t += dt) < c.m) return true;
          if (this.tw.includes(c.tw)) c.tw.off = Math.max(c.tw.off || 0, D.SURP.shell.off);
          this.emit('hailhit', { x: c.x, z: c.z });
          return false;
        });
    }
    thaw(t) {
      if (!(t.ice > 0)) return 0;
      if (--t.ice > 0) this.emit('crack', { t });
      else this.melt(t);
      return 1;
    }
    melt(t) {
      t.ice = 0;
      t.off = 0;
      t.warm = this.t + 14;
      this.emit('thaw', { t });
    }
    // homokvihar: az ördögszekérbe akadt zsákmány
    grab(c) {
      if (c.got) return;
      c.got = 1;
      let t;
      if (this.R() < 0.8) {
        const n = 5 + this.wave;
        this.cash += n;
        t = '+' + n + ' pénz';
      } else {
        for (const k in this.cd) this.cd[k] *= 0.5;
        this.hero.skill *= 0.5;
        t = 'Gyorsabb képességek!';
      }
      this.emit('weed', { c, t });
    }
    bolt(c) {
      if (c.got) return;
      c.got = 1;
      let b = null,
        bd = 4;
      for (const e of this.en) {
        const q = dst(e.x, e.z, c.x, c.z);
        if (e.hp > 0 && e.s > 1 && q < bd) {
          bd = q;
          b = e;
        }
      }
      const x = b ? b.x : c.x,
        z = b ? b.z : c.z;
      this.emit('bolt', { x, z, c });
      for (const e of this.en)
        if (dst(e.x, e.z, x, z) < 1.3) {
          this.hurt(e, 130 * (1 + this.wave * 0.06), 0.6);
          e.stun = Math.max(e.stun, e.E.boss ? 0.4 : 1.2);
        }
      const ch = this.wx && this.wx.W.charge;
      if (ch)
        for (const t of this.tw)
          if (t.k === 'tesla' && dst(t.x, t.z, x, z) < 4.5) {
            t.chg = ch;
            this.emit('charge', { t, x, z });
          }
    }
    // ---- a pályák különleges elemei ----
    gimmick(i) {
      const q = this.gim[i];
      if (!q || q.cdT > 0 || (q.once && q.used) || this.over) return 0;
      let T = null;
      if (q.k === 'cannon') {
        let bs = 0;
        for (const e of this.en) {
          if (e.hp <= 0 || e.s < 1.5 || e.E.kind === 'air' || e.p === 'rw') continue;
          let n = Math.min(4, e.hp / 160);
          for (const o of this.en) if (o.E.kind !== 'air' && dst(o.x, o.z, e.x, e.z) < 1.9) n++;
          if (n > bs) {
            bs = n;
            T = e;
          }
        }
        if (!T) return 0;
      }
      q.used++;
      q.cdT = q.cd || 0;
      let t = '';
      if (q.k === 'sluice') {
        for (const p of this.L.wash || [])
          this.bombs.push({ t: this.t + p[2], wash: 1, x: p[0], z: p[1], r: 1.5, d: 70 * (1 + this.wave * 0.05) });
      }
      if (q.k === 'valve') {
        this.oil.push({ x: q.px, z: q.pz, r: 1.9, l: 14, lit: 0 });
      }
      if (q.k === 'block') {
        this.bombs.push({ t: this.t + 0.75, x: q.px, z: q.pz, r: 2.3, d: 330 * (1 + this.wave * 0.05), big: 1, stun: 1.6 });
      }
      if (q.k === 'pump') {
        const n = 8 + this.wave * 2;
        this.cash += n;
        t = '+' + n;
      }
      if (q.k === 'hay') {
        this.cash += 25;
        t = '+25';
      }
      if (q.k === 'coffee') {
        const h = this.hero;
        if (h.dead > 0) h.dead = Math.min(h.dead, 2);
        else h.hp = h.max;
        h.skill = Math.min(h.skill, 3);
        t = 'Friss kávé!';
      }
      if (q.k === 'ctower') {
        for (const e of this.en)
          if (e.p === 'rw') e.wait = 9;
          else if (e.E.kind === 'air') e.stun = Math.max(e.stun, e.E.boss ? 0.8 : 2.5);
        t = 'Tilos felszállni!';
      }
      if (q.k === 'cart') this.carts.push({ p: q.p, s: q.s0, e: q.s1, x: q.x, z: q.z, a: 0, hit: new Set() });
      if (q.k === 'cannon') {
        const x = T.x + (T.mv ? Math.cos(T.a) * T.E.spd * 0.7 : 0),
          z = T.z + (T.mv ? Math.sin(T.a) * T.E.spd * 0.7 : 0);
        q.tx = x;
        q.tz = z;
        this.bombs.push({ t: this.t + 0.85, x, z, r: 1.9, d: 190 * (1 + this.wave * 0.07), big: 1, stun: 0.8 });
      }
      if (q.k === 'aval') this.bombs.push({ t: this.t + 0.95, aval: 1, x: q.px, z: q.pz, r: 2.7, d: 260 * (1 + this.wave * 0.06) });
      this.emit('gim', { q, i, t });
      return 1;
    }
    // ---- robbanóhordó és légiposta ----
    blast(i) {
      const q = this.tnt[i];
      if (!q || !q.on || this.over) return 0;
      q.on = 0;
      const k0 = this.kills;
      this.boom(q.x, q.z, 2.3, 150 * (1 + this.wave * 0.05), 0.5, false);
      this.emit('tnt', { x: q.x, z: q.z, n: this.kills - k0 });
      return 1;
    }
    open(c) {
      if (c.got) return;
      c.got = 1;
      const q = this.R();
      let t;
      if (q < 0.55) {
        const n = 30 + this.wave * 5;
        this.cash += n;
        t = '+' + n + ' pénz';
      } else if (q < 0.75) {
        this.lives++;
        t = '+1 élet';
      } else if (q < 0.9) {
        for (const k in this.cd) this.cd[k] = 0;
        this.hero.skill = 0;
        t = 'Képességek feltöltve!';
      } else {
        this.hero.hp = this.hero.max;
        for (const t2 of this.tnt) t2.on = 1;
        t = 'Új robbanóhordók!';
      }
      this.emit('crate', { c, t });
    }
    spawn(k, p, i) {
      const E = D.ENEMIES[k],
        hp =
          E.hp *
          (this.L.hp || 1) *
          upOf(this.L, this.lo.mode, E) *
          (this.lo.hp || 1) *
          (E.boss || E.hero ? 1 : this.lo.mob || 1) *
          (this.L.endless ? Math.pow(1.115, this.wave - 1) * 0.9 : 1 + (this.wave - 1) * 0.035),
        inf = E.kind === 'inf';
      const e = {
        id: this.id++,
        k,
        E,
        hp,
        max: hp,
        p,
        s: this.L.train ? 2.6 : 0, // a kiképzésen a kapuból lépnek ki, hogy ne kelljen sokat várni
        off: E.boss || k === 'tank' ? 0 : inf ? [-0.55, 0.1, 0.6][(i || 0) % 3] + (this.R() - 0.5) * 0.2 : (this.R() - 0.5) * 0.8,
        x: 0,
        z: 0,
        a: 0,
        mark: 0,
        markV: 0,
        slow: 0,
        slowT: 0,
        stun: 0,
        burn: 0,
        cd: 0,
        by: null,
        mv: 1,
        r: E.r,
        atk: 9,
        hit: 9,
        heal: 2
      };
      if (E.hero) {
        e.last = this.wave >= this.L.waves.length;
        e.big = D.DUEL.every;
        if (k === 'viper') this.emit('viper', { e });
      }
      if (E.boss) this.emit('bossin', { e });
      this.pos(e);
      this.en.push(e);
      return e;
    }
    // ejtőernyős érkezés az út közepére (ds: a csoport közös helye 0..1)
    chute(q) {
      const p = +q.p[1],
        P = this.paths[p],
        s = P.len * (0.3 + 0.2 * (q.ds || 0)) + (((q.i || 0) % 4) - 1.5) * 0.7;
      if (!q.i && !q.quiet) {
        const o = at(P, s, {});
        this.emit('flyby', { x: o.x, z: o.z });
      }
      const e = this.spawn(q.k, p, q.i);
      e.s = Math.max(2, s);
      e.para = e.stun = 1.7;
      this.pos(e);
    }
    takeoff(e) {
      this.emit('takeoff', { e });
      const Q = D.SKYDROP,
        ds = this.R();
      this.esc++;
      for (let i = 0; i < Q.first; i++) this.queue.push({ t: this.t + 4.6 + i * 0.3, k: 'para', p: 'd0', i, ds });
      // az utolsó hullámban már nincs „következő”: rögtön visszafordul
      if (this.lastWave()) this.queue.push({ t: this.t + 9, k: 'cargo', p: 'sky', i: 0 });
      this.queue.sort((a, b) => a.t - b.t);
    }
    lastWave() {
      return !this.L.endless && this.wave >= this.L.waves.length;
    }
    // a visszatérő gép ledobja a csapatát: hullámról hullámra többet és erősebbet, az utolsóban csupa elitet
    airdrop(e) {
      const Q = D.SKYDROP,
        last = this.lastWave(),
        n = last ? Math.min(Q.lastMax, Q.last + Q.lastPer * this.esc) : Math.min(9, Math.floor(Q.n + this.wave * Q.per)),
        ds = this.R(),
        p = 'd' + (e.id % this.L.paths.length);
      for (let i = 0; i < n; i++)
        this.queue.push({ t: this.t + 0.2 + i * 0.25, k: last || (this.wave >= Q.elit && i % 3 === 2) ? 'comm' : 'para', p, i, ds, quiet: 1 });
      this.queue.sort((a, b) => a.t - b.t);
      this.emit('airdrop', { e, last });
    }
    // poggyászvonat: visszafelé végigmegy az úton, és mindenkit elsodor
    cartStep(dt) {
      this.carts = this.carts.filter(c => {
        c.s -= 6.2 * dt;
        const o = at(this.paths[c.p], c.s, {});
        c.x = o.x;
        c.z = o.z;
        c.a = o.a;
        for (const e of this.en)
          if (e.E.kind !== 'air' && e.hp > 0 && !c.hit.has(e) && !(e.para > 0) && dst(e.x, e.z, c.x, c.z) < 1.05 + e.r * 0.4) {
            c.hit.add(e);
            this.hurt(e, 125 * (1 + this.wave * 0.07), 0.4);
            if (!e.E.boss && e.hp > 0) {
              e.s = Math.max(1.5, e.s - 1.6);
              e.stun = Math.max(e.stun, 1.1);
              this.pos(e);
            }
            this.emit('carthit', { e });
          }
        if (c.s <= c.e) {
          this.emit('cartoff', { x: c.x, z: c.z });
          return false;
        }
        return true;
      });
    }
    pos(e) {
      const o = at(this.paths[e.p], e.s, this._o || (this._o = {}));
      e.x = o.x - Math.sin(o.a) * e.off;
      e.z = o.z + Math.cos(o.a) * e.off;
      e.a = o.a;
    }
    relink() {
      for (const t of this.tw) this.stat(t);
    }
    stat(t) {
      const lo = this.lo.towers[t.k] || { lvl: 1 },
        l = t.l - 1,
        S = (t.S = D.towerStats(t.k, l, lo.lvl, lo.mod)),
        k = t.sk,
        P = this.pk;
      if (!S.rate) S.rate = 1;
      S.splash = S.splash || 0;
      if (t.k === 'gun') {
        if (k.ap) S.pierce = 0.5;
        if (P.gun) S.dmg *= 1.2;
        if (t.life) S.dmg *= t.pow || 1;
      }
      if (t.k === 'rocket' && P.rocket) S.splash *= 1.25;
      if (t.k === 'flame' && P.flame) {
        S.dmg *= 1.25;
        S.burn *= 1.25;
      }
      if (t.k === 'cryo' && P.cryo) S.splash *= 1.3;
      if (t.k === 'tesla' && P.tesla) S.chain += 2;
      if (t.k === 'rail' && P.rail) S.dmg *= 1.25;
      if (t.k === 'sat' && P.sat) S.rate *= 0.75;
      if (t.k === 'radar' && P.radar) {
        S.range *= 1.15;
        S.mark *= 1.15;
      }
      if (t.k === 'mine') {
        if (P.mine) S.cap += 2;
        if (k.jump) S.splash *= 1.5;
      }
      if (t.k === 'tank') {
        if (P.tank) S.hp *= 1.3;
        for (const m of t.men)
          if (m) {
            m.arm = k.plate ? 0.6 : 1;
            m.rate = S.rate;
          }
      }
      if (t.k === 'bar' || t.k === 'tank') {
        S.hp *= P.bar && t.k === 'bar' ? 1.35 : 1;
        for (const m of t.men)
          if (m) {
            const f = m.hp / m.max;
            m.max = S.hp;
            m.hp = S.hp * f;
            m.dmg = S.dmg;
          }
      }
      if (t.k === 'dock') {
        S.n = S.drones + (k.more ? 1 : 0) + (P.dock ? 1 : 0);
        let mine = this.dr.filter(d => d.t === t);
        while (mine.length < S.n) {
          const d = { id: this.id++, t, x: t.x, z: t.z, y: 1, a: 0, cd: this.R(), i: mine.length, tg: null, bm: 3 + mine.length };
          this.dr.push(d);
          mine.push(d);
        }
        if (mine.length > S.n) {
          const x = mine.slice(S.n);
          this.dr = this.dr.filter(d => !x.includes(d));
        }
      }
    }
    near(x, z) {
      let b = { d: 1e9 };
      for (const p of this.paths)
        for (let s = 1; s < p.len - 1; s += 0.3) {
          const o = at(p, s, {}),
            d = dst(o.x, o.z, x, z);
          if (d < b.d) b = { d, x: o.x, z: o.z, a: o.a };
        }
      return b;
    }
    // mennyire jó a k toronynak az i. hely: 2 kiváló, 1 közepes, 0 gyenge (a hatótávon belüli úthossz a pálya legjobb helyéhez és a hatótávhoz mérve)
    padFit(i, k) {
      const lo = this.lo.towers[k] || { lvl: 1 },
        R = D.towerStats(k, 0, lo.lvl, lo.mod).range,
        m = (this._fit = this._fit || {});
      if (!m[k])
        m[k] = this.L.pads.map(p => {
          let n = 0;
          for (const P of [...this.paths, ...(this.paths.rw && k !== 'bar' && k !== 'tank' ? [this.paths.rw] : [])])
            for (let s = 1.5; s < P.len - 2; s += 0.3) {
              const o = at(P, s, this._o || (this._o = {}));
              if (dst(o.x, o.z, p[0], p[1]) < R) n += 0.3;
            }
          return n;
        });
      // a pálya legjobb helyeihez mérve: kiváló, jó vagy gyenge
      const top = [...m[k]].sort((a, c) => c - a)[1] || m[k][0],
        q = m[k][i] / Math.max(0.1, top);
      return q > 0.8 ? 2 : q < 0.5 ? 0 : 1;
    }
    build(i, k) {
      if (!D.TOWERS[k]) return null; // félbemaradt régi csatában lehet már megszűnt torony
      const c = this.tcost(k, 0),
        p = this.L.pads[i];
      if (!p || this.cash < c || this.tw.some(t => t.i === i) || !this.lo.towers[k]) return null;
      this.cash -= c;
      const t = {
        id: this.id++,
        i,
        k,
        l: 1,
        x: p[0],
        z: p[1],
        a: 0.3,
        cd: 0.4,
        spent: c,
        off: 0,
        tg: null,
        sk: {},
        T: 0,
        men: [],
        over: 0
      };
      this.tw.push(t);
      if (k === 'bar' || k === 'tank') {
        const n = this.near(t.x, t.z);
        this.rally(t, n.x, n.z, 1);
        this.relink();
        for (let j = 0; j < (k === 'tank' ? 1 : 3); j++) t.men.push(null);
        t.men = t.men.map((_, j) => this.recruit(t, j));
      }
      this.relink();
      this.emit('build', { t });
      return t;
    }
    recruit(t, j) {
      if (t.k === 'tank') {
        const m = this.mk('tank', t.x + 0.1, t.z + 0.6, { hp: t.S.hp, dmg: t.S.dmg, rate: t.S.rate, range: 2.8, spd: 1.25 });
        m.t = t;
        m.j = 0;
        m.lv = t.l;
        m.hx = t.rx;
        m.hz = t.rz;
        m.foes = [];
        m.arm = 1;
        m.sv = 4;
        return m;
      }
      const m = this.mk('gi', t.x + 0.1, t.z + 0.5, { hp: t.S.hp, dmg: t.S.dmg, rate: 0.95, range: 2 });
      m.t = t;
      m.j = j;
      m.lv = t.l;
      const q = [
        [-0.55, -0.25],
        [0.5, -0.2],
        [0, 0.45]
      ][j];
      m.hx = t.rx + q[0];
      m.hz = t.rz + q[1];
      m.cd = j * 0.3;
      return m;
    }
    rally(t, x, z, q) {
      const R = t.S ? t.S.range : D.TOWERS[t.k].range[t.l - 1],
        d = dst(x, z, t.x, t.z);
      if (d > R) {
        x = t.x + ((x - t.x) * R) / d;
        z = t.z + ((z - t.z) * R) / d;
      }
      const n = this.near(x, z);
      if (n.d > 1) {
        x = n.x;
        z = n.z;
      }
      t.rx = x;
      t.rz = z;
      if (!q) {
        for (const m of t.men) {
          const f =
            t.k === 'tank'
              ? [0, 0]
              : [
                  [-0.55, -0.25],
                  [0.5, -0.2],
                  [0, 0.45]
                ][m.j];
          m.hx = x + f[0];
          m.hz = z + f[1];
          m.go = 1;
          m.foe = null;
        }
        this.emit('order', { x, z });
      }
    }
    upgrade(t) {
      const c = this.cost(t);
      if (!c || this.cash < c) return false;
      this.cash -= c;
      t.spent += c;
      t.l++;
      this.relink();
      for (const m of t.men) {
        m.lv = t.l;
        if (!m.dead) m.hp = m.max;
      }
      this.emit('up', { t });
      return true;
    }
    skillBuy(t, k) {
      const c = D.SKILLS[k].cost;
      if (t.l < 4 || t.sk[k] || this.cash < c) return false;
      this.cash -= c;
      t.spent += c;
      t.sk[k] = 1;
      t.T = 2;
      this.relink();
      this.emit('up', { t });
      return true;
    }
    sell(t) {
      this.cash += Math.round(t.spent * 0.65);
      this.tw = this.tw.filter(x => x !== t);
      this.dr = this.dr.filter(d => d.t !== t);
      for (const m of this.df) if (m.t === t) m.gone = 1;
      this.mines = this.mines.filter(m => m.t !== t);
      this.relink();
      this.emit('sell', { t });
    }
    moveHero(x, z) {
      const h = this.hero;
      if (h.dead > 0) return;
      h.hx = Math.max(-this.L.w + 1, Math.min(this.L.w - 1, x));
      h.hz = Math.max(-this.L.h + 2, Math.min(this.L.h - 0.6, z));
      h.go = 1;
      h.foe = null;
      this.emit('order', { x: h.hx, z: h.hz });
    }
    ability() {
      const h = this.hero,
        H = h.S,
        lv = this.hs.ab || 0;
      if (h.dead > 0 || h.skill > 0) return false;
      const cd = () => {
        h.skill = H.ab.cd * H.cd * this.cdf;
        h.skillM = h.skill;
        h.atk = 0;
      };
      if (H.ab.k === 'snipe') {
        let b = null;
        for (const e of this.en) if (e.hp > 0 && e.s > 1 && (!b || e.hp > b.hp)) b = e;
        if (!b) return false;
        cd();
        h.a = b.x < h.x ? Math.PI : 0;
        const D0 = (H.dmg / H.rate) * 0.6 * (h.dmg / H.dmg) * 16 * (1 + 0.25 * lv);
        this.emit('snipe', { d: h, e: b });
        this.hurt(b, D0, 0.9);
        if (lv > 2) {
          const b2 = this.en.filter(e => e.hp > 0 && !e.gone && e !== b && e.s > 1).sort((x, y) => y.hp - x.hp)[0];
          if (b2) {
            this.emit('snipe', { d: h, e: b2 });
            this.hurt(b2, D0 * 0.7, 0.9);
          }
        }
        return true;
      }
      if (H.ab.k === 'slam') {
        const r = lv > 1 ? 3.3 : 2.5;
        if (!this.en.some(e => e.hp > 0 && e.E.kind !== 'air' && dst(e.x, e.z, h.x, h.z) < r + e.r)) return false;
        cd();
        const D0 = (70 + 9 * H.lvl) * (h.dmg / 6.5) ** 0.5 * (lv ? 1.25 : 1);
        for (const e of this.en)
          if (e.E.kind !== 'air' && dst(e.x, e.z, h.x, h.z) < r + e.r * 0.5) {
            this.hurt(e, D0, 0.5);
            e.stun = Math.max(e.stun, (e.E.boss ? 0.6 : 1.6) * (lv > 2 ? 2 : 1));
          }
        this.emit('slam', { d: h, r });
        return true;
      }
      if (H.ab.k === 'turret') {
        cd();
        for (let j = 0; j < (lv > 2 ? 2 : 1); j++) {
          const t = {
            id: this.id++,
            i: -1 - this.id,
            k: 'gun',
            l: 2,
            x: h.x + (j ? 0.9 : -0.9),
            z: h.z + 0.25,
            a: 0,
            cd: 0.5,
            spent: 0,
            off: 0,
            tg: null,
            sk: {},
            T: 0,
            men: [],
            over: 0,
            mini: 1,
            life: 16 + (lv > 1 ? 6 : 0),
            pow: (0.75 + 0.05 * H.lvl) * (lv ? 1.3 : 1)
          };
          this.tw.push(t);
          this.stat(t);
          t.S.range = 4.2;
          this.emit('mini', { t });
        }
        return true;
      }
      return false;
    }
    // kitérés a párbajban: csak a nagy ütés felkészülése közben sikerül
    dodge() {
      const e = this.en.find(e => e.wind > 0 && e.duel && e.hp > 0);
      if (!e) return false;
      e.wind = 0;
      e.big = D.DUEL.every;
      e.stun = 0.9;
      const h = this.hero;
      h.dodge = 0;
      this.emit('dodge', { d: h, e });
      this.hurt(e, D.DUEL.counter * (h.max / 230) ** 0.3 * (h.S.dmg / h.S.rate / (11 / 0.6)) ** 0.6 * (this.hs.duel ? 1.3 : 1), 0.5);
      if (this.hs.duel > 2) h.hp = Math.min(h.max, h.hp + h.max * 0.15);
      return true;
    }
    duel(e, dt) {
      const h = this.hero,
        U = D.DUEL,
        on = h.foe === e && !(h.dead > 0) && dst(h.x, h.z, e.x, e.z) < 1.7;
      if (on && !e.duel) {
        e.duel = 1;
        e.big = 2;
        for (const d of this.df) if (d !== h && d.foe === e) d.foe = null;
        this.emit('duel', { d: h, e });
      }
      if (!on) {
        if (e.wind > 0) e.wind = 0;
        return;
      }
      if (e.wind > 0) {
        if ((e.wind -= dt) <= 0) {
          e.big = U.every;
          h.hp -= U.hit;
          h.hitT = 0;
          e.atk = 0;
          this.emit('heavy', { d: h, e });
          if (h.hp <= 0 && !this.lucky(h)) {
            this.fall(h);
            this.duels.l++;
            e.duel = 0;
            this.emit('duelLost', { d: h, e });
          }
        }
      } else if ((e.big -= dt) <= 0) {
        e.wind = U.windup + (this.hs.duel > 1 ? 0.45 : 0);
        e.windM = e.wind;
        this.emit('wind', { d: h, e });
      }
    }
    // ejtőernyős osztag (parancsra vagy váratlan erősítésként)
    squad(x, z) {
      const sl = this.hs.squad || 0;
      for (let i = 0; i < (sl > 1 ? 3 : 2); i++) {
        const m = this.mk('squad', x + [-0.4, 0.4, 0][i], z + [-0.25, 0.25, 0.5][i], {
          hp: (55 + 9 * this.lo.hero.lvl) * (sl ? 1.3 : 1) * (this.lo.squad || 1),
          dmg: 6 + this.lo.hero.lvl * 0.6,
          rate: 0.95,
          range: 2
        });
        m.life = 20;
        m.drop = 0.45 + i * 0.1;
        m.nade = sl > 2 ? 2 + i : 0;
      }
    }
    cmd(c, x, z) {
      if (!(c in this.cd) || this.cd[c] > 0 || this.over) return false;
      this.cd[c] = D.CMDS[c].cd * this.cdf;
      const al = this.hs.air || 0;
      if (c === 'air') {
        const n = this.near(x, z),
          a = n.d < 3 ? n.a : 0;
        const nb = al > 1 ? 9 : 7,
          mid = (nb - 1) / 2;
        for (let i = 0; i < nb; i++)
          this.bombs.push({
            t: this.t + 0.95 + i * 0.1,
            fire: al > 2,
            x: x + Math.cos(a) * (i - mid) * 0.75,
            z: z + Math.sin(a) * (i - mid) * 0.75,
            d: 46 * (al ? 1.25 : 1) * (1 + 0.1 * (this.lo.hero.lvl - 1)),
            r: 1.25
          });
        this.emit('jet', { x, z, a, n: nb });
      }
      if (c === 'squad') this.squad(x, z);
      if (c === 'drop') {
        const h = this.hero,
          a = this.R() * 6.283,
          q = { x: h.x + Math.cos(a) * 1.3, z: h.z + Math.sin(a) * 0.9 + 0.3, t: 0, got: 0 };
        this.crates.push(q);
        this.emit('drop', { c: q });
      }
      if (c === 'arty') {
        const sh = [];
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4 + this.R(),
            q = Math.sqrt((i + 0.5) / 12) * 2.1,
            b = {
              t: this.t + 1 + i * 0.24,
              x: x + Math.cos(a) * q,
              z: z + Math.sin(a) * q * 0.8,
              d: 30 * (1 + 0.1 * (this.lo.hero.lvl - 1)),
              r: 1.05,
              stun: 0.45
            };
          this.bombs.push(b);
          sh.push(b);
        }
        this.emit('barrage', { x, z, sh });
      }
      return true;
    }
    // k: melyik torony sebez (a célpont fajtája szerint erősebb vagy gyengébb)
    hurt(e, d, pierce, k) {
      if (e.hp <= 0 || e.gone) return;
      if (k) d *= D.vsOf(k, e.E);
      if (e.shd > 0) d *= 0.6;
      d *= 1 - e.E.armor * (1 - (pierce || 0));
      if (e.melt > 0) d *= (1 - e.E.armor * 0.5) / Math.max(0.2, 1 - e.E.armor * (1 - (pierce || 0) * 0.5));
      if (e.frz > 0 && e.shat) d *= 1.5;
      if (e.tag > 0) d *= 1.25;
      if (e.mark > 0) d *= 1 + e.markV;
      if (this.pk.crit && d > 2 && this.R() < 0.1) {
        d *= 2;
        this.emit('crit', { e });
      }
      if (d > 2 && !e.amb) {
        e.amb = 1; // köd: az első rendes találat meglepi
        if (this.wx && this.wx.W.first) {
          d *= this.wx.W.first;
          this.emit('amb', { e });
        }
      }
      e.hp -= d;
      e.hit = 0;
      if (e.E.hero && !e.last && !e.E.boss && e.hp <= e.max * D.DUEL.flee) {
        e.hp = 1;
        e.gone = 1;
        this.cash += e.E.bounty;
        if (e.duel) this.duels.w++;
        this.emit('flee', { e, duel: e.duel });
        return;
      }
      if (e.hp <= 0) {
        if (e.duel) this.duels.w++;
        const Q = D.SURP;
        e.pay = Math.round(
          (e.gold ? Q.thief.pay + Q.thief.payW * this.wave : e.E.bounty * (e.elite ? Q.elite.pay : 1)) * (this.pk.bounty ? 1.2 : 1) * (this.goldT > 0 ? 2 : 1)
        );
        if (e.elite) {
          const c = { x: e.x, z: e.z, t: 0, got: 0 };
          this.crates.push(c);
          this.emit('drop', { c });
        }
        if (e.k === 'cargo') this.esc = Math.max(0, this.esc - 1); // ez a gép többé nem jön vissza
        this.cash += e.pay;
        this.kills++;
        this.emit('die', { e });
        if (e.E.next) {
          const m = this.spawn(e.E.next, e.p, 0);
          m.s = e.s;
          m.stun = 2.4;
          this.pos(m);
        }
        if (e.E.crew)
          for (let i = 0; i < e.E.crew; i++) {
            const m = this.spawn('merc', e.p, i);
            m.s = Math.max(1, e.s + 0.5 - i * 0.35);
            m.stun = 0.5;
            this.pos(m);
          }
      }
    }
    boom(x, z, r, d, pierce, air, k) {
      for (const e of this.en) {
        if (!air && e.E.kind === 'air') continue;
        const q = dst(e.x, e.z, x, z) - e.r * 0.5;
        if (q < r) this.hurt(e, d * (q < r * 0.5 ? 1 : 0.6), pierce, k);
      }
    }
    pick(x, z, r, f) {
      let b = null,
        bs = -1e9;
      for (const e of this.en) {
        if (e.hp <= 0 || e.s < 1.4 || dst(e.x, e.z, x, z) > r + e.r * 0.4) continue;
        const s = f ? f(e) : e.s / this.paths[e.p].len;
        if (s > bs) {
          bs = s;
          b = e;
        }
      }
      return b;
    }
    step(dt) {
      if (this.over) return;
      this.t += dt;
      for (const c in this.cd) if (this.cd[c] > 0) this.cd[c] -= dt;
      if (this.next > 0 && !this.L.train && (this.next -= dt) <= 0) {
        this.next = -1;
        this.startWave();
      }
      while (this.queue.length && this.queue[0].t <= this.t) {
        const q = this.queue.shift();
        if (typeof q.p === 'string' && q.p[0] === 'd') this.chute(q);
        else {
          const e = this.spawn(q.k, q.p, q.i);
          if (q.p === 'rw') this.emit('planein', { e });
        }
      }
      if (this.carts.length) this.cartStep(dt);
      this.weather(dt);
      this.surStep(dt);
      for (const q of this.gim) if (q.cdT > 0) q.cdT -= dt;
      this.bombs = this.bombs.filter(b => {
        if (b.t > this.t) return true;
        if (b.aval) {
          for (const e of this.en)
            if (e.E.kind !== 'air' && dst(e.x, e.z, b.x, b.z) < b.r + e.r * 0.4) {
              this.hurt(e, b.d, 0.7);
              if (e.hp > 0 && !e.E.cold) {
                e.frz = e.E.boss ? 0.8 : 2.6;
                e.stun = Math.max(e.stun, e.frz);
              }
            }
          this.emit('avalhit', { x: b.x, z: b.z, r: b.r });
          return false;
        }
        if (b.wash) {
          for (const e of this.en)
            if (e.E.kind !== 'air' && dst(e.x, e.z, b.x, b.z) < b.r + e.r * 0.4) {
              this.hurt(e, b.d, 0.8);
              if (!e.E.boss) {
                e.s = Math.max(1, e.s - 2.2);
                e.stun = Math.max(e.stun, 0.8);
              }
            }
          this.emit('wash', { x: b.x, z: b.z });
          return false;
        }
        this.boom(b.x, b.z, b.r, b.d, 0.6, false);
        if (b.stun) for (const e of this.en) if (dst(e.x, e.z, b.x, b.z) < b.r) e.stun = Math.max(e.stun, e.E.boss ? 0.5 : b.stun);
        this.ignite(b.x, b.z, b.r);
        if (b.fire) this.fires.push({ x: b.x, z: b.z, r: 0.9, l: 2.6, d: 12, id: 0 });
        this.emit('boom', { x: b.x, z: b.z, r: b.r, big: b.big });
        return false;
      });
      this.eb = (this.eb || []).filter(b => {
        if (b.t > this.t) return true;
        for (const d of this.df)
          if (!(d.dead > 0) && !(d.drop > 0) && dst(d.x, d.z, b.x, b.z) < b.r) {
            d.hp -= b.d * (d.arm || 1);
            d.hitT = 0;
            if (d.hp <= 0 && !this.lucky(d)) this.fall(d);
          }
        this.emit('eboom', { x: b.x, z: b.z, r: b.r });
        return false;
      });
      this.ff = this.wx ? this.wx.W.fire : 1;
      this.oil = this.oil.filter(o => {
        o.l -= dt;
        for (const e of this.en)
          if (e.E.kind !== 'air' && dst(e.x, e.z, o.x, o.z) < o.r) {
            e.slowT = 0.3;
            e.slow = Math.max(e.slow, e.E.boss ? 0.2 : 0.45);
          }
        for (const f of this.fires) if (dst(f.x, f.z, o.x, o.z) < o.r) o.lit = 1;
        if (o.lit === 1) {
          o.lit = 2;
          o.l = 0;
          this.fires.push({ x: o.x, z: o.z, r: o.r, l: 6, d: 34 * (1 + this.wave * 0.05), id: 0 });
          this.emit('oilfire', { x: o.x, z: o.z });
        }
        return o.l > 0;
      });
      this.fires = this.fires.filter(f => {
        f.l -= dt;
        for (const e of this.en)
          if (e.E.kind !== 'air' && dst(e.x, e.z, f.x, f.z) < f.r) {
            this.hurt(e, f.d * dt * this.ff, 0.7, f.k);
            e.burn = 0.4;
            if (this.wx && this.wx.W.spread) {
              e.dot = Math.max(e.dot || 0, 0.8);
              e.dotV = Math.max(e.dotV || 0, f.d * 0.4);
            }
          }
        return f.l > 0;
      });
      if (this.crateT && this.t > this.crateT) {
        this.crateT = 0;
        const p = this.paths[Math.floor(this.R() * this.paths.length)],
          o = at(p, p.len * (0.25 + this.R() * 0.5), {}),
          c = { x: o.x, z: o.z, t: 0, got: 0 };
        this.crates.push(c);
        this.emit('drop', { c });
      }
      for (const c of this.crates) c.t += dt;
      this.crates = this.crates.filter(c => !c.got && c.t < 16);
      this.mines = this.mines.filter(m => {
        if (m.b > this.t || !this.en.some(e => e.hp > 0 && e.E.kind !== 'air' && dst(e.x, e.z, m.x, m.z) < 0.38 + e.r * 0.35)) return true;
        const S = m.t.S;
        this.boom(m.x, m.z, S.splash, S.dmg, S.pierce, false, 'mine');
        this.ignite(m.x, m.z, S.splash);
        if (m.t.sk.emine)
          for (const e of this.en)
            if (e.E.kind !== 'air' && dst(e.x, e.z, m.x, m.z) < S.splash + e.r * 0.4) e.stun = Math.max(e.stun, e.E.boss ? 0.4 : 1.5);
        this.emit('boom', { x: m.x, z: m.z, r: S.splash });
        return false;
      });
      if (this.troop && this.wave && (this.en.length || this.queue.length) && (this.troopT -= dt * (this.pk.troop ? 1.25 : 1)) <= 0) {
        this.troopT = D.TROOP.cd[this.troop];
        this.march();
      }
      this.defenders(dt);
      this.towers(dt);
      this.enemies(dt);
      if (this.L.train && this.lives <= 0) this.lives = this.life0; // gyakorlás közben nem lehet veszíteni
      if (this.lives <= 0) {
        this.over = -1;
        this.emit('lose');
      } else if (this.wave >= this.L.waves.length && !this.queue.length && !this.en.length) {
        this.over = 1;
        this.stars = this.lives >= this.life0 - 2 ? 3 : this.lives >= this.life0 / 2 ? 2 : 1;
        this.emit('win');
      }
    }
    ignite(x, z, r) {
      for (const o of this.oil) if (dst(o.x, o.z, x, z) < o.r + r * 0.5) o.lit = o.lit || 1;
    }
    defenders(dt) {
      const H = this.hero;
      H.skill -= dt;
      for (const d of this.df) {
        if (d.gone) continue;
        d.atk += dt;
        d.hitT += dt;
        d.cd -= dt;
        d.mv = 0;
        if (d.dead > 0) {
          d.dead -= dt;
          if (d.dead <= 0) {
            d.hp = d.max;
            d.foe = null;
            if (d.kind === 'gi' || d.kind === 'tank') {
              d.x = d.t.x + 0.1;
              d.z = d.t.z + 0.5;
            }
            this.emit('revive', { d });
          }
          continue;
        }
        if (d.kind === 'squad') {
          if (d.drop > 0) {
            d.drop -= dt;
            continue;
          }
          if ((d.life -= dt) <= 0) {
            d.gone = 1;
            this.emit('leave', { d });
            continue;
          }
        }
        if (d === H && H.S.regen && d.hitT <= 3) d.hp = Math.min(d.max, d.hp + d.max * 0.025 * dt);
        if (d.hitT > 3) d.hp = Math.min(d.max, d.hp + d.max * ((d.t && d.t.sk.med) || (d === H && this.hs.tough) ? 0.14 : 0.06) * dt);
        if (d.nade > 0 && d.foe && (d.nade -= dt) <= 0) {
          d.nade = 5;
          this.bombs.push({ t: this.t + 0.5, x: d.foe.x, z: d.foe.z, r: 1, d: 34 });
          this.emit('gren', { d, x: d.foe.x, z: d.foe.z });
        }
        if (d.kind === 'tank') {
          this.tankStep(d, dt);
          continue;
        }
        if (d.kind === 'sold') {
          // végigmasírozik az úton, amíg ellenségbe nem ütközik
          if ((d.life -= dt) <= 0) {
            d.gone = 1;
            this.emit('leave', { d });
            continue;
          }
          if (!d.foe && d.s > 5 && dst(d.x, d.z, d.hx, d.hz) < 0.35) {
            d.s -= d.spd * dt;
            const o = at(this.paths[d.p], d.s, {});
            d.hx = o.x - Math.sin(o.a) * d.off;
            d.hz = o.z + Math.cos(o.a) * d.off;
          }
          if (d.sub === 'smed' && (d.heal -= dt) <= 0) {
            let n = 0;
            for (const o of this.df)
              if (o !== d && !(o.dead > 0) && !(o.drop > 0) && o.hp < o.max && dst(o.x, o.z, d.x, d.z) < 2.4) {
                o.hp = Math.min(o.max, o.hp + 14 + d.lv * 4);
                n++;
                this.emit('heal', { e: o });
              }
            d.heal = n ? 2.5 : 0.5;
          }
        }
        if (d.foe && (d.foe.hp <= 0 || d.foe.gone || (d.foe.duel && d !== H))) d.foe = null;
        if (d.go) {
          if (this.walk(d, d.hx, d.hz, dt)) d.go = 0;
          continue;
        }
        if (!d.foe) {
          let b = null,
            bs = 1e9;
          const R = d.kind === 'hero' ? 1.4 : 2;
          for (const e of this.en) {
            if (e.hp <= 0 || e.s < 1.6 || !(e.E.kind === 'inf' || e.E.block)) continue;
            const rival = d.kind === 'hero' && e.E.hero,
              q = dst(e.x, e.z, d.hx, d.hz);
            if (q > (rival ? 2.8 : R) || (e.E.hero && e.duel && !rival)) continue;
            const s = rival ? -1 : q + (e.by && e.by.length ? 3 : 0);
            if (s < bs) {
              bs = s;
              b = e;
            }
          }
          if (b) d.foe = b;
        }
        const e = d.foe;
        if (e) {
          const mine = e.by ? e.by.indexOf(d) : -1;
          if (mine < 0) (e.by = e.by || []).push(d);
          const n = Math.max(0, e.by.indexOf(d)),
            side = n % 2 ? -1 : 1,
            gx = e.x + (e.a > 1.6 || e.a < -1.6 ? -1 : 1) * side * (e.r + 0.42),
            gz = e.z + (n > 1 ? 0.4 : 0) + 0.02;
          if (this.walk(d, gx, gz, dt, 0.06)) {
            d.a = e.x < d.x ? Math.PI : 0;
            if (d.cd <= 0) {
              d.cd = d.rate;
              d.atk = 0;
              this.hurt(e, d.dmg * (d.kind === 'hero' ? 1.3 : 1), 0.2);
              this.emit('melee', { d, e });
            }
          }
          continue;
        }
        if (!this.walk(d, d.hx, d.hz, dt, 0.05)) continue;
        const tg = this.pick(d.x, d.z, d.range);
        if (tg) {
          d.a = tg.x < d.x ? Math.PI : 0;
          if (d.cd <= 0) {
            d.cd = d.rate * (d.kind === 'hero' ? 1 : 1.4);
            d.atk = 0;
            if (d === H) this.heroShot(d, tg);
            else {
              this.hurt(tg, d.dmg * 0.6, 0);
              this.emit('shot', { d, e: tg });
            }
          }
        }
      }
      this.df = this.df.filter(d => !d.gone);
    }
    // tank: megállít több ellenséget, és területre lő
    tankStep(d, dt) {
      const S = d.t.S,
        sk = d.t.sk;
      d.foes = d.foes.filter(e => e.hp > 0 && !e.gone && !e.duel && dst(e.x, e.z, d.x, d.z) < e.r + 1.7);
      if (d.go) {
        d.foes = [];
        if (this.walk(d, d.hx, d.hz, dt)) d.go = 0;
        return;
      }
      if (!this.walk(d, d.hx, d.hz, dt, 0.05)) return;
      if (d.foes.length < S.blk)
        for (const e of this.en) {
          if (d.foes.length >= S.blk) break;
          if (
            e.hp <= 0 ||
            e.s < 1.6 ||
            e.E.kind === 'air' ||
            e.p === 'rw' ||
            e.E.boss ||
            e.E.hero ||
            d.foes.includes(e) ||
            (e.by && e.by.length) ||
            dst(e.x, e.z, d.x, d.z) > e.r + 1.35
          )
            continue;
          d.foes.push(e);
          (e.by = e.by || []).push(d);
        }
      const near =
        d.foes[0] ||
        this.en
          .filter(e => e.hp > 0 && e.s > 1.4 && e.E.kind !== 'air' && dst(e.x, e.z, d.x, d.z) < d.range)
          .sort((a, b) => dst(a.x, a.z, d.x, d.z) - dst(b.x, b.z, d.x, d.z))[0];
      if (near) d.a = near.x < d.x ? Math.PI : 0;
      if (near && d.cd <= 0) {
        d.cd = S.rate;
        d.atk = 0;
        this.emit('tshot', { d, e: near, r: S.splash });
        this.boom(near.x, near.z, S.splash, d.dmg, S.pierce);
      }
      if (sk.salvo && (d.sv -= dt) <= 0 && d.foes.length) {
        d.sv = 8;
        this.boom(d.x, d.z, 2.2, d.dmg * 3, 0.5);
        for (const e of this.en) if (e.E.kind !== 'air' && dst(e.x, e.z, d.x, d.z) < 2.2) e.stun = Math.max(e.stun, e.E.boss ? 0.4 : 1.1);
        this.emit('slam', { d, r: 2.2 });
      }
    }
    // Készenléti sátor: katonák indulnak az út végéről az eleje felé, útvonalanként felváltva
    march() {
      const T = D.TROOP,
        l = this.troop;
      for (let j = 0; j < T.n[l]; j++) {
        const no = (this.troopN = (this.troopN || 0) + 1),
          p = no % this.L.paths.length,
          P = this.paths[p],
          s = P.len - 3.4 + j * 0.55,
          sub = l >= T.storm && no % 4 === 0 ? 'roham' : l >= T.med && no % 5 === 0 ? 'smed' : '',
          f = sub === 'roham' ? 1.6 : 1,
          o = at(P, s, {}),
          m = this.mk('sold', o.x, o.z, { hp: T.hp[l] * f, dmg: T.dmg[l] * (sub === 'smed' ? 0.6 : f), rate: 0.95, range: 2, spd: 1.25 });
        Object.assign(m, { sub, p, s, off: [-0.35, 0.3, 0][no % 3], life: 60, heal: 2, lv: l > 3 ? 4 : l, j: no % 3 });
        m.hx = o.x;
        m.hz = o.z;
      }
      const e = at(this.paths[0], this.paths[0].len - 3.2, {});
      this.emit('march', { x: e.x, z: e.z });
    }
    heroShot(d, e) {
      const S = d.S;
      let q = d.dmg;
      if (S.crit && this.R() < S.crit) {
        q *= 2;
        this.emit('crit', { e });
      }
      this.emit('shot', { d, e });
      this.hurt(e, q, 0.35);
      if (S.splash) {
        const x = e.x,
          z = e.z;
        for (const o of this.en) if (o !== e && o.hp > 0 && dst(o.x, o.z, x, z) < S.splash) this.hurt(o, q * 0.6, 0.35);
        this.emit('boom', { x, z, r: S.splash * 0.8, y: e.E.kind === 'air' ? 1.4 : 0.2 });
      }
      if (S.burn) {
        e.dot = 2.5;
        e.dotV = Math.max(e.dotV || 0, S.burn);
      }
      if (S.chain) this.chain(d.x, d.z, e, q * 0.7, S.chain, 0.35, 0.7, d);
    }
    chain(x, z, e, dmg, n, pierce, fall, src) {
      const hit = new Set([e]);
      let a = e,
        pts = [
          [x, z, src && src.S ? 1.35 : 0.5],
          [e.x, e.z, e.E.kind === 'air' ? 1.5 : 0.4]
        ];
      for (let i = 0; i < n; i++) {
        let b = null,
          bd = 2.5;
        for (const o of this.en) {
          const q = dst(o.x, o.z, a.x, a.z) - o.r * 0.3;
          if (o.hp > 0 && !o.gone && !hit.has(o) && o.s > 1 && q < bd) {
            bd = q;
            b = o;
          }
        }
        if (!b) break;
        hit.add(b);
        dmg *= fall;
        this.hurt(b, dmg, pierce, src && src.k);
        if (b.E.kind === 'veh') b.stun = Math.max(b.stun, b.E.boss ? 0.1 : 0.3);
        pts.push([b.x, b.z, b.E.kind === 'air' ? 1.5 : 0.4]);
        a = b;
      }
      this.emit('arc', { pts, src });
    }
    walk(d, x, z, dt, tol) {
      const dx = x - d.x,
        dz = z - d.z,
        q = hyp(dx, dz),
        st = d.spd * dt;
      if (q <= Math.max(st, tol || 0)) {
        if (!tol) {
          d.x = x;
          d.z = z;
        }
        return true;
      }
      d.x += (dx / q) * st;
      d.z += (dz / q) * st;
      if (Math.abs(dx) > 0.04) d.a = dx < 0 ? Math.PI : 0;
      d.mv = 1;
      return false;
    }
    towers(dt) {
      const W = this.wx && this.wx.W,
        rf = W ? W.range : 1,
        fogr = W && W.radar ? this.tw.filter(t => t.k === 'radar') : null,
        RG = t => t.S.range * (rf < 1 && fogr && fogr.some(r => r === t || dst(r.x, r.z, t.x, t.z) < r.S.range) ? 1 : rf);
      for (const t of this.tw)
        if (t.life && (t.life -= dt) <= 0) {
          t.dead = 1;
          this.emit('miniOff', { t });
        }
      if (this.tw.some(t => t.dead)) this.tw = this.tw.filter(t => !t.dead);
      for (const e of this.en) {
        for (const q of ['melt', 'frz', 'tag']) if (e[q] > 0) e[q] -= dt;
        if (e.dot > 0) {
          e.dot -= dt;
          e.burn = 0.3;
          this.hurt(e, e.dotV * dt * this.ff, 0.8);
          if (W && W.spread && !(e.spT > this.t)) {
            // szélvihar: a láng átkap egy szomszédra; akit így ért el, azt 4 mp-ig nem gyújtja újra
            const o = this.en.find(o => o !== e && o.hp > 0 && o.s > 1 && o.E.kind !== 'air' && !(o.dot > 0) && !(o.wsT > this.t) && dst(o.x, o.z, e.x, e.z) < 1.2);
            e.spT = this.t + 0.6;
            if (o) {
              o.dot = 1.8;
              o.dotV = Math.max(o.dotV || 0, e.dotV * 0.7);
              o.wsT = this.t + 4;
              this.emit('spread', { e, o });
            }
          }
        }
      }
      for (const e of this.en) {
        if (e.mark > 0) e.mark -= dt;
        else e.markV = 0;
        if (e.slowT > 0) e.slowT -= dt;
        else e.slow = 0;
        if (e.chT > 0) {
          e.chT -= dt;
          e.slow = Math.max(e.slow, e.chV);
          e.slowT = Math.max(e.slowT, 0.1);
        }
      }
      for (const t of this.tw) {
        if (t.off > 0) {
          t.off -= dt;
          if (t.ice > 0 && t.off <= 0) this.melt(t);
          continue;
        }
        const S = t.S;
        t.cd -= dt;
        t.T -= dt;
        if (t.over > 0) t.over -= dt;
        if (t.chg > 0) t.chg -= dt;
        if (t.k === 'mine') {
          if (t.cd <= 0) {
            t.cd = 0.5;
            if (this.mines.filter(m => m.t === t).length < S.cap && (this.en.length || this.queue.length))
              for (let q = 0; q < 14; q++) {
                const P = this.paths[Math.floor(this.R() * this.paths.length)],
                  o = at(P, 3 + this.R() * (P.len - 7), {}),
                  f = (this.R() - 0.5) * 1.1,
                  x = o.x - Math.sin(o.a) * f,
                  z = o.z + Math.cos(o.a) * f;
                if (dst(x, z, t.x, t.z) > RG(t) || this.mines.some(m => dst(m.x, m.z, x, z) < 0.65)) continue;
                const m = { x, z, t, b: this.t + 0.9 };
                this.mines.push(m);
                t.cd = S.rate;
                t.a = Math.atan2((z - t.z) * KZ, x - t.x);
                this.emit('mlay', { t, m });
                break;
              }
          }
        } else if (t.k === 'gun' || t.k === 'rocket') {
          const tg = this.pick(
            t.x,
            t.z,
            RG(t),
            t.pri === 1 ? e => e.hp : t.pri === 2 ? e => -e.hp : t.k === 'rocket' ? e => e.E.armor * 0.6 + e.s / this.paths[e.p].len : null
          );
          t.tg = tg;
          if (t.sk.over && t.T <= 0 && tg) {
            t.T = 9;
            t.over = 3;
            this.emit('over', { t });
          }
          if (tg) {
            const w = Math.atan2((tg.z - t.z) * KZ, tg.x - t.x);
            let d = Math.atan2(Math.sin(w - t.a), Math.cos(w - t.a));
            t.a += Math.max(-8 * dt, Math.min(8 * dt, d));
            if (t.cd <= 0 && Math.abs(d) < 0.4) {
              t.cd = S.rate / (t.over > 0 ? 2 : 1);
              if (t.k === 'gun') {
                this.hurt(tg, S.dmg, S.pierce, 'gun');
                this.emit('gun', { t, e: tg });
              } else {
                this.sh.push({
                  id: this.id++,
                  x: t.x,
                  z: t.z,
                  e: tg,
                  tx: tg.x,
                  tz: tg.z,
                  t: 0,
                  dur: 0.4 + dst(tg.x, tg.z, t.x, t.z) * 0.085,
                  mx: W && W.miss ? (this.R() - 0.5) * 1.5 : 0,
                  mz: W && W.miss ? (this.R() - 0.5) * 1 : 0,
                  d: S.dmg,
                  S,
                  sk: t.sk,
                  a: t.a
                });
                this.emit('launch', { t });
              }
            }
          }
        } else if (t.k === 'flame') {
          const tg = this.pick(
              t.x,
              t.z,
              RG(t),
              t.pri === 1 ? e => (e.E.kind === 'air' ? -1e8 : e.hp) : e => (e.E.kind === 'air' ? -1e8 : e.s / this.paths[e.p].len)
            ),
            ok = tg && tg.E.kind !== 'air';
          t.tg = ok ? tg : null;
          t.on = Math.max(0, (t.on || 0) - dt * 4);
          if (ok) {
            const w = Math.atan2((tg.z - t.z) * KZ, tg.x - t.x),
              d = Math.atan2(Math.sin(w - t.a), Math.cos(w - t.a));
            t.a += Math.max(-6 * dt, Math.min(6 * dt, d));
            if (Math.abs(d) < 0.5) {
              t.on = Math.min(1, t.on + dt * 9);
              if (t.cd <= 0) {
                t.cd = 0.12 * S.rmul;
                const R0 = RG(t) + 0.3;
                for (const e of this.en) {
                  if (e.hp <= 0 || e.E.kind === 'air') continue;
                  const q = dst(e.x, e.z, t.x, t.z);
                  if (q > R0 + e.r * 0.4) continue;
                  const v = Math.atan2((e.z - t.z) * KZ, e.x - t.x) - t.a;
                  if (Math.abs(Math.atan2(Math.sin(v), Math.cos(v))) > D.TOWERS.flame.arc + 0.25 / Math.max(0.5, q)) continue;
                  if (t.sk.melt) e.melt = 0.5;
                  this.hurt(e, S.dmg * 0.12 * this.ff, S.pierce, 'flame');
                  e.dot = 2;
                  e.dotV = Math.max(e.dotV || 0, S.burn * D.vsOf('flame', e.E));
                  e.burn = 0.4;
                }
                this.ignite(tg.x, tg.z, 0.5);
                this.emit('flame', { t });
                const Q = D.TOWERS.flame.trail;
                if (!(t.tr > this.t)) {
                  t.tr = this.t + Q.every;
                  this.fires.push({ x: tg.x, z: tg.z, r: Q.r, l: Q.l, d: S.burn * Q.k, id: t.id, k: 'flame' });
                }
                if (t.sk.napalm && t.T <= 0) {
                  t.T = 2.4;
                  this.fires.push({ x: tg.x, z: tg.z, r: 1, l: 4, d: S.dmg * 0.5, id: t.id, k: 'flame' });
                }
              }
            }
          }
        } else if (t.k === 'cryo') {
          const tg = this.pick(
            t.x,
            t.z,
            RG(t),
            t.pri === 1 ? e => e.hp : e => e.s / this.paths[e.p].len - (e.frz > 0 ? 1 : 0) - (e.slow > 0.3 ? 0.3 : 0)
          );
          t.tg = tg;
          if (tg) {
            const w = Math.atan2((tg.z - t.z) * KZ, tg.x - t.x),
              d = Math.atan2(Math.sin(w - t.a), Math.cos(w - t.a));
            t.a += Math.max(-7 * dt, Math.min(7 * dt, d));
            if (t.cd <= 0 && Math.abs(d) < 0.4) {
              t.cd = S.rate;
              t.n = (t.n || 0) + 1;
              this.sh.push({
                id: this.id++,
                ice: 1,
                fz: t.n % D.TOWERS.cryo.every === 0,
                x: t.x,
                z: t.z,
                e: tg,
                tx: tg.x,
                tz: tg.z,
                t: 0,
                dur: 0.3 + dst(tg.x, tg.z, t.x, t.z) * 0.06,
                d: S.dmg,
                S,
                sk: t.sk,
                a: t.a
              });
              this.emit('ice', { t });
            }
          }
        } else if (t.k === 'tesla') {
          const tg = this.pick(t.x, t.z, RG(t), t.pri === 1 ? e => e.hp : t.pri === 2 ? e => -e.hp : null);
          t.tg = tg;
          if (tg && t.cd <= 0) {
            t.cd = S.rate / (t.chg > 0 ? 2 : 1);
            this.hurt(tg, S.dmg, S.pierce, 'tesla');
            if (tg.E.kind === 'veh') tg.stun = Math.max(tg.stun, tg.E.boss ? 0.15 : 0.4);
            this.chain(t.x, t.z, tg, S.dmg, S.chain - 1 + ((W && W.chain) || 0), S.pierce, t.sk.keep ? 1 : 0.8, t);
          }
          if (t.sk.storm && t.T <= 0 && tg) {
            t.T = 9;
            const hit = this.en.filter(e => e.hp > 0 && e.s > 1 && dst(e.x, e.z, t.x, t.z) < RG(t));
            for (const e of hit) {
              this.hurt(e, S.dmg * 1.1, S.pierce, 'tesla');
              this.emit('arc', {
                pts: [
                  [t.x, t.z, 1.35],
                  [e.x, e.z, e.E.kind === 'air' ? 1.5 : 0.4]
                ],
                src: t
              });
            }
            this.emit('pulse', { t });
          }
        } else if (t.k === 'rail') {
          const tg = this.pick(
            t.x,
            t.z,
            RG(t),
            t.pri === 2 ? e => -e.hp : t.pri === 1 ? e => e.hp : e => e.s / this.paths[e.p].len + e.E.armor * 0.5
          );
          t.tg = tg;
          if (tg) {
            const w = Math.atan2((tg.z - t.z) * KZ, tg.x - t.x),
              d = Math.atan2(Math.sin(w - t.a), Math.cos(w - t.a));
            t.a += Math.max(-3.4 * dt, Math.min(3.4 * dt, d));
            if (t.cd <= 0 && Math.abs(d) < 0.12) {
              t.cd = S.rate;
              t.n = (t.n || 0) + 1;
              const big = t.sk.dbl && t.n % 3 === 0,
                L0 = RG(t) + 1.5,
                cx = Math.cos(w),
                cz = Math.sin(w);
              for (const e of this.en) {
                if (e.hp <= 0 || e.s < 1) continue;
                const dx = e.x - t.x,
                  dz = (e.z - t.z) * KZ,
                  u = dx * cx + dz * cz;
                if (u < 0 || u > L0 || Math.abs(dx * cz - dz * cx) > 0.5 + e.r * 0.6) continue;
                if (t.sk.tag) e.tag = 4;
                this.hurt(e, S.dmg * (big ? 2 : 1), S.pierce, 'rail');
              }
              this.emit('rail', { t, x: t.x + cx * L0, z: t.z + (cz * L0) / KZ, big });
            }
          }
        } else if (t.k === 'sat') {
          if (t.cd <= 0) {
            const n = t.sk.twin ? 2 : 1,
              used = [];
            for (let j = 0; j < n; j++) {
              const tg = this.pick(t.x, t.z, RG(t), e =>
                used.includes(e)
                  ? -1e8
                  : t.pri === 1
                    ? e.hp
                    : this.en.reduce((q, o) => q + (o.E.kind !== 'air' && dst(o.x, o.z, e.x, e.z) < 1.6 ? 1 : 0), 0) +
                      e.s / this.paths[e.p].len
              );
              if (!tg || used.includes(tg)) break;
              used.push(tg);
              this.beams.push({
                t,
                p: tg.p,
                s: tg.s + 1,
                l: S.beam,
                m: S.beam,
                r: S.splash,
                d: S.dmg,
                x: tg.x,
                z: tg.z,
                fire: t.sk.scorch,
                ft: 0
              });
              this.emit('beam', { t });
            }
            if (used.length) {
              t.cd = S.rate;
            }
          }
        } else if (t.k === 'radar') {
          t.a += dt * 0.9;
          for (const e of this.en)
            if (dst(e.x, e.z, t.x, t.z) < RG(t) + e.r * 0.4) {
              e.mark = 0.3;
              e.markV = Math.max(e.markV, S.mark);
              e.slowT = 0.3;
              e.slow = Math.max(e.slow, S.slow * (e.E.boss ? 0.5 : 1));
            }
          if (t.T <= 0 && this.pick(t.x, t.z, RG(t))) {
            t.T = 7;
            if (t.sk.emp) {
              for (const e of this.en)
                if (e.E.kind !== 'inf' && dst(e.x, e.z, t.x, t.z) < RG(t)) e.stun = Math.max(e.stun, e.E.boss ? 0.5 : 1.4);
              this.emit('pulse', { t });
            }
            if (t.sk.arty) {
              const e = this.pick(t.x, t.z, RG(t), e => (e.E.kind === 'air' ? -1 : e.hp));
              if (e) {
                this.bombs.push({ t: this.t + 0.9, x: e.x + (e.mv ? Math.cos(e.a) * e.E.spd * 0.6 : 0), z: e.z, r: 1.4, d: 150, big: 1 });
                this.emit('arty', { x: e.x, z: e.z });
              }
            }
          }
        } else if (t.k === 'bar') {
          for (const m of t.men) if (m.hp <= 0 && !(m.dead > 0)) m.dead = D.TOWERS.bar.respawn * (t.sk.med ? 0.6 : 1);
          if (t.sk.gren && t.T <= 0) {
            const m = t.men.find(m => !m.dead && m.foe) || t.men.find(m => m.dead <= 0),
              e = m && this.pick(m.x, m.z, 2.8, e => (e.E.kind === 'air' ? -1 : e.hp));
            if (e && e.E.kind !== 'air') {
              t.T = 8;
              this.bombs.push({ t: this.t + 0.5, x: e.x, z: e.z, r: 1.1, d: 48 });
              this.emit('gren', { d: m, x: e.x, z: e.z });
            }
          }
        }
      }
      for (const d of this.dr) {
        const t = d.t,
          S = t.S;
        d.cd -= dt;
        d.bm -= dt;
        if (!d.tg || d.tg.hp <= 0 || d.tg.gone || dst(d.tg.x, d.tg.z, t.x, t.z) > RG(t) + 0.6)
          d.tg =
            t.off > 0
              ? null
              : this.pick(
                  t.x,
                  t.z,
                  RG(t),
                  t.pri === 1
                    ? e => e.hp
                    : t.pri === 2
                      ? e => -e.hp
                      : e => (e.E.kind === 'air' ? 0.4 : 0) + e.s / this.paths[e.p].len + ((e.id * 7 + d.i * 3) % 5) * 0.05
                );
        let gx,
          gz,
          gy = 1.9;
        const nn = Math.max(1, S.n || 1),
          ph = this.t * 0.9 + (d.i / nn) * Math.PI * 2 + t.id,
          rr = 1 + Math.max(0, nn - 3) * 0.16;
        if (d.tg) {
          gx = d.tg.x + Math.cos(ph) * 1.4 * rr;
          gz = d.tg.z + Math.sin(ph) * 0.9 * rr;
        } else {
          gx = t.x + Math.cos(ph) * 0.95 * rr;
          gz = t.z + Math.sin(ph) * 0.62 * rr;
          gy = 1.35;
        }
        const k = 1 - Math.exp((W && W.miss ? -1.7 : -2.6) * dt);
        d.vx = ((gx - d.x) * k) / dt;
        d.x += (gx - d.x) * k;
        d.z += (gz - d.z) * k;
        d.y += (gy + Math.sin(this.t * 3 + d.i) * 0.1 - d.y) * k;
        if (d.tg) {
          d.a = d.tg.x < d.x ? Math.PI : 0;
          if (d.cd <= 0 && dst(d.tg.x, d.tg.z, d.x, d.z) < 2.6) {
            d.cd = S.rate;
            this.hurt(d.tg, S.dmg, S.pierce, 'dock');
            this.emit('dshot', { d, e: d.tg });
          }
          if (t.sk.bomb && d.bm <= 0 && d.tg.E.kind !== 'air') {
            d.bm = 6;
            this.bombs.push({ t: this.t + 0.4, x: d.tg.x, z: d.tg.z, r: 1, d: 40 });
            this.emit('dbomb', { d, x: d.tg.x, z: d.tg.z });
          }
        }
      }
      for (let i = 0; i < this.dr.length; i++)
        for (let j = 0; j < i; j++) {
          const a = this.dr[i],
            b = this.dr[j],
            x = a.x - b.x || 0.01,
            z = a.z - b.z || 0.01,
            q = Math.hypot(x, z * 1.3);
          if (q < 0.82) {
            const m = ((0.82 - q) / q) * Math.min(1, dt * 16) * 0.5;
            a.x += x * m;
            a.z += z * m;
            b.x -= x * m;
            b.z -= z * m;
          }
        } // a drónok ne lógjanak egymásba
      this.beams = this.beams.filter(b => {
        b.l -= dt;
        let tg = null,
          bd = 1e9;
        for (const e of this.en) {
          if (e.hp <= 0 || e.s < 1 || dst(e.x, e.z, b.t.x, b.t.z) > b.t.S.range + 1.5) continue;
          const q = dst(e.x, e.z, b.x, b.z);
          if (q < bd) {
            bd = q;
            tg = e;
          }
        }
        if (tg) {
          const q = Math.max(0.01, bd),
            st = Math.min(1, (2.1 * dt) / q);
          b.x += (tg.x - b.x) * st;
          b.z += (tg.z - b.z) * st;
        }
        for (const e of this.en)
          if (dst(e.x, e.z, b.x, b.z) < b.r + e.r * 0.4) {
            this.hurt(e, b.d * dt, 0.7, 'sat');
            e.burn = 0.3;
          }
        this.ignite(b.x, b.z, 0.4);
        if (b.fire && (b.ft -= dt) <= 0) {
          b.ft = 0.45;
          this.fires.push({ x: b.x, z: b.z, r: 0.8, l: 3, d: b.d * 0.16, id: b.t.id });
        }
        return b.l > 0;
      });
      this.sh = this.sh.filter(s => {
        s.t += dt;
        if (s.e.hp > 0 && !s.e.gone) {
          s.tx = s.e.x;
          s.tz = s.e.z;
        }
        if (s.t < s.dur) return true;
        s.tx += s.mx || 0;
        s.tz += s.mz || 0;
        this.ignite(s.tx, s.tz, 0.6);
        const air = s.e.E.kind === 'air';
        if (s.ice) {
          const cr = (W && W.cryo) || 1;
          for (const e of this.en)
            if (e.hp > 0 && dst(e.x, e.z, s.tx, s.tz) - e.r * 0.4 < s.S.splash) {
              e.shat = s.sk.shatter;
              this.hurt(e, s.d * cr, s.S.pierce);
              if (e.E.cold) continue;
              const T = D.TOWERS.cryo;
              e.chT = T.chill;
              e.chV = Math.min(0.75, s.S.slow * cr) * (e.E.boss ? 0.45 : 1);
              if (s.fz && !e.E.boss) {
                e.frz = T.freeze * (s.sk.deep ? 2 : 1);
                e.stun = Math.max(e.stun, e.frz);
              }
            }
          this.emit('frost', { x: s.tx, z: s.tz, r: s.S.splash, y: air ? 1.5 : 0, fz: s.fz });
          return false;
        }
        this.boom(s.tx, s.tz, s.S.splash, s.d, s.S.pierce, true, 'rocket');
        if (s.sk.fire && !air) this.fires.push({ x: s.tx, z: s.tz, r: s.S.splash * 0.8, l: 3, d: s.d * 0.12, id: s.id });
        if (s.sk.clus && !air)
          for (let i = 0; i < 3; i++)
            this.bombs.push({
              t: this.t + 0.18 + i * 0.1,
              x: s.tx + (this.R() - 0.5) * 2.4,
              z: s.tz + (this.R() - 0.5) * 1.5,
              r: 0.85,
              d: s.d * 0.3
            });
        this.emit('boom', { x: s.tx, z: s.tz, r: s.S.splash, y: air ? 1.6 : 0, id: s.id, big: s.S.splash > 1.6 });
        return false;
      });
    }
    enemies(dt) {
      const V = this.en.find(e => e.E.hero && e.hp > 0);
      for (const e of this.en) if (e.shd > 0) e.shd -= dt;
      for (const g of this.en)
        if (g.E.aura && g.hp > 0 && !(g.stun > 0))
          for (const o of this.en) if (!o.E.aura && dst(o.x, o.z, g.x, g.z) < g.E.aura) o.shd = 0.2;
      for (const e of this.en) {
        if (e.hp <= 0) continue;
        e.hit += dt;
        e.atk += dt;
        e.cd -= dt;
        e.mv = 0;
        e.foe = null;
        if (e.burn > 0) e.burn -= dt;
        if (e.by) e.by = e.by.filter(d => (d.foe === e || (d.foes && d.foes.includes(e))) && !(d.dead > 0) && !d.gone);
        if (e.stun > 0) {
          e.stun -= dt;
          continue;
        }
        if (e.E.hero) this.duel(e, dt);
        if (e.gone) continue;
        const E = e.E;
        if (e.k === 'medic' && (e.heal -= dt) <= 0) {
          let n = 0;
          for (const o of this.en)
            if (o !== e && o.hp > 0 && o.hp < o.max && o.E.kind === 'inf' && dst(o.x, o.z, e.x, e.z) < 2.4) {
              o.hp = Math.min(o.max, o.hp + 28);
              n++;
              this.emit('heal', { e: o });
            }
          e.heal = n ? 3 : 0.5;
          if (n) e.atk = 0;
        }
        if (e.k === 'mortar' && (e.lob = (e.lob === undefined ? 2 : e.lob) - dt) <= 0) {
          let b = null,
            bd = 5.4;
          for (const d of this.df) {
            const q = dst(d.x, d.z, e.x, e.z);
            if (!(d.dead > 0) && !d.mv && q < bd && q > 1.2) {
              bd = q;
              b = d;
            }
          }
          e.lob = b ? 4.5 : 0.6;
          if (b) {
            e.atk = 0;
            e.halt = 0.8;
            this.eb.push({ t: this.t + 1.1, x: b.x, z: b.z, r: 1.1, d: 26 });
            this.emit('lob', { e, x: b.x, z: b.z });
          }
        }
        if (e.k === 'bomber') {
          let b = null;
          for (const d of this.df)
            if (!(d.dead > 0) && !(d.drop > 0) && dst(d.x, d.z, e.x, e.z) < 0.75) {
              b = d;
              break;
            }
          if (b) {
            e.hp = 0;
            e.pay = E.bounty;
            for (const d of this.df)
              if (!(d.dead > 0) && !(d.drop > 0) && dst(d.x, d.z, e.x, e.z) < 1.3) {
                d.hp -= E.dmg * (d.arm || 1);
                d.hitT = 0;
                if (d.hp <= 0 && !this.lucky(d)) this.fall(d);
              }
            this.cash += E.bounty;
            this.kills++;
            this.emit('die', { e, bang: 1 });
            this.emit('eboom', { x: e.x, z: e.z, r: 1.3 });
            continue;
          }
        }
        if (e.k === 'sniper' && (e.lob = (e.lob === undefined ? 1.5 : e.lob) - dt) <= 0) {
          let b = null,
            bd = 6.5;
          for (const d of this.df) {
            const q = dst(d.x, d.z, e.x, e.z) - (d === this.hero ? 2 : 0);
            if (!(d.dead > 0) && !(d.drop > 0) && q < bd) {
              bd = q;
              b = d;
            }
          }
          e.lob = b ? 3.6 : 0.6;
          if (b && dst(b.x, b.z, e.x, e.z) > 1.2) {
            e.halt = 0.9;
            e.atk = 0;
            e.foe = b;
            b.hp -= E.dmg * (b.arm || 1);
            b.hitT = 0;
            this.emit('esnipe', { e, d: b });
            if (b.hp <= 0 && !this.lucky(b)) this.fall(b);
          }
        }
        if (e.halt > 0) {
          e.halt -= dt;
          continue;
        }
        if (e.wait > 0) {
          e.wait -= dt;
          continue;
        }
        if (E.drops && (e.dt2 = (e.dt2 === undefined ? 7 : e.dt2) - dt) <= 0) {
          e.dt2 = 13;
          for (let i = 0; i < 2; i++) {
            const m = this.spawn(Array.isArray(E.drops) ? E.drops[i % E.drops.length] : E.drops, e.p, i);
            m.s = Math.max(1, e.s + (i ? 0.5 : -0.3));
            m.max = m.hp *= 0.8;
            m.stun = 0.6;
            m.para = m.E.kind === 'inf' ? 0.6 : 0;
            this.pos(m);
          }
          this.emit('para', { e });
        }
        const con = e.by && e.by.find(d => dst(d.x, d.z, e.x, e.z) < e.r + (d.kind === 'tank' ? 1.6 : 1.15));
        let foe = con;
        if (con && E.hop && !e.hopd) {
          e.hopd = 1;
          const x = e.x,
            z = e.z;
          for (const d of e.by)
            if (d.foes) d.foes = d.foes.filter(o => o !== e);
            else if (d.foe === e) d.foe = null;
          e.by = [];
          e.s += 2.4;
          this.pos(e);
          this.emit('hop', { e, x, z });
          continue;
        }
        if (con && E.stomp && (e.stp = (e.stp === undefined ? E.stomp.cd * 0.5 : e.stp) - dt) <= 0) {
          e.stp = E.stomp.cd;
          e.atk = 0;
          for (const d of this.df)
            if (!(d.dead > 0) && !(d.drop > 0) && dst(d.x, d.z, e.x, e.z) < E.stomp.r) {
              d.hp -= E.stomp.d * (d.arm || 1);
              d.hitT = 0;
              if (d.hp <= 0 && !this.lucky(d)) this.fall(d);
            }
          this.emit('stomp', { e, r: E.stomp.r });
        }
        if (!foe && !(E.kind === 'inf' || E.block) && E.dmg)
          for (const d of this.df)
            if (
              !(d.dead > 0) &&
              !(d.drop > 0) &&
              dst(d.x, d.z, e.x, e.z) < (e.k === 'jeep' ? 1.1 : e.k === 'heli' ? 2.8 : e.k === 'raider' ? 2.3 : 3.6)
            ) {
              foe = d;
              break;
            }
        if (foe) {
          e.foe = foe;
          if (e.cd <= 0 && !(e.wind > 0)) {
            e.cd = E.kind === 'inf' ? 1 : e.k === 'tank' ? 2.4 : e.k === 'heli' || e.k === 'raider' ? 0.8 : 1.1;
            e.atk = 0;
            foe.hp -= E.dmg * (foe.arm || 1);
            foe.hitT = 0;
            this.emit(con ? 'ehit' : 'eshot', { e, d: foe, big: e.k === 'tank' || (E.boss && !E.hero) });
            if (foe.hp <= 0 && !this.lucky(foe)) this.fall(foe);
          }
        }
        if (E.frost) this.bossIce(e, dt);
        if (E.boss && !E.hero) {
          e.bt = (e.bt === undefined ? 5 : e.bt) - dt;
          if (e.bt <= 0) {
            e.bt = 9;
            for (let j = 0; j < (E.salvo || 1); j++) {
              let b = null,
                bd = 6.5;
              for (const t of this.tw) {
                const q = dst(t.x, t.z, e.x, e.z);
                if (t.off <= 0 && q < bd) {
                  bd = q;
                  b = t;
                }
              }
              if (b) {
                b.off = 4;
                this.emit('bossfire', { e, t: b });
              }
            }
          }
        }
        if (con) continue;
        e.mv = 1;
        e.s +=
          E.spd *
          (this.wx ? this.wx.W[E.kind] || this.wx.W.spd : 1) *
          (1 - e.slow) *
          (E.kind === 'inf' && !E.hero && V && dst(V.x, V.z, e.x, e.z) < 3.4 ? 1 + D.DUEL.aura : 1) *
          (E.rage && e.hp < e.max * 0.5 ? E.rage : 1) *
          (e.fast || 1) *
          (this.rushT > 0 && !E.boss ? D.SURP.rush.spd : 1) *
          (e.p === 'rw' ? 0.45 + (1.6 * e.s) / this.paths.rw.len : 1) *
          dt;
        this.pos(e);
        if (e.p === 'rw') {
          if (e.s >= this.paths.rw.len - 1) {
            e.gone = 1;
            this.takeoff(e);
          }
        } else if (e.p === 'sky') {
          const L0 = this.paths.sky.len;
          if (!e.drp && e.s > L0 * 0.42) {
            e.drp = 1;
            this.airdrop(e);
          }
          if (e.s >= L0 - 1) {
            // az utolsó hullámban még egy kört fordul
            if (this.lastWave() && !e.pass && this.esc >= D.SKYDROP.two) {
              e.pass = 1;
              e.s = 0;
              e.drp = 0;
              this.pos(e);
            } else e.gone = 1;
          }
        } else if (e.s >= this.paths[e.p].len - 2.6) {
          e.gone = 1;
          if (e.gold) this.emit('thiefoff', { e });
          else {
            this.lives = Math.max(0, this.lives - E.lives);
            this.emit('leak', { e });
          }
        }
      }
      this.en = this.en.filter(e => e.hp > 0 && !e.gone);
    }
    // a lánctalpas erőd fagyasztó hulláma, és az erősítés, amit adott életerőnél hív
    bossIce(e, dt) {
      const F = e.E.frost;
      e.ph = e.ph || 0;
      if (e.ph < e.E.phase.length && e.hp < e.max * e.E.phase[e.ph]) {
        let i = 0;
        for (const [k, n] of e.E.call[e.ph]) for (let j = 0; j < n; j++) this.queue.push({ t: this.t + 0.8 + i++ * 0.5, k, p: j % this.paths.length, i: j });
        this.queue.sort((a, b) => a.t - b.t);
        e.ph++;
        e.ft = 0;
        e.big2 = 1;
        this.emit('phase', { e, n: e.ph });
      }
      e.ft = (e.ft === undefined ? 6 : e.ft) - dt;
      if (e.ft > 0) return;
      e.ft = F.cd;
      const l = [];
      for (let i = 0; i < F.n * (e.big2 ? 2 : 1); i++) {
        const t = this.freeze(F.sec, e.x, e.z, F.r);
        if (t) l.push(t);
      }
      if (l.length) this.emit('frostwave', { e, l, r: F.r, big: e.big2 });
      else e.ft = 2; // nincs a közelben torony: hamar újra próbálja
      e.big2 = 0;
    }
    lucky(d) {
      if (d !== this.hero || !this.save1) return false;
      this.save1 = 0;
      d.hp = d.max * 0.3;
      this.emit('lucky', { d });
      return true;
    }
    fall(d) {
      d.hp = 0;
      d.foe = null;
      this.emit('fall', { d });
      if (d.kind === 'hero') {
        d.dead = this.hs.tough > 1 ? 10 : 15;
        d.deadM = d.dead;
        d.go = 0;
      } else if (d.kind === 'gi' || d.kind === 'tank') d.dead = D.TOWERS[d.t.k].respawn * (d.t.sk.med ? 0.6 : 1);
      else d.gone = 1;
    }
  }
  root.S = { Battle, smooth, at, dst, KZ };
})(typeof window === 'undefined' ? module.exports : window);
