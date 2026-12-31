// ===== KÉPGENERÁTORRAL KÉSZÜLT SPRITE-OK =====
'use strict';
const AI = { on: 0, img: null };
AI.load = () =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = async () => {
      try {
        await i.decode();
      } catch (e) {}
      AI.img = i;
      AI.on = 1;
      ok();
    };
    i.onerror = no;
    i.src = 'kepek/ai1.webp';
  });
// átfestés: olajzöld részek a toronyfestés színére, piros kendő más színre (darabonként egyszer számolja ki)
const AIRC = new Map(),
  AIOL = /^(gun|rk|bar|gar|tnk|wrk)/;
AI.pn = AI.rc = null;
AI.ok = () => AI.on && G2.on;
function aiTint(n, col, red) {
  const id = n + col,
    h = AIRC.get(id);
  if (h) return h;
  const f = AIA.f[n],
    c = document.createElement('canvas');
  c.width = f[2];
  c.height = f[3];
  const q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(AI.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  let im;
  try {
    im = q.getImageData(0, 0, f[2], f[3]);
  } catch (e) {
    return c;
  }
  const d = im.data,
    C = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      g = d[i + 1],
      b = d[i + 2];
    if (!d[i + 3]) continue;
    let l;
    if (red) {
      if (!(r > 80 && r > g * 1.75 && r > b * 1.5)) continue;
      l = r / 205;
    } else {
      if (!(g >= r * 0.93 && g > b * 1.2 && g - b > 14)) continue;
      l = (r * 0.3 + g * 0.59 + b * 0.11) / 96;
    }
    for (let k = 0; k < 3; k++) d[i + k] = l <= 1 ? C[k] * l : Math.min(255, C[k] + (255 - C[k]) * Math.min(1, (l - 1) * 0.55));
  }
  q.putImageData(im, 0, 0);
  if (AIRC.size > 90) AIRC.clear();
  AIRC.set(id, c);
  return c;
}
// egy darab kirajzolása: (px,py) a darab saját képpontjában a forgáspont, ez kerül az (x,y) helyre
function aiPart(q, n, x, y, r, px, py, k) {
  const f = AIA.f[n],
    c = AI.rc ? aiTint(n, AI.rc, 1) : AI.pn && AIOL.test(n) ? aiTint(n, AI.pn, 0) : null;
  q.save();
  q.translate(x, y);
  if (r) q.rotate(r);
  q.scale(k, k);
  q.imageSmoothingQuality = 'high';
  c ? q.drawImage(c, f[4] - px, f[5] - py) : q.drawImage(AI.img, f[0], f[1], f[2], f[3], f[4] - px, f[5] - py, f[2], f[3]);
  q.restore();
}
// zsoldos bábu: a méretek a félbekicsinyített lap képpontjai, K: képpont -> pályaegység/100
const AK = 0.315;
function aiMerc(p) {
  const q = DR.g,
    wk = p.w !== undefined && p.w !== null,
    w = p.w || 0,
    A = p.a || 0,
    hit = DR.recoil(A, p.m);
  q.save();
  if (p.d !== undefined) {
    const [x, y, r, k] = DR.fall(p.d);
    q.translate(x, y);
    q.scale(1, k);
    q.rotate(r);
    q.translate(0, Math.min(1, p.d * 2.2) * -6);
  }
  q.scale(AK, AK);
  const bob = wk ? Math.abs(Math.sin(w)) * 9 : Math.sin((p.t || 0) * 3) * 1.6,
    hip = -129 - (wk ? 4 - bob * 0.4 : 0);
  const leg = (t, s, x, ph, tp, sp, L, k0, st, off) => {
    const a = wk ? -Math.sin(ph) * 0.5 : st,
      kn = wk ? Math.max(0, Math.cos(ph)) * 0.85 + 0.08 : 0.04,
      kx = x - Math.sin(a) * L,
      ky = hip + Math.cos(a) * L;
    aiPart(q, s, kx, ky, a + kn, sp[0], sp[1], k0);
    aiPart(q, t, x, hip, a + off, tp[0], tp[1], k0);
  };
  // a távoli láb elöl áll, a közeli hátul (terpesz); hip: a felsőtest alá ér
  leg('m_t2', 'm_s2', 20, w + Math.PI, [36, 14], [58, 54], 51, 1.12, -0.3, 0.46);
  leg('m_t1', 'm_s1', -20, w, [37, 15], [43, 74], 60, 1, 0.2, 0.09);
  q.save();
  q.translate(-hit * 9 + (p.m ? hit * 26 : 0), -bob * 0.7);
  q.rotate((wk ? 0.03 * Math.sin(w * 2) : 0) + (p.m ? hit * 0.22 : -hit * 0.1) - (p.u || 0) * 0.16);
  aiPart(q, 'm_up', 0, hip + 6, 0, 104, 196, 1);
  q.restore();
  q.restore();
}
// géppuskatorony: mozdulatlan talp, tükrözhető felső rész, billenő cső
const AGK = [0, 0.575, 0.6, 0.6, 0.63],
  AGY = [0, 238, 242, 262, 288];
AI.gun = l => {
  const m = AIA.gun[l],
    k = AGK[l];
  return { m, k, px: m.c, py: AGY[l] };
};
AI.gunBase = l => {
  const { k, px, py } = AI.gun(l);
  aiPart(DR.g, `gun${l}_b`, 0, 0, 0, px, py, k);
};
AI.tilt = a => Math.max(-0.3, Math.min(0.3, Math.atan2(Math.sin(a), Math.abs(Math.cos(a))) * 0.42));
AI.gunTop = (q, l, a, kick) => {
  const { m, k, px, py } = AI.gun(l);
  q.save();
  if (Math.cos(a) < 0) q.scale(-1, 1);
  q.scale(k, k);
  q.translate(-px, -py);
  aiPart(q, `gun${l}_u`, 0, 0, 0, 0, 0, 1);
  const t = AI.tilt(a);
  aiPart(q, `gun${l}_g`, m.hg[0] - kick * 9 * Math.cos(t), m.hg[1] - kick * 9 * Math.sin(t), t, m.hg[0], m.hg[1], 1);
  q.restore();
};
AI.muz = (l, a) => {
  const { m, k, px, py } = AI.gun(l),
    t = AI.tilt(a),
    dx = m.t[0] - m.hg[0],
    dy = m.t[1] - m.hg[1],
    x = m.hg[0] + dx * Math.cos(t) - dy * Math.sin(t) - px,
    y = m.hg[1] + dx * Math.sin(t) + dy * Math.cos(t) - py;
  return [((Math.cos(a) < 0 ? -1 : 1) * x * k) / 100, (-y * k) / 100];
};
// két lábú bábu egy darabból vágott lábakkal
function aiBiped(n, p) {
  const m = AIA.m[n],
    q = DR.g,
    wk = p.w !== undefined && p.w !== null,
    w = p.w || 0,
    A = p.a || 0,
    hit = DR.recoil(A, p.m);
  q.save();
  if (p.d !== undefined) {
    const [x, y, r, k] = DR.fall(p.d);
    q.translate(x, y);
    q.scale(1, k);
    q.rotate(r);
    q.translate(0, Math.min(1, p.d * 2.2) * -6);
  }
  q.scale(m.k, m.k);
  q.translate(-m.g[0], -m.g[1]);
  const bob = wk ? Math.abs(Math.sin(w)) * 7 : Math.sin((p.t || 0) * 3) * 1.3;
  for (const [s, h, ph, r0] of [
    ['_f', m.hf, w + Math.PI, 0.14],
    ['_n', m.hn, w, -0.14]
  ]) {
    const up = wk ? Math.max(0, Math.cos(ph)) : 0;
    q.save();
    q.translate(h[0], h[1] - (wk ? bob * 0.5 + up * 9 : 0));
    q.rotate(wk ? r0 - Math.sin(ph) * 0.42 : 0);
    q.scale(1, 1 - up * 0.1);
    q.translate(-h[0], -h[1]);
    aiPart(q, n + s, 0, 0, 0, 0, 0, 1);
    q.restore();
  }
  q.save();
  q.translate(m.g[0] - hit * 6 + (p.m ? hit * 22 : 0), m.hn[1] - bob);
  q.rotate((wk ? 0.03 * Math.sin(w * 2) : 0) + (p.m ? hit * 0.22 : -hit * 0.1) - (p.u || 0) * 0.16);
  q.translate(-m.g[0], -m.hn[1]);
  aiPart(q, n + '_u', 0, 0, 0, 0, 0, 1);
  q.restore();
  q.restore();
}
const aiFrame = (id, bx, f, who) => frameGet(id, who, bx, Math.min(3, RES * 1.4), 'ai', f);
AI.who = k =>
  !AI.on || !G2.on
    ? ''
    : /^merc(_\d)?$/.test(k)
      ? 'm' + (k[5] || '')
      : /^gi(_\d)?$/.test(k)
        ? 'gi'
        : /^gi4(_\d)?$/.test(k)
          ? 'g4'
          : k === 'squad'
            ? 'sq'
            : /^myt\d$/.test(k)
              ? 't' + k[3]
              : '';
const AIBAND = { m1: '#7a55b0', m2: '#efab2a' }; // a másik két zsoldos kendőjének színe
AI.fig = (w, p) => {
  if (w[0] === 't') return aiTank(w[1], p);
  if (w[0] === 'm') {
    AI.rc = AIBAND[w] || null;
    aiMerc(p);
    AI.rc = null;
  } else aiBiped(w, p);
};
// harckocsi: menet közben rázkódik, lövéskor hátralök, kilőve roncs
function aiTank(l, p) {
  const q = DR.g,
    id = (p.d !== undefined ? 'wrk' : 'tnk') + l,
    m = AIA.m[id],
    A = p.a || 0,
    hit = DR.recoil(A);
  q.save();
  q.translate(-hit * 7, hit * 1.5 + (p.j || 0));
  q.rotate(-hit * 0.035 + (p.r || 0));
  aiPart(q, id, 0, 0, 0, m.x, m.y, m.k);
  q.restore();
}
AI.pose = (w, st) => {
  const who = 'A' + w;
  if (w[0] === 't') {
    const l = w[1];
    if (st.d !== undefined) return aiFrame('Atd' + l, 'atow', () => aiTank(l, { d: 1 }));
    if (st.a < 0.34) {
      const n = Math.floor((st.a / 0.34) * 6);
      return aiFrame('Ata' + l + n, 'atow', () => aiTank(l, { a: (n + 0.5) / 6 }), who);
    }
    const n = st.mv ? Math.floor((st.w || 0) * 9) & 3 : 4;
    return aiFrame('Atw' + l + n, 'atow', () => aiTank(l, { j: [0, -1.3, 0.3, -1][n] || 0, r: [0, 0.007, 0, -0.007][n] || 0 }), who);
  }
  const D = p => AI.fig(w, p);
  if (st.d !== undefined) {
    const n = Math.min(13, Math.floor(st.d * 14));
    return aiFrame('A' + w + 'd' + n, 'lie', () => D({ d: n / 13 }), who);
  }
  if (st.u !== undefined) {
    const n = Math.min(4, Math.floor(st.u * 5));
    return aiFrame('A' + w + 'u' + n, 'man', () => D({ u: (n + 1) / 5 }), who);
  }
  const T = st.m ? 0.42 : 0.26;
  if (st.a < T) {
    const n = Math.floor((st.a / T) * 7);
    return aiFrame('A' + w + (st.m ? 'm' : 's') + n, 'man', () => D({ a: (n + 0.5) / 7, m: st.m }), who);
  }
  if (st.mv) {
    const n = Math.floor((((st.w * 11) % TAU) / TAU) * 14 + 14) % 14;
    return aiFrame('A' + w + 'w' + n, 'man', () => D({ w: (n / 14) * TAU }), who);
  }
  const n = Math.floor(time * 7 + (st.i || 0) * 3) % 15;
  return aiFrame('A' + w + 'i' + n, 'man', () => D({ t: ((n / 15) * TAU) / 3 }), who);
};
AI.TK = { gun: 1, rocket: 1, bar: 1, tank: 1, tesla: 1 };
AI.orb = l => {
  const m = AIA.m['tes' + l];
  return [((m.o[0] - m.x) * m.k) / 100, ((m.y - m.o[1]) * m.k) / 100];
};
// egész kép talppontra téve (rakéta talpa, laktanya)
const aiWhole = (q, n, id) => {
  const m = AIA.m[id];
  aiPart(q, n, 0, 0, 0, m.x, m.y, m.k);
};
AI.tower = (t, x, y, sq, pn) => {
  AI.pn = pn || null;
  try {
    aiTower(t, x, y, sq, pn || '');
  } finally {
    AI.pn = null;
  }
};
const AITOW = { gun: 'gun', rocket: 'rk', tank: 'gar', tesla: 'tes', bar: 'bar' };
// a torony egész képe, illetve csak a talpa (gépágyú, rakétavető: a tetejük külön fordul); pn: festés
const aiTowAll = (k, l, pn) =>
    aiFrame('Ags' + k + l + pn, 'atow', () => {
      const q = DR.g,
        id = AITOW[k] + l;
      if (k === 'gun') {
        AI.gunBase(l);
        AI.gunTop(q, l, 0, 0);
      } else if (k === 'rocket') {
        aiWhole(q, id + '_b', id);
        aiWhole(q, id + '_g', id);
      } else aiWhole(q, id, id);
    }),
  aiTowBase = (k, l, pn) => aiFrame('Agb' + k + l + pn, 'atow', () => (k === 'gun' ? AI.gunBase(l) : aiWhole(DR.g, AITOW[k] + l + '_b', AITOW[k] + l)));
// előkészítés: a fejlesztéskor se akadjon meg a kép
AI.warmTower = (k, l, pn) => {
  AI.pn = pn || null;
  try {
    aiTowAll(k, l, pn || '');
    if (k === 'gun' || k === 'rocket') aiTowBase(k, l, pn || '');
  } finally {
    AI.pn = null;
  }
};
function aiTower(t, x, y, sq, pn) {
  const k = t.k,
    l = t.l,
    gun = k === 'gun',
    id = AITOW[k] + l,
    one = k !== 'rocket' && !gun;
  t.spr = aiTowAll(k, l, pn);
  if (one) {
    if (t.off > 0) x += Math.sin(time * 34) * cam.u * 0.012;
    put(t.spr, x, y, 0, 0, sq);
    if (k === 'tesla') {
      const o = AI.orb(l),
        ox = x + o[0] * cam.u,
        oy = y - o[1] * cam.u * sq,
        hot = Math.min(1, t.kick || 0);
      if (G2.glow) glowBlue(ox, oy, cam.u * (1.1 + hot * 1.3 + Math.sin(time * 7) * 0.08), 0.35 + hot * 0.6);
      const n = hot > 0.1 ? 3 : Math.floor(time * 9 + t.x) % 4 === 0 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const a = Math.floor(time * 12) * 2.4 + t.x + i * 2.1,
          r = cam.u * (0.42 + l * 0.05);
        const z = zig(ox, oy, ox + Math.cos(a) * r, oy + Math.sin(a) * r * 0.8, time * 40 + i, cam.u * 0.1, 5);
        poly(z, cam.u * 0.1, '#4aa8ff88');
        poly(z, cam.u * 0.04, '#e8fbff');
      }
    }
    return;
  }
  put(aiTowBase(k, l, pn), x, y, 0, 0, sq);
  if (t.off > 0) x += Math.sin(time * 34) * cam.u * 0.012;
  g.save();
  g.translate(x, y);
  g.scale(cam.u / 100, (cam.u / 100) * sq);
  if (gun) AI.gunTop(g, l, t.a, Math.min(1, t.kick || 0));
  else {
    const m = AIA.m[id],
      kk = Math.min(1, t.kick || 0);
    g.scale(m.k, m.k);
    g.translate(m.c - m.x, 0);
    if (Math.cos(t.a) < 0) g.scale(-1, 1);
    g.translate(-kk * 10, kk * 7);
    aiPart(g, id + '_g', 0, 0, 0, m.c, m.y, 1);
  }
  g.restore();
}
// menük, kártyák, bázis: ugyanezek a képek a régi rajzfüggvények helyén
(() => {
  const TB = DR.TB,
    TT = DR.TT,
    U = DR.UNIT,
    IC = DR.ICON,
    IDN = { rocket: 'rk', tank: 'gar', tesla: 'tes', bar: 'bar' },
    MS = (k, l) =>
      ({
        gun: 1,
        rocket: [0, 0.98, 0.84, 0.8, 0.74][l],
        bar: [0, 0.9, 0.84, 0.8, 0.74][l],
        tank: [0, 0.95, 0.9, 0.82, 0.78][l],
        tesla: [0, 0.96, 0.92, 0.74, 0.72][l]
      })[k];
  const p0 = DR.paint;
  DR.paint = c => {
    AI.pn = c || null;
    p0(c);
  };
  const base = (k, l) => {
      const q = DR.g;
      q.save();
      q.scale(MS(k, l), MS(k, l));
      if (k === 'gun') AI.gunBase(l);
      else {
        const id = IDN[k] + l;
        aiWhole(q, k === 'rocket' ? id + '_b' : id, id);
      }
      q.restore();
    },
    top = (k, l, a, kk) => {
      const q = DR.g;
      q.save();
      q.scale(MS(k, l), MS(k, l));
      if (k === 'gun') AI.gunTop(q, l, a || 0, kk || 0);
      else if (k === 'rocket') aiWhole(q, `rk${l}_g`, 'rk' + l);
      q.restore();
    };
  for (const k in AI.TK) {
    const b0 = TB[k],
      t0 = TT[k],
      i0 = IC[k];
    TB[k] = (l, o) => (AI.ok() ? base(k, l) : b0(l, o));
    if (t0)
      TT[k] = (l, a, ...r) => {
        if (!AI.ok()) return t0(l, a, ...r);
        DR.g.save();
        DR.g.translate(0, -DR.TOP[k](l));
        top(k, l, a, r[0]);
        DR.g.restore();
      };
    IC[k] = () => {
      if (!AI.ok()) return i0();
      const q = DR.g;
      q.save();
      if (k === 'tank') {
        q.translate(0, 22);
        q.scale(0.62, 0.62);
        aiTank(1, {});
      } else {
        q.translate(k === 'gun' ? -5 : 0, 27);
        q.scale(0.46, 0.46);
        base(k, 1);
        top(k, 1, 0, 0);
      }
      q.restore();
    };
  }
  for (const k of ['merc', 'merc_1', 'merc_2', 'gi', 'gi_1', 'gi_2', 'gi4', 'gi4_1', 'gi4_2', 'squad', 'myt1', 'myt2', 'myt3', 'myt4']) {
    const u0 = U[k];
    if (u0)
      U[k] = p => {
        if (!AI.ok()) return u0(p);
        const q = DR.g,
          z = k.startsWith('myt') ? 0.86 : 0.88;
        q.save();
        q.scale(z, z);
        AI.fig(AI.who(k), p || {});
        q.restore();
      };
  }
})();
let GLB = null;
const glowBlue = (x, y, w, a) => {
  if (!GLB) {
    GLB = document.createElement('canvas');
    GLB.width = GLB.height = 96;
    const q = GLB.getContext('2d'),
      e = q.createRadialGradient(48, 48, 2, 48, 48, 48);
    e.addColorStop(0, 'rgba(190,240,255,.9)');
    e.addColorStop(0.35, 'rgba(60,160,255,.45)');
    e.addColorStop(1, 'rgba(30,90,255,0)');
    q.fillStyle = e;
    q.fillRect(0, 0, 96, 96);
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.drawImage(GLB, x - w / 2, y - w / 2, w, w);
  g.restore();
};
