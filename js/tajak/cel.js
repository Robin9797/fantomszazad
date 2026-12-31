// ===== RAJZFILMES TÁJAK: sík színfoltok, recés fűszél, tiszta körvonal =====
// Mind az öt pálya talaját egyetlen festő rajzolja, a tájak csak színben és szegélyben térnek el.
'use strict';
(() => {
  const { O, F, L, X, E, Q, RR, at, mix, dk, lt, OUT } = DR,
    { H2, nz, fb, blob, bridge, rr, rn, seed, ribbon, road } = MAP.GP,
    INKG = '#2c3a12'; // a növények sötétzöld körvonala
  // ---- közös formák ----
  // recés folt: hegyes szélű (fű), hullámos (homok, hó) vagy szögletes (kő)
  function patch(x, y, a, b, k, sd) {
    const n = Math.max(9, Math.round((a + b) / (k === 'spike' ? 13 : 26)));
    let d = '';
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 6.283,
        m = 0.8 + 0.34 * H2(i % n, sd),
        px = x + Math.cos(t) * a * m,
        py = y + Math.sin(t) * b * m;
      if (!i) d = `M${px.toFixed(1)} ${py.toFixed(1)}`;
      else if (k === 'spike') {
        const s = t - 3.1416 / n,
          l = 9 + 13 * H2(i, sd + 3),
          q = 0.8 + 0.34 * H2(i - 1, sd);
        d += `L${(x + Math.cos(s) * (a * (m + q) * 0.5 + l) - 3).toFixed(1)} ${(y + Math.sin(s) * (b * (m + q) * 0.5 + l * 0.7) - 5).toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`;
      } else if (k === 'wave') {
        const s = t - 3.1416 / n;
        d += `Q${(x + Math.cos(s) * a * (m + 0.12)).toFixed(1)} ${(y + Math.sin(s) * b * (m + 0.12)).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
      } else d += `L${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    return d + 'Z';
  }
  // leveles gömb: ívelt levélhegyek körben
  function leafy(x, y, a, b, n, l, sd) {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 6.283 - 1.57,
        px = x + Math.cos(t) * a,
        py = y + Math.sin(t) * b;
      if (!i) d = `M${px.toFixed(1)} ${py.toFixed(1)}`;
      else {
        const s = t - 3.1416 / n,
          h = l * (0.75 + 0.5 * H2(i, sd)),
          tx = x + Math.cos(s) * (a + h) + 1,
          ty = y + Math.sin(s) * (b + h) + h * 0.25;
        d += `Q${(x + Math.cos(s - 2.2 / n) * (a + h * 0.7)).toFixed(1)} ${(y + Math.sin(s - 2.2 / n) * (b + h * 0.7)).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        d += `Q${(x + Math.cos(s + 2.2 / n) * (a + h * 0.35)).toFixed(1)} ${(y + Math.sin(s + 2.2 / n) * (b + h * 0.35)).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
      }
    }
    return d + 'Z';
  }
  // fűcsomó síkban: három-öt szál egy alakból
  const sprig = (x, y, h, n, col) => {
    let d = `M${x - n * h * 0.17} ${y}`;
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0,
        q = h * (1 - Math.abs(u) * 0.75) * (0.85 + 0.3 * H2(i, (x | 0) & 63));
      d += `L${(x + u * h * 1.25).toFixed(1)} ${(y - q).toFixed(1)}L${(x + (u + 0.5 / n) * n * h * 0.3).toFixed(1)} ${(y - h * 0.16).toFixed(1)}`;
    }
    F(d + `L${x + n * h * 0.17} ${y}Z`, col);
  };
  // szikla: sokszög, világos tető, sötét jobb oldal
  function rock(x, y, a, col, sd, w) {
    const p = [];
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * 6.283 + 0.3,
        m = 0.86 + 0.26 * H2(i, sd);
      p.push([x + Math.cos(t) * a * m, y - a * 0.42 + Math.sin(t) * a * 0.62 * m]);
    }
    const d = Q(...p),
      g = DR.g;
    O(d, col, { w: w || 2.6, flat: 1 });
    g.save();
    g.clip(DR.P(d));
    F(Q([x + a * 0.15, y - a * 1.3], [x + a * 1.4, y - a * 1.3], [x + a * 1.4, y + a], [x - a * 0.7, y + a], [x + a * 0.3, y - a * 0.28]), dk(col, 0.3));
    F(Q([x - a * 1.2, y - a * 0.62], [x - a * 0.2, y - a * 1.4], [x + a * 0.9, y - a * 1.1], [x + a * 0.42, y - a * 0.62], [x - a * 0.35, y - a * 0.5]), lt(col, 0.42));
    if (a > 13) L(`M${x + a * 0.3} ${y - a * 0.28}l${a * 0.16} ${a * 0.3}l${-a * 0.12} ${a * 0.2}`, 1.8, dk(col, 0.55));
    g.restore();
  }
  // levélcsomó az út szélére
  function clump(x, y, s, g) {
    F(E(x + 3, y + 4, s * 1.35, s * 0.5), OUT, 0.25);
    O(leafy(x, y - s * 0.45, s * 0.95, s * 0.55, 9, s * 0.55, x | 0), g.deep, { w: 2.8, flat: 1, oc: g.ink });
    F(leafy(x - s * 0.15, y - s * 0.62, s * 0.55, s * 0.3, 7, s * 0.4, y | 0), g.dark);
    F(leafy(x - s * 0.3, y - s * 0.78, s * 0.24, s * 0.12, 5, s * 0.26, 3), g.mid);
  }
  // ---- tájak ----
  // kind: folt széle; g: talaj; r: út [szél, sáv, közép, világos]; w: a bevágott part fala
  const LAND = {
    green: {
      kind: 'spike',
      g: { ink: INKG, deep: '#3f7a1c', dark: '#5f9a22', mid: '#79b52a', lit: '#97cc38', sun: '#b7e04e' },
      r: ['#b9803a', '#d9a34c', '#eec56b', '#f8da8c'],
      w: ['#8a5528', '#5e371a'],
      peb: ['#c98f4a', '#a56c34', '#8e8a84']
    },
    sand: {
      kind: 'wave',
      g: { ink: '#5a3218', deep: '#b97a3a', dark: '#dca552', mid: '#efc26c', lit: '#f9d98c', sun: '#ffeab0' },
      r: ['#8f4f30', '#b06c44', '#c98659', '#dc9f70'],
      w: ['#b5603a', '#7a3a26'],
      rocky: ['#c9744a', '#b5603a', '#d98a5a'],
      peb: ['#a9603c', '#7d4330', '#d9a070']
    },
    ruin: {
      kind: 'block',
      g: { ink: '#2c2434', deep: '#6b6072', dark: '#857a88', mid: '#9c919b', lit: '#b3a8ac', sun: '#c9bfbd' },
      r: ['#3f3b50', '#4d495f', '#5c586e', '#69657a'],
      w: ['#4a4456', '#332e40'],
      peb: ['#77718a', '#38344a', '#8d879a']
    },
    air: {
      kind: 'spike',
      g: { ink: INKG, deep: '#4a7f24', dark: '#6fa032', mid: '#85b53c', lit: '#a0cb4c', sun: '#bfe062' },
      r: ['#80828e', '#989aa4', '#aeafb6', '#c2c2c5'],
      w: ['#6d6a72', '#4d4a58'],
      peb: ['#8a8c98', '#71737f', '#d3d2cd']
    },
    snow: {
      kind: 'wave',
      g: { ink: '#34477c', deep: '#9bb8e2', dark: '#c6daf3', mid: '#e2edfa', lit: '#f4f9ff', sun: '#ffffff' },
      r: ['#6f719c', '#8a8cb4', '#a2a5c8', '#b8bcd8'],
      w: ['#8fb0e2', '#5b78b8'],
      peb: ['#7577a2', '#8f93bd', '#dbe5f7']
    }
  };
  // foltok: a zaj dönti el, hova kerül sötét és világos mező
  function field(c, W, H, P0, soft) {
    const g = P0.g,
      S = P0.kind === 'spike' ? 74 : 92;
    c.fillStyle = g.mid;
    c.fillRect(-W / 2, -H / 2, W, H);
    for (const [col, ok, m] of [
      [g.dark, n => n < 0.42, 1],
      [mix(g.dark, g.deep, soft ? 0.18 : 0.3), n => n < 0.3, 0.86],
      [g.lit, n => n > 0.57, 0.95],
      [mix(g.lit, g.sun, 0.6), n => n > 0.71, 0.72]
    ])
      for (let y = -H / 2 - 20, j = 0; y < H / 2 + 60; y += S * 0.52, j++)
        for (let x = -W / 2 - 40, i = 0; x < W / 2 + 60; x += S * 0.95, i++) {
          const q = x + (j & 1 ? S * 0.48 : 0) + (H2(i, j) - 0.5) * 26,
            z = y + (H2(j, i) - 0.5) * 18;
          if (ok(fb(q / 520 + 5, z / 330 + 2))) F(patch(q, z, S * 0.72 * m, S * 0.42 * m, P0.kind, i * 7 + j * 13), col);
        }
  }
  // az út szélén futó pontok egyenletes közzel
  function even(r, step) {
    const o = [r[0]];
    let l = 0;
    for (let i = 1; i < r.length; i++) {
      l += Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y);
      if (l >= step) {
        o.push(r[i]);
        l = 0;
      }
    }
    return o;
  }
  // fűszegély: sötét, recés sáv; a túlsó parton rálóg a falra, az innenső parton felnyúlik az útra
  function fringe(runs, g, big) {
    for (const [r, sg] of runs) {
      const p = even(r, 15);
      if (p.length < 4) continue;
      const strip = (off, len, back) => {
        let d = '';
        p.forEach((v, i) => {
          const x = v.x + v.nx * sg * off,
            y = v.y + v.ny * sg * off,
            up = v.ny * sg > 0; // innenső part: a szálak felfelé állnak
          if (!i) d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
          else {
            const a = p[i - 1],
              h = len * (0.55 + 0.9 * H2(i, sg + 5 + off)),
              mx = (x + a.x + a.nx * sg * off) / 2 - v.nx * sg * h * 0.72 + (H2(i, 9) - 0.5) * 9,
              my = (y + a.y + a.ny * sg * off) / 2 - v.ny * sg * h * 0.72 + (up ? -h * 0.34 : h * 0.3);
            d += `L${mx.toFixed(1)} ${my.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
          }
        });
        for (let i = p.length - 1; i >= 0; i--) d += `L${(p[i].x + p[i].nx * sg * back).toFixed(1)} ${(p[i].y + p[i].ny * sg * back).toFixed(1)}`;
        return d + 'Z';
      };
      L(strip(4, 15, 22), 6, g.ink);
      F(strip(4, 15, 22), g.deep);
      F(strip(12, 12, 40), g.dark);
      F(strip(22, 13, 46), g.lit);
      F(strip(40, 14, 66), mix(g.mid, g.lit, 0.4));
      // sűrűbb bokrok csoportokban
      p.forEach((v, i) => {
        const k = nz(i * 0.19, sg * 7 + 3);
        if (k > 0.6 && H2(i, 21) < 0.62 * (big || 1)) clump(v.x + v.nx * sg * (7 + rr() * 12), v.y + v.ny * sg * (7 + rr() * 10) + 4, 9 + rr() * 9, g);
      });
    }
  }
  // sziklás szegély: tömbök sorban, a túlsó parton magasabb fal
  function rocks(runs, P0) {
    for (const [r, sg] of runs) {
      const p = even(r, 24);
      p.forEach((v, i) => {
        const far = v.ny * sg < -0.25,
          k = H2(i, sg + 11),
          a = (far ? 14 : 9) + k * k * 17;
        if (!far && k < 0.42) return;
        rock(v.x + v.nx * sg * (far ? 5 : 9), v.y + v.ny * sg * (far ? 0 : 9) + (far ? 13 : 7), a, P0.rocky[i % 3], i * 3 + sg, 2.8);
      });
      // homok ráfolyik a kövekre
      const q = even(r, 34),
        d = q.map((v, i) => [v.x + v.nx * sg * (16 + 9 * H2(i, 4)), v.y + v.ny * sg * (14 + 8 * H2(i, 4))]),
        e = q.map(v => [v.x + v.nx * sg * 46, v.y + v.ny * sg * 46]);
      ribbon(DR.g, d, e, P0.g.lit);
      ribbon(
        DR.g,
        d.map((v, i) => [v[0] + q[i].nx * sg * 14, v[1] + q[i].ny * sg * 14]),
        e.map((v, i) => [v[0] + q[i].nx * sg * 12, v[1] + q[i].ny * sg * 12]),
        P0.g.mid
      );
    }
  }
  // hópárkány: dagadó, kék aljú púpok
  function snowlip(runs, P0) {
    for (const [r, sg] of runs) {
      const p = even(r, 30),
        B = p.map((v, i) => {
          const far = v.ny * sg < -0.2,
            a = 21 + 10 * H2(i, sg + 2),
            st = Math.abs(v.nx) ** 3; // meredek szélen magasabb púpok, hogy összeérjenek
          return [v.x + v.nx * sg * (9 + st * 5), v.y + v.ny * sg * 9 + (far ? 5 : 2), a, a * ((far ? 0.66 : 0.56) + st * 0.3)];
        });
      for (const [x, y, a, b] of B) F(E(x, y, a + 3.6, b + 3.6), P0.g.ink);
      for (const [x, y, a, b] of B) F(E(x, y, a, b), P0.g.deep);
      for (const [x, y, a, b] of B) F(E(x - 2, y - 5, a - 1, b - 3), P0.g.lit);
      ribbon(
        DR.g,
        p.map(v => [v.x + v.nx * sg * 12, v.y + v.ny * sg * 12 - 5]),
        p.map(v => [v.x + v.nx * sg * 46, v.y + v.ny * sg * 46]),
        P0.g.lit
      );
      p.forEach((v, i) => {
        if (H2(i, 31) > 0.86) rock(v.x + v.nx * sg * 14, v.y + v.ny * sg * 14 + 5, 12 + 7 * H2(i, 7), '#8a92b4', i);
      });
    }
  }
  // úttest: lépcsős színsávok, kavicsos átmenettel
  function surface(c, R, P0, W) {
    const { cen, side, fill } = R,
      [c0, c1, c2, c3] = P0.r;
    fill(9, OUT, 1);
    const all = fill(5, P0.w[0]);
    c.save();
    c.clip(all);
    fill(5, P0.w[1], 15);
    fill(2, c0, 19);
    for (const [d, col, k] of [
      [88, c1, 7],
      [70, c2, 9],
      [34, c3, 5]
    ])
      for (const o of cen) {
        const wob = (i, s) => 9 * Math.sin(i * 0.21 + s) + 6 * Math.sin(i * 0.53 + s * 2),
          A = side(o, -d, k),
          B = side(o, d, k + 2);
        ribbon(c, A.map((v, i) => [v.x + v.nx * wob(i, k), v.y + v.ny * wob(i, k) + 7]), B.map((v, i) => [v.x + v.nx * wob(i, k + 1), v.y + v.ny * wob(i, k + 1) + 3]), col);
      }
    return { done: () => c.restore() };
  }
  // kavicsok a sávok szélén és az úton
  function pebbles(cen, P0, n) {
    const [c0, c1, c2, c3] = P0.r;
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i],
          put = (d, a, col) => F(E(q.x - q.ty * d, q.y + q.tx * d + 5, a, a * 0.55), col);
        for (const s of [-1, 1]) {
          if (rr() < 0.42) put(s * (82 + rr() * 12), 7 + rr() * 7, c0);
          if (rr() < 0.3) put(s * (62 + rr() * 18), 5 + rr() * 8, c1);
          if (rr() < 0.1 * n) put(s * (20 + rr() * 34), 5 + rr() * 9, rr() < 0.5 ? c2 : c1);
        }
        if (rr() < 0.05) put(rn(60), 9 + rr() * 9, mix(c3, '#ffffff', 0.22));
        if (rr() < 0.05 * n) {
          const d = (rr() < 0.5 ? -1 : 1) * (74 + rr() * 22);
          rock(q.x - q.ty * d, q.y + q.tx * d + 6, 5 + rr() * 5, P0.peb[(i + 1) % 3], i, 2);
        }
      }
  }
  // folyó: part, víz két-három sávban, rövid fehér hullámok
  function river(c, L0, P0, ice) {
    if (!L0.river) return [];
    const riv = S.smooth(L0.river),
      rc = [];
    for (let s = 0; s < riv.len; s += 0.1) {
      const q = S.at(riv, s, {});
      rc.push([q.x * 100, q.z * 100, q.a]);
    }
    const wob = (k, sd) => 1 + 0.1 * Math.sin(k * 0.18 + sd) + 0.08 * Math.sin(k * 0.42),
      ed = (w, sd, dx) => rc.map((v, k) => [v[0] - Math.sin(v[2]) * w * wob(k, sd) * sd + (dx || 0), v[1] + Math.cos(v[2]) * w * wob(k, sd) * sd]),
      rb = (w, col, dx) => ribbon(c, ed(w, -1, dx), ed(w, 1, dx), col),
      V = ice ? ['#4f78c0', '#7fb4e6', '#a9d8f4', '#d3f0fb'] : ['#1a6c94', '#2a93bd', '#45b4d6', '#86dcea'];
    rb(82, P0.g.ink);
    rb(77, ice ? P0.g.deep : P0.w[1]);
    rb(71, ice ? P0.g.dark : P0.w[0], 2);
    rb(62, ice ? P0.g.lit : P0.r[1], 4);
    rb(56, V[0]);
    rb(50, V[1], 3);
    rb(40, V[2], 5);
    for (let i = 4; i < rc.length - 8; i += ice ? 9 : 4) {
      const v = rc[i],
        d = (H2(i, 3) - 0.5) * 72,
        x = v[0] - Math.sin(v[2]) * d,
        y = v[1] + Math.cos(v[2]) * d;
      if (ice) {
        if (i % 2) L(`M${x - 18} ${y - 6}l13 5l8 -9l12 6M${x - 4} ${y}l-3 14l-9 6`, 2.4, '#ffffff');
        else {
          F(blob(x, y, 20, 0.5, i), '#ffffff');
          F(blob(x + 1, y + 2, 15, 0.46, i), V[0]);
          F(blob(x + 2, y + 4, 10, 0.36, i), V[1]);
        }
      } else {
        const l = 12 + H2(i, 8) * 16;
        L(`M${x} ${y - l}q5 ${l * 0.5} 0 ${l}t0 ${l}`, 3.4, H2(i, 5) > 0.45 ? V[3] : '#eafcff');
      }
    }
    const runs = [-1, 1].map(sd => [ed(74, sd).map(v => ({ x: v[0], y: v[1], nx: -1, ny: 0 })), sd]);
    // a parton: kövek és fű vagy hó
    if (!ice) fringe(runs, P0.g, 0.5);
    for (const [e] of runs)
      e.forEach((v, i) => {
        const h = H2(i, v.x | 0);
        if (ice) {
          if (i % 4 === 0) {
            F(E(v.x, v.y + 3, 23, 14), P0.g.ink);
            F(E(v.x, v.y + 2, 19.5, 11), P0.g.deep);
            F(E(v.x - 1, v.y - 2, 19, 9.5), P0.g.lit);
          }
          if (h > 0.95) rock(v.x, v.y + 6, 13, '#8a92b4', i);
        } else {
          if (h > 0.93) rock(v.x - Math.sign(v.x - rc[i][0]) * 9 + rn(5), v.y + 6, 9 + H2(i, 4) * 9, i % 3 ? '#a9a69c' : '#8f94a0', i);
        }
      });
    return rc;
  }
  // sziklás domb: kerek, benőtt tető, alatta köríves kőfal (a tető y-90-ig, a fal talpa y+14-ig ér)
  function cliff(c, x, y, w, P0) {
    const cap = P0.g,
      spike = P0.kind === 'spike',
      col = P0.kind === 'wave' && P0.rocky ? P0.rocky[1] : P0.kind === 'wave' ? '#8f9cc0' : '#9a97a2',
      sd = x | 0,
      cy = y - 68,
      b = 21,
      // a tető pereme és a fal talpa a t szögnél (0 = jobb szél, PI = bal szél)
      rim = t => [x + Math.cos(t) * w, cy + Math.sin(t) * b],
      foot = t => [x + Math.cos(t) * (w + 9), cy + 34 + Math.sin(t) * (b + 24)],
      n = Math.max(6, Math.round(w / 19)),
      ts = [];
    for (let i = 0; i <= n; i++) ts.push(Math.PI * (1 - (i + (i && i < n ? (H2(i, sd) - 0.5) * 0.45 : 0)) / n));
    // vetett árnyék jobbra lefelé
    F(E(x + 16, y - 24, w + 24, 46), cap.ink, 0.24);
    // a fal kőtömbjei balról jobbra; balról éri a fény
    for (let i = 0; i < n; i++) {
      const t0 = ts[i],
        t1 = ts[i + 1],
        a0 = rim(t0),
        a1 = rim(t1),
        f0 = foot(t0),
        f1 = foot(t1),
        fm = foot((t0 + t1) / 2),
        q = H2(i, sd + 7) * 6 - 1,
        k = i / (n - 1),
        m = mix(mix(col, i % 2 ? '#b8b0a8' : '#7d7a8c', 0.22), k < 0.5 ? '#ffffff' : '#2a2438', k < 0.5 ? (0.5 - k) * 0.3 : (k - 0.5) * 0.5),
        at2 = (p, r, u) => [p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u];
      O(Q(a0, a1, f1, [fm[0] + 3, fm[1] + q], f0), m, { w: 3, flat: 1 });
      const s0 = at2(a0, a1, 0.68),
        s1 = at2(f0, f1, 0.74);
      F(Q(s0, a1, f1, s1), dk(m, 0.24));
      F(Q(a0, at2(a0, a1, 0.3), at2(at2(a0, a1, 0.24), at2(f0, f1, 0.24), 0.72), at2(a0, f0, 0.8)), lt(m, 0.32));
      if (H2(i, sd + 9) > 0.55 && f0[1] - a0[1] > 24) {
        const h = H2(i, sd + 11),
          e = at2(at2(a0, a1, 0.4 + h * 0.2), at2(f0, f1, 0.4 + h * 0.2), 0.5 + h * 0.2);
        L(`M${e[0].toFixed(1)} ${e[1].toFixed(1)}l${h > 0.5 ? 5 : -4} ${(5 + h * 5).toFixed(1)}l${h > 0.5 ? -3 : 5} ${(9 - h * 4).toFixed(1)}`, 2, dk(m, 0.55));
      }
    }
    // a tető: zárt, körbehúzott folt, elöl a falra lógó szegéllyel
    const N = Math.round(w / (spike ? 6 : 13));
    let d = '';
    for (let i = 0; i <= 26; i++) {
      const t = Math.PI * (1 + i / 26),
        r = 1 + (i && i < 26 ? (H2(i >> 2, sd + 2) - 0.5) * 0.07 : 0);
      d += `${i ? 'L' : 'M'}${(x + Math.cos(t) * (w + 6) * r).toFixed(1)} ${(cy + Math.sin(t) * (b + 1) * r).toFixed(1)}`;
    }
    for (let i = 1; i <= N; i++) {
      const p = u => {
          const t = (Math.PI * u) / N;
          return [x + Math.cos(t) * (w + 6), cy + Math.sin(t) * (b + 4)];
        },
        o = p(i - 0.5),
        e = p(i),
        l = (spike ? 7 : 5) + H2(i, sd + 4) * (spike ? 13 : 9);
      d += spike
        ? `L${(o[0] - 2).toFixed(1)} ${(o[1] + l).toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`
        : `Q${o[0].toFixed(1)} ${(o[1] + l * 1.7).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
    }
    O(d + 'Z', cap.dark, { w: 3.4, flat: 1, oc: cap.ink });
    const top = E(x - 1, cy - 2, w - 3, b - 4);
    F(top, cap.lit);
    DR.g.save();
    DR.g.clip(DR.P(top));
    F(patch(x - w * 0.25, cy - 3, w * 0.5, 7, P0.kind, 5), mix(cap.lit, cap.sun, 0.7));
    DR.g.restore();
    // növény és kő a tetőn, hogy magaslatnak látsszon
    if (spike) {
      clump(x + w * 0.5, cy + 3, 19, cap);
      clump(x + w * 0.5 - 23, cy + 8, 12, cap);
      for (const [u, v, h] of [
        [-0.66, 5, 14],
        [-0.1, 11, 12],
        [0.12, -5, 11]
      ])
        sprig(x + w * u, cy + v, h, 4, cap.deep);
    } else rock(x + w * 0.45, cy + 8, 17, lt(col, 0.1), 3);
    rock(x - w * 0.36, cy + 6, 13, lt(col, 0.12), 6);
    // lehullott kövek a fal tövében
    rock(x - w * 0.82, y - 6, 11, col, 2);
    rock(x + w * 0.74, y + 4, 14, col, 4);
    rock(x + w * 0.74 + 19, y + 3, 8, col, 5, 2);
  }
  // szabad-e a hely díszletnek (a = út fél szélessége + ráhagyás)
  const room = (L0, cen, hw, rc) => (x, y, r) =>
    ![...(L0.slabs || []), ...(L0.fields || [])].some(f => Math.abs(f[0] * 100 - x) < f[2] * 100 + r && Math.abs(f[1] * 100 - y) < f[3] * 100 + r) &&
    !(L0.runway && Math.abs(y - L0.runway[0] * 100) < L0.runway[1] * 100 + 24 + r) &&
    !(L0.cliffs || []).some(q => Math.abs(q[0] * 100 - x) < q[2] * 100 + r && y > q[1] * 100 - 90 - r * 0.3 && y < q[1] * 100 + 24 + r) &&
    rc.every(v => Math.hypot(v[0] - x, v[1] - y) > 88 + r) &&
    cen.every(o => o.every(q => Math.hypot(q.x - x, q.y - y) > hw + r)) &&
    (L0.id < 4 ||
      (!(L0.gim || []).some(q => Math.abs(q.x * 100 - x) < 105 + r && y > q.z * 100 - 90 && y < q.z * 100 + 150 + r) &&
        !(L0.tnt || []).some(q => Math.abs(q[0] * 100 - x) < 40 + r && y > q[1] * 100 - 50 && y < q[1] * 100 + 110 + r))) &&
    L0.pads.every(p => Math.hypot(p[0] * 100 - x, p[1] * 100 - y) > (L0.id < 4 ? 96 : 112) + r * 0.6);
  // búzatábla: sorok, vastag kontúrral
  function wheat(x, y, w, h) {
    O(`M${x - w} ${y - h}L${x + w} ${y - h + 4}L${x + w + 8} ${y + h}L${x - w - 6} ${y + h - 4}Z`, '#a8692f', { w: 3.4, x: 0, y: 10, h: 0 });
    const R = Math.round(h / 13);
    for (let r = 0; r < R; r++) {
      const yy = y - h + 26 + (r * (2 * h - 30)) / R;
      let d = `M${x - w + 6} ${yy + 6}`,
        e = '';
      for (let k = 0, px = x - w + 6; px < x + w - 6; k++, px += 13) {
        const q = 22 + 8 * H2(k, r);
        d += `L${px + 3} ${yy - q}L${px + 9} ${yy - q + 5}`;
        e += `M${px + 5} ${yy - q + 7}v${q * 0.55}`;
      }
      d += `L${x + w - 4} ${yy + 6}Z`;
      O(d, r % 2 ? '#f3bf3c' : '#e8ad2e', { w: 2.4, x: 0, y: 9, h: 0, oc: '#6b431a' });
      L(e, 2.6, '#ffe38a');
    }
  }
  // ---- apróságok a szabad helyekre ----
  function litter(W, H, L0, P0, free, th) {
    const g = P0.g;
    for (let i = 0; i < 620; i++) {
      const x = rn(W / 2 - 20),
        y = rn(H / 2 - 20),
        q = rr();
      if (!free(x, y, 12)) continue;
      if (P0.kind === 'spike') {
        if (q < 0.66) sprig(x, y, 11 + rr() * 9, 3 + ((rr() * 3) | 0), q < 0.3 ? g.dark : q < 0.48 ? mix(g.deep, g.dark, 0.4) : g.sun);
        else if (q < 0.72) rock(x, y, 7 + rr() * 9, i % 2 ? '#b3b0a6' : '#9aa0a8', i, 2.4);
        else if (q < 0.79) {
          const col = [
            ['#ffffff', '#ffc83a'],
            ['#ffd84a', '#e07a1e'],
            ['#ff8fb4', '#fff0a0']
          ][i % 3];
          for (let k = 0; k < 3; k++) {
            const a = x + rn(17),
              b = y + rn(9);
            L(`M${a} ${b}v-7`, 2.2, g.deep);
            F(E(a, b - 10, 5.6), g.ink);
            F(E(a, b - 10, 4.2), col[0]);
            F(E(a, b - 10, 1.7), col[1]);
          }
        }
      } else if (P0.rocky) {
        if (q < 0.3) L(`M${x - 34} ${y}q18 -9 34 -1t30 -2`, 3.4, g.dark);
        else if (q < 0.42) {
          L(`M${x - 34} ${y}q18 -9 34 -1t30 -2`, 3.4, g.sun);
        } else if (q < 0.5) rock(x, y, 8 + rr() * 12, P0.rocky[i % 3], i, 2.6);
        else if (q < 0.58) {
          sprig(x, y + 1.5, 19, 5, g.ink);
          sprig(x, y, 16, 5, i % 2 ? '#a89a3a' : '#c4a63e');
        }
      } else if (th === 'snow') {
        if (q < 0.24) L(`M${x - 30} ${y}q16 -10 32 -1t28 -2`, 3.6, g.dark);
        else if (q < 0.3) rock(x, y, 8 + rr() * 9, '#8f97b8', i, 2.6);
        else if (q < 0.35) {
          sprig(x, y + 1.5, 19, 5, g.ink);
          sprig(x, y, 16, 5, '#a8a078');
        } else if (q < 0.39) for (let k = 0; k < 6; k++) F(E(x + k * 15, y + (k & 1 ? 5 : -2), 4.6, 2.8), g.deep);
      } else {
        // romváros: repedések, téglák, gaz, papírok
        if (q < 0.13) L(`M${x} ${y}l12 5l5 11l13 3M${x + 12} ${y + 5}l10 -7`, 2.6, g.deep);
        else if (q < 0.2) rock(x, y, 7 + rr() * 9, i % 2 ? '#b5aab0' : '#8f8494', i, 2.4);
        else if (q < 0.27) at(x, y, () => O(RR(-9, -5, 18, 10, 1.5), '#c5654a', { w: 2.2, x: 2, y: 3, h: 1.4 }), rn(0.7));
        else if (q < 0.42) {
          sprig(x, y + 1.5, 17, 5, g.ink);
          sprig(x, y, 14, 5, i % 2 ? '#7f9a3c' : '#98b04a');
        } else if (q < 0.45) at(x, y, () => O('M-8 -6L7 -8L9 5L-6 7Z', '#efe6d2', { w: 1.8, x: 1, y: 2, h: 0 }), rn(1));
      }
    }
  }
  // járda: nagy, sík kőlapok az út két oldalán
  function pavement(runs, g) {
    for (const [r, sg] of runs) {
      const p = even(r, 40),
        a2 = (v, d) => [v.x + v.nx * sg * d, v.y + v.ny * sg * d];
      ribbon(DR.g, r.map(v => a2(v, 2)), r.map(v => a2(v, 63)), OUT);
      ribbon(DR.g, r.map(v => a2(v, 4)), r.map(v => a2(v, 59)), '#7d7288');
      p.forEach((v, i) => {
        const n = p[i + 1];
        if (!n) return;
        const S0 = (d0, d1, col, u) => {
          const q = [a2(v, d0), a2(n, d0), a2(n, d1), a2(v, d1)],
            mx = (q[0][0] + q[2][0]) / 2,
            my = (q[0][1] + q[2][1]) / 2,
            z = q.map(w => [mx + (w[0] - mx) * u, my + (w[1] - my) * u]);
          F(Q(...z), dk(col, 0.28));
          F(Q(...z.map(w => [w[0] - 0.6, w[1] - 3.2])), col);
        };
        S0(4, 19, i % 2 ? '#d9cfd0' : '#c9bec4', 0.97); // szegélykő
        const h = H2(i, sg + 3);
        if (h < 0.09) {
          const [x, y] = a2(v, 40);
          sprig(x + 14, y + 6, 21, 5, g.ink);
          sprig(x + 14, y + 4, 18, 5, '#7f9a3c');
        } else S0(21, 57, ['#b0a4ae', '#bdb1b6', '#a498a6'][Math.floor(h * 3)], 0.93);
      });
    }
  }
  const HW = 104;
  function paint(c, L0, T, paths) {
    const W = L0.w * 200,
      H = L0.h * 200,
      th = L0.theme,
      P0 = LAND[th],
      g = P0.g,
      ice = th === 'snow';
    seed(21 + L0.id * 12);
    field(c, W, H, P0, th === 'air');
    if (th === 'ruin') {
      // régi kövezet foltokban
      for (let r = -Math.ceil(H / 88); r < H / 88; r++)
        for (let q = -Math.ceil(W / 148) - 1; q < W / 148; q++) {
          const x = q * 74 + (r & 1 ? 37 : 0),
            y = r * 44,
            n = fb(x / 430 + 3, y / 300 + 8),
            h = H2(q + 60, r + 60);
          if (n < 0.52 || h > 0.9) continue;
          F(RR(x + 2, y + 2, 70, 40, 6), g.deep);
          F(RR(x + 2, y, 70, 38, 6), [g.mid, mix(g.mid, g.lit, 0.5), mix(g.mid, g.dark, 0.5)][Math.floor(h * 3.3) % 3]);
        }
    }
    for (const q of L0.cliffs || []) cliff(c, q[0] * 100, q[1] * 100, q[2] * 100, P0);
    for (const q of L0.fields || []) wheat(q[0] * 100, q[1] * 100, q[2] * 100, q[3] * 100);
    (L0.slabs || []).forEach(([x, z, a, b], i) => slab(c, (x - a) * 100, (z - b) * 100, a * 200, b * 200, i + 2, g));
    const rc = river(c, L0, P0, ice),
      ry = L0.runway && L0.runway[0] * 100,
      rh = L0.runway && L0.runway[1] * 100,
      nearB = (x, y) => rc.some(v => Math.hypot(v[0] - x, v[1] - y) < 100),
      R = road(c, paths, HW, (x, y) => (L0.runway ? Math.abs(y - ry) < rh + 30 : nearB(x, y))),
      { cen, runs } = R,
      free = room(L0, cen, HW, rc);
    if (th === 'ruin') pavement(runs, g);
    const s = surface(c, R, P0, W);
    if (th === 'green' || th === 'sand' || th === 'snow') pebbles(cen, P0, th === 'green' ? 1 : 0.8);
    if (th === 'ruin') asphalt(cen, P0);
    if (th === 'air') taxi(cen, P0);
    if (th === 'snow' || th === 'sand')
      for (const o of cen)
        for (const d of [-32, 32]) {
          // keréknyom: megszakadó sötét csík
          let on = '';
          o.forEach((q, i) => {
            const v = nz(i * 0.08, d) > 0.4,
              x = q.x - q.ty * (d + 5 * Math.sin(i * 0.06)),
              y = q.y + q.tx * (d + 5 * Math.sin(i * 0.06)) + 5;
            if (v) on += `${on ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
            if ((!v || i === o.length - 1) && on) {
              if (on.includes('L')) L(on, 9, P0.r[1]);
              on = '';
            }
          });
        }
    s.done();
    if (th === 'green' || th === 'air') fringe(runs, g, th === 'air' ? 0.45 : 1);
    if (th === 'sand') rocks(runs, P0);
    if (ice) snowlip(runs, P0);
    if (L0.runway) {
      runway(c, W, ry, rh, g);
      for (const o of cen)
        o.forEach((q, i) => {
          const d = Math.abs(q.y - ry);
          if (d < rh + 14 && i % 4 < 2) at(q.x, q.y, () => F('M-6 -4h12v8h-12Z', '#ffc93a'), Math.atan2(q.ty, q.tx));
        });
    }
    const br = [];
    if (rc.length)
      cen.forEach(o => {
        let b = { d: 1e9 };
        for (const q of o)
          for (const v of rc) {
            const d = Math.hypot(q.x - v[0], q.y - v[1]);
            if (d < b.d) b = { d, x: q.x, y: q.y, a: Math.atan2(q.ty, q.tx) };
          }
        if (b.d < 40) br.push(b);
      });
    for (const b of br) bridge(c, b, ice ? ['#34477c', '#7fb4e6', '#4f78c0'] : ['#0f4d6c', '#2a93bd', '#1a6c94']);
    litter(W, H, L0, P0, free, th);
    return { free, bridges: br.map(b => [b.x / 100, b.y / 100]) };
  }
  // aszfalt: foltok, felezővonal, repedés, zebra
  function asphalt(cen, P0) {
    const line = (o, d, len, gap, w, col) => {
      for (let i = 4; i + len < o.length; i += len + gap) {
        if (H2(i, d) < 0.14) continue;
        const p = o.slice(i, i + len).map((q, k) => `${k ? 'L' : 'M'}${(q.x - q.ty * d).toFixed(1)} ${(q.y + q.tx * d + 4).toFixed(1)}`);
        const g = DR.g;
        g.save();
        L(p.join(''), w, col);
        g.restore();
      }
    };
    for (const o of cen) {
      for (let i = 14; i < o.length; i += 27) {
        const q = o[i],
          d = rn(56);
        at(q.x - q.ty * d, q.y + q.tx * d, () => F(patch(0, 0, 32 + rr() * 16, 18 + rr() * 8, 'block', i), i % 2 ? P0.r[1] : P0.r[0]), Math.atan2(q.ty, q.tx));
      }
      line(o, 0, 5, 5, 8, '#f3d77a');
      line(o, -80, 22, 6, 4.5, '#b9b3c4');
      line(o, 78, 22, 6, 4.5, '#b9b3c4');
      for (let i = 9; i < o.length; i += 14) {
        const q = o[i],
          d = rn(80),
          x = q.x - q.ty * d,
          y = q.y + q.tx * d;
        if (H2(i, 2) < 0.6) L(`M${x} ${y}l13 6l4 11l14 4M${x + 13} ${y + 6}l11 -8`, 2.8, '#322e42');
        else if (H2(i, 2) > 0.84) {
          F(blob(x, y + 2, 30, 0.42, i), '#2f2b40');
          F(blob(x, y, 26, 0.38, i), '#6f9cc0');
          F(blob(x - 4, y - 2, 15, 0.26, i), '#b4dcec');
        }
      }
    }
    for (const t of [0.34, 0.72]) {
      const o = cen[0],
        q = o[Math.floor(o.length * t)];
      at(q.x, q.y + 3, () => { for (let y = -84; y < 80; y += 29) F(RR(-34, y, 68, 17, 2), '#ece4dc'); }, Math.atan2(q.ty, q.tx));
    }
  }
  // gurulóút: betontáblák fugái, sárga vezetővonal
  function taxi(cen, P0) {
    for (const o of cen) {
      for (let i = 7; i < o.length; i += 13) {
        const q = o[i];
        at(q.x, q.y, () => L('M0 -112V112', 3.4, P0.r[0]), Math.atan2(q.ty, q.tx));
        if (H2(i, 4) > 0.72) F(patch(q.x + rn(50), q.y + rn(50), 34, 17, 'wave', i), P0.r[1]);
        if (H2(i, 6) > 0.7) L(`M${q.x + rn(60)} ${q.y + rn(60)}l12 6l4 10l13 4`, 2.6, '#6f717e');
      }
      const d = o.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${(q.y + 4).toFixed(1)}`).join('');
      L(d, 13, '#5b5c6b');
      L(d, 7.5, '#ffc93a');
    }
  }
  function slab(c, x, y, w, h, sd, g) {
    O(RR(x, y, w, h, 9), '#7c7e8a', { w: 4, flat: 1 });
    const nx = Math.max(1, Math.round(w / 110)),
      ny = Math.max(1, Math.round(h / 76));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const a = x + (i * w) / nx,
          b = y + (j * h) / ny,
          k = H2(i + sd, j + sd * 3),
          col = ['#b4b5bb', '#bfbfc2', '#a9abb4'][Math.floor(k * 3)];
        F(RR(a + 3, b + 3, w / nx - 6, h / ny - 6, 4), col);
        if (k > 0.78) L(`M${a + 20} ${b + 20}l13 6l4 11l14 4`, 2.4, '#82848f');
        if (k < 0.2) F(patch(a + w / nx / 2, b + h / ny / 2, 28, 13, 'wave', i + j), '#8f919c');
      }
    for (let X0 = x + 6; X0 < x + w; X0 += 17) {
      const q = 12 + rr() * 9;
      if (rr() < 0.8) {
        sprig(X0, y + h + 6, q + 3, 4, g.ink);
        sprig(X0, y + h + 5, q, 4, rr() < 0.5 ? g.deep : g.dark);
      }
    }
  }
  function runway(c, W, y, h, g) {
    const x0 = -W / 2 - 30,
      w = W + 60,
      N = '#fff6e0';
    F(`M${x0} ${y - h - 14}h${w}v${h * 2 + 28}h${-w}Z`, OUT);
    F(`M${x0} ${y - h - 10}h${w}v${h * 2 + 20}h${-w}Z`, '#b9b6bd');
    F(`M${x0} ${y - h}h${w}v${h * 2}h${-w}Z`, '#51516a');
    F(`M${x0} ${y - h}h${w}v13h${-w}Z`, '#3f3e55');
    c.save();
    c.beginPath();
    c.rect(x0, y - h, w, h * 2);
    c.clip();
    for (let i = 0; i < 34; i++) F(patch(rn(W / 2), y + rn(h), 70 + rr() * 70, 22 + rr() * 16, 'wave', i), i % 2 ? '#5a5a74' : '#494963');
    L(`M${x0} ${y - h + 22}h${w}M${x0} ${y + h - 13}h${w}`, 6, N);
    for (let x = -W / 2 + 400; x < W / 2 - 460; x += 150) F(RR(x, y - 7, 88, 14, 3), N);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) F(RR(s * (W / 2 - 200) - 60, y - h + 34 + (i * (h * 2 - 58)) / 5, 120, (h * 2 - 58) / 5 - 12, 3), N);
    c.fillStyle = N;
    c.font = '800 84px Barlow, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [x, t, a] of [
      [-W / 2 + 318, '09', Math.PI / 2],
      [W / 2 - 318, '27', -Math.PI / 2]
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillText(t, 0, 0);
      c.restore();
    }
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * (W / 2 - 480 - rr() * 560),
        yy = y + rn(42);
      L(`M${x - 130} ${yy}q130 -7 260 0`, 8, '#37364c');
      L(`M${x - 110} ${yy + 24}q120 -6 240 1`, 7, '#37364c');
    }
    c.restore();
    for (let x = -W / 2 + 10; x < W / 2; x += 24)
      for (const s of [-1, 1]) {
        const q = 12 + rr() * 10,
          Y = s > 0 ? y + h + 18 : y - h - 8;
        if (rr() < 0.72) {
          sprig(x, Y + 1.5, q + 3, 5, g.ink);
          sprig(x, Y, q, 5, rr() < 0.5 ? g.dark : g.deep);
        }
      }
    for (let x = -W / 2 + 60; x < W / 2; x += 190)
      for (const s of [-1, 1]) {
        const Y = y + s * (h + 19),
          col = s < 0 ? '#ffd76a' : '#7fdcff';
        F(E(x, Y, 24, 15), col, 0.28);
        O(E(x, Y, 7.5, 6.4), col, { w: 3, flat: 1 });
        F(E(x - 2, Y - 2, 2.6, 2.2), '#fff');
      }
  }
  // ======================= NÖVÉNYEK =======================
  const T0 = MAP.TREES,
    P1 = MAP.PROPS,
    over = (o, k, ok, f) => {
      const old = o[k];
      o[k] = (i, T) => (G2.on && T && ok(T) ? f(i || 0, T) : old(i, T));
    },
    green = T => !T.asphalt && !T.ice && !(T.map && T.map.tree),
    LEAF = [
      ['#2f6b22', '#4a9429', '#74bb34', '#a8dd4c'],
      ['#2a6632', '#3f8f3c', '#66b648', '#9cd860'],
      ['#4a6f1c', '#6f9a26', '#9cc238', '#cfe05a']
    ];
  const shade = (a, b, dx) => F(E(dx || 8, 3, a, b), '#1f2a14', 0.34);
  over(T0, 'tree', green, i => {
    const C0 = LEAF[i % 3],
      k = i % 2;
    shade(58, 17, 14);
    O('M-13 4Q-6 -12 -9 -48H11Q7 -16 17 3Q9 7 4 2Q-1 9 -5 3Q-9 7 -13 4Z', '#8f5a30', { w: 3, x: 7, y: 0, h: 0 });
    const B = k
        ? [
            [-26, -62, 26, 21],
            [27, -64, 25, 20],
            [0, -92, 33, 27]
          ]
        : [
            [-24, -58, 25, 19],
            [25, -60, 26, 20],
            [-4, -84, 31, 25],
            [16, -106, 20, 16]
          ],
      ps = B.map(([x, y, a, b], n) => leafy(x, y, a, b, Math.round(a / 2.3), 9, i * 5 + n));
    for (const d of ps) L(d, 6.6, INKG);
    for (const d of ps) F(d, C0[0]);
    B.forEach(([x, y, a, b], n) => F(leafy(x - 3, y - 5, a * 0.86, b * 0.8, Math.round(a / 2.6), 7, i + n * 3), C0[1]));
    B.forEach(([x, y, a, b], n) => F(leafy(x - a * 0.24, y - b * 0.4, a * 0.56, b * 0.46, Math.round(a / 3.4), 6, i * 2 + n), C0[2]));
    B.forEach(([x, y, a, b], n) => F(leafy(x - a * 0.38, y - b * 0.62, a * 0.22, b * 0.16, 6, 4, n), C0[3]));
    if (k)
      for (const [x, y] of [
        [-34, -56],
        [-9, -74],
        [22, -58],
        [14, -98],
        [36, -74],
        [-16, -100]
      ])
        O(E(x, y, 5.2), '#e0402c', { w: 2.2, x: 1.6, y: 1.6, h: 1.2 });
  });
  over(T0, 'bush', green, i => {
    const C0 = LEAF[(i + 1) % 3],
      B = [
        [-19, -13, 17, 12],
        [18, -12, 18, 12],
        [0, -22, 21, 15]
      ],
      ps = B.map(([x, y, a, b], n) => leafy(x, y, a, b, 8, 8, i * 3 + n));
    shade(42, 11, 7);
    for (const d of ps) L(d, 6, INKG);
    for (const d of ps) F(d, C0[0]);
    B.forEach(([x, y, a, b], n) => F(leafy(x - 2, y - 4, a * 0.82, b * 0.76, 7, 6, n + i), C0[1]));
    B.forEach(([x, y, a, b], n) => F(leafy(x - a * 0.22, y - b * 0.45, a * 0.5, b * 0.4, 6, 5, n), C0[2]));
    if (i % 3 === 1) for (const [x, y] of [[-24, -14], [-5, -26], [14, -18], [27, -10]]) O(E(x, y, 4), '#ff8fb4', { w: 2, x: 1, y: 1, h: 1 });
    if (i % 3 === 2) for (const [x, y] of [[-20, -18], [2, -14], [20, -20]]) O(E(x, y, 4), '#e0402c', { w: 2, x: 1, y: 1, h: 1 });
  });
  const fir = (snow, i) => {
    const C0 = snow ? ['#24564e', '#34776a', '#4f9a86'] : ['#1f5a36', '#2f8046', '#58a855'],
      ink = snow ? '#1c2c50' : '#17321c';
    shade(38, 12, 10);
    O('M-7 4V-16H8V4Q0 8 -7 4Z', '#7a4a2c', { w: 3, x: 4, y: 0, h: 0 });
    const tier = (y, w, h, sd) => {
      const n = 5;
      let d = `M0 ${y - h}L${w} ${y - 3}`;
      for (let k = 0; k < n; k++) {
        const a = w - (k * 2 * w) / n,
          b = w - ((k + 1) * 2 * w) / n,
          v = 7 * (1 - Math.abs((k + 0.5) / n - 0.5));
        d += `L${((a + b) / 2 + 3).toFixed(1)} ${(y + 5 + v + 3 * H2(k, sd)).toFixed(1)}L${b.toFixed(1)} ${(y - 3 + v * 0.4).toFixed(1)}`;
      }
      return d + 'Z';
    };
    for (const [y, w, h, n] of [
      [-12, 39, 46, 1],
      [-38, 32, 42, 2],
      [-62, 25, 38, 3],
      [-84, 17, 34, 4]
    ]) {
      const d = tier(y, w, h, n + i),
        g = DR.g;
      O(d, C0[1], { w: 3, flat: 1, oc: ink });
      g.save();
      g.clip(DR.P(d));
      F(`M${w * 0.16} ${y - h}L${w * 1.2} ${y + 14}H${-w * 0.2}Z`, C0[0]);
      if (snow) {
        F(`M0 ${y - h - 4}L${w * 0.62} ${y - 15}Q${w * 0.3} ${y - 7} ${w * 0.1} ${y - 15}Q${-w * 0.2} ${y - 2} ${-w * 0.44} ${y - 10}Q${-w * 0.7} ${y - 2} ${-w * 1.05} ${y - 5}Z`, '#f6fbff');
        F(`M0 ${y - h - 4}L${w * 0.62} ${y - 15}Q${w * 0.3} ${y - 7} ${w * 0.16} ${y - 14}Z`, '#b8d0f0');
      } else F(`M-2 ${y - h + 4}L${-w * 0.94} ${y - 3}L${-w * 0.5} ${y - 5}L${-w * 0.12} ${y - h * 0.5}Z`, C0[2]);
      g.restore();
    }
  };
  over(T0, 'pine', green, i => fir(0, i));
  over(T0, 'spine', T => T.ice, i => fir(1, i));
  over(T0, 'rock', green, i => {
    shade(38, 10, 8);
    rock(4, 3, 27, ['#a9a7a0', '#9aa0a8', '#b0a898'][i % 3], i + 2, 3.2);
    rock(-21, 7, 13, '#8f9298', i + 5, 2.8);
    sprig(-30, 9, 13, 4, '#3f7a1c');
    sprig(26, 9, 15, 5, '#5f9a22');
  });
  over(T0, 'dead', T => T.asphalt, i => {
    shade(40, 11, 10);
    const br = [
      ['M0 3Q-5 -28 2 -58', 12],
      ['M0 -24Q-16 -38 -23 -66M1 -40Q14 -50 25 -78', 7.5],
      ['M2 -54Q-3 -72 -9 -92M2 -54Q10 -70 10 -92M-15 -44Q-27 -45 -37 -56M16 -58Q27 -58 36 -68', 5]
    ];
    for (const [d, w] of br) L(d, w + 6, OUT);
    for (const [d, w] of br) L(d, w, '#7a5666');
    for (const [d, w] of br) {
      DR.g.save();
      DR.g.translate(-w * 0.2, -0.5);
      L(d, w * 0.34, '#b08a92');
      DR.g.restore();
    }
    const col = ['#e07a2e', '#c8512c', '#f0a83a'];
    for (let k = 0; k < 11; k++) {
      const [x, y] = [[-24, -68], [25, -80], [-9, -94], [11, -94], [-38, -57], [37, -69], [-18, -54], [20, -62], [3, -76], [-30, -72], [31, -84]][k];
      if (H2(k, i) < 0.3) continue;
      O(leafy(x, y, 6, 4.4, 5, 5, k + i), col[(k + i) % 3], { w: 2.2, x: 2, y: 2, h: 0 });
    }
  });
  // ======================= A ROMVÁROS HÁZAI =======================
  // Fakó, poros színek, hogy a szürke városba simuljanak. Kevés, nagy részlet: homlokzat, oldalfal, párkány, három szint; a teteje letört vagy cserepes
  function win(x, y, w, h, k, wall) {
    O(RR(x - w - 3, y - h - 3, w * 2 + 6, h * 2 + 6, 2), lt(wall, 0.34), { w: 2.4, flat: 1 });
    const d = RR(x - w, y - h, w * 2, h * 2, 1);
    if (k === 2) {
      F(d, '#d9a45e');
      F(`M${x - w} ${y + h}V${y - h * 0.1}L${x + w} ${y - h * 0.5}V${y + h}Z`, '#ecc98c');
    } else F(d, '#33304e');
    if (k === 0) F(Q([x - w, y - h], [x + w * 0.5, y - h], [x - w, y + h * 0.5]), '#7c8aa4');
    if (k === 3) {
      F(Q([x - w, y - h], [x + w, y - h], [x + w, y - h * 0.5], [x + w * 0.2, y - h * 0.1], [x - w * 0.3, y - h * 0.6], [x - w, y]), '#7c8aa4');
    }
    if (k !== 3) L(`M${x} ${y - h}V${y + h}M${x - w} ${y - h * 0.15}H${x + w}`, 2.4, dk(wall, 0.46));
    if (k === 1) {
      // bedeszkázva
      for (const [a, b] of [
        [-0.55, 0.12],
        [0.35, -0.1]
      ])
        at(x, y + h * a, () => O(RR(-w - 4, -3.6, w * 2 + 8, 7.4, 1), '#8c7a74', { w: 2, x: 0, y: 2.4, h: 0 }), b);
    }
    O(RR(x - w - 5, y + h + 2, w * 2 + 10, 5.5, 1.5), lt(wall, 0.5), { w: 2, x: 0, y: 2, h: 0 });
  }
  function house(o) {
    const { w, d, h, col, v } = o,
      g = DR.g,
      side = dk(col, 0.32),
      x0 = -w,
      x1 = w * 0.36,
      x2 = x1 + d,
      sk = 0.3,
      Y = (x, y) => y - (x - x1) * sk, // az oldalfal rövidülése
      fl = h / 3;
    F(E(10, 5, w * 1.34, 24), '#1f1a30', 0.36);
    if (v === 0) {
      // cserepes sátortető, a bal sarka beszakadt
      const top = -h;
      O(Q([x1, 14], [x1, top], [x2, Y(x2, top)], [x2, Y(x2, 14)]), side, { w: 3.4, flat: 1 });
      O(Q([x0, 6], [x0, top], [x1, top], [x1, 14]), col, { w: 3.4, flat: 1 });
      const R = o.roof || '#75626e',
        ry = top - 44;
      O(Q([x1 + 5, top + 6], [x1 - 14, ry], [x2 - 16, Y(x2, ry) + 5], [x2 + 9, Y(x2, top) + 5]), dk(R, 0.36), { w: 3.4, flat: 1 });
      const rf = Q([x0 + 34, top + 6], [x0 + 26, top - 10], [x0 + 38, top - 14], [x0 + 32, top - 26], [x0 + 46, top - 28], [x0 + 44, ry], [x1 - 14, ry], [x1 + 5, top + 6]);
      // gerendák a lyukban
      for (const a of [0, 13, 26]) L(`M${x0 + 2 + a} ${top + 3}L${x0 + 22 + a * 0.8} ${ry + 6 + (26 - a) * 0.4}`, 9, OUT);
      for (const a of [0, 13, 26]) L(`M${x0 + 2 + a} ${top + 3}L${x0 + 22 + a * 0.8} ${ry + 6 + (26 - a) * 0.4}`, 4.4, '#7c6a68');
      O(rf, R, { w: 3.4, flat: 1 });
      g.save();
      g.clip(DR.P(rf));
      for (let r = 0; r < 4; r++)
        for (let q = -1; q < 9; q++) {
          const X0 = x0 + 20 + q * 15 + (r & 1 ? 7 : 0),
            y0 = ry + r * 13;
          F(`M${X0} ${y0}h14v7q-7 9 -14 0Z`, H2(q, r + 3) > 0.7 ? dk(R, 0.2) : H2(q, r) > 0.62 ? lt(R, 0.24) : lt(R, 0.08));
          L(`M${X0} ${y0 + 7}q7 9 14 0`, 2.2, dk(R, 0.5));
        }
      g.restore();
    } else {
      // letört felső szint: nagy, lépcsős törésvonal téglaszéllel
      const br = v === 1
          ? [[x0, -h * 0.74], [x0 + 16, -h * 0.72], [x0 + 21, -h * 0.86], [x0 + 38, -h * 0.84], [x0 + 45, -h * 1.0], [x1, -h * 1.02]]
          : [[x0, -h * 1.02], [x0 + 24, -h * 1.04], [x0 + 32, -h * 0.9], [x0 + 52, -h * 0.94], [x0 + 60, -h * 0.76], [x1, -h * 0.72]],
        sr = v === 1
          ? [[x1, -h * 1.02], [x1 + d * 0.4, Y(x1 + d * 0.4, -h * 0.98)], [x1 + d * 0.55, Y(x1 + d * 0.55, -h * 0.8)], [x2, Y(x2, -h * 0.78)]]
          : [[x1, -h * 0.72], [x1 + d * 0.45, Y(x1 + d * 0.45, -h * 0.78)], [x1 + d * 0.6, Y(x1 + d * 0.6, -h * 0.6)], [x2, Y(x2, -h * 0.62)]];
      // hátsó fal belülről
      O(Q([x0 + 8, -h * 0.6], [x0 + 10, -h * 0.94], [x0 + 40, -h * 0.98], [x1 + d * 0.7, -h * 0.98], [x2 - 4, -h * 0.8], [x2 - 4, -h * 0.5]), dk(col, 0.5), { w: 3, flat: 1 });
      O(Q([x1, 14], ...sr, [x2, Y(x2, 14)]), side, { w: 3.4, flat: 1 });
      O(Q([x0, 6], ...br, [x1, 14]), col, { w: 3.4, flat: 1 });
      const edge = (p, c0) => {
        for (let i = 0; i < p.length - 1; i++) {
          const [a, b] = [p[i], p[i + 1]],
            n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11));
          for (let k = 0; k < n; k++) F(RR(a[0] + ((b[0] - a[0]) * (k + 0.5)) / n - 5, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n + (k % 2 ? 1 : 3), 10, 6.4, 1), k % 2 ? c0 : lt(c0, 0.2));
        }
      };
      g.save();
      g.clip(DR.P(Q([x0, 6], ...br, [x1, 14])));
      edge(br, '#8d7278');
      g.restore();
      g.save();
      g.clip(DR.P(Q([x1, 14], ...sr, [x2, Y(x2, 14)])));
      edge(sr, '#66525e');
      g.restore();
      const [bx, by] = br[v === 1 ? 2 : 4];
      L(`M${bx} ${by}q-6 -10 -2 -19M${bx + 9} ${by}q3 -9 10 -14`, 5.4, OUT);
      L(`M${bx} ${by}q-6 -10 -2 -19M${bx + 9} ${by}q3 -9 10 -14`, 2.2, '#94808a');
    }
    // párkányok
    for (let r = 1; r < 3; r++) {
      const y = -fl * r + 5;
      O(Q([x0 - 3, y - 4], [x1 + 2, y - 2], [x1 + 2, y + 5], [x0 - 3, y + 3]), lt(col, 0.4), { w: 2, flat: 1 });
      F(Q([x1 + 2, y - 2], [x2, Y(x2, y - 2)], [x2, Y(x2, y + 5)], [x1 + 2, y + 5]), dk(col, 0.12));
      L(`M${x1 + 2} ${y + 5}L${x2} ${Y(x2, y + 5)}`, 2, OUT);
    }
    // ablakok: 2 oszlop nagyban
    const cw = (x1 - x0) / 2;
    for (let r = 1; r < 3; r++)
      for (let q = 0; q < 2; q++) {
        if (v && r === 2 && q === (v === 1 ? 0 : 1)) continue;
        win(x0 + cw * (q + 0.5), -fl * (r + 0.46) + 4, 10, fl * 0.27, [0, 1, 3, 0, 2, 1, 3][(r * 2 + q + v * 3) % 7], col);
      }
    for (let r = 1; r < (v ? 2 : 3); r++) {
      const x = x1 + d * 0.5;
      at(x, Y(x, -fl * (r + 0.46) + 6), () => {
        g.transform(0.78, -sk * 0.78, 0, 1, 0, 0);
        win(0, 0, 10, fl * 0.25, 1, side);
      });
    }
    // földszint: bolt ponyvával vagy kapu
    if (v !== 1) {
      const A = o.awn || '#7d5f68';
      O(RR(x0 + 8, -fl * 0.72, x1 - x0 - 16, fl * 0.72 + 9, 2), '#33304e', { w: 2.8, flat: 1 });
      F(Q([x0 + 12, -fl * 0.6], [x0 + 36, -fl * 0.6], [x0 + 18, 2], [x0 + 12, 2]), '#7c8aa4');
      O(Q([x0 - 2, -fl * 0.92], [x1, -fl * 0.92], [x1 + 9, -fl * 0.5], [x0 - 11, -fl * 0.5]), A, { w: 3, flat: 1 });
      const n = 6,
        a = i => x0 - 2 + ((x1 - x0 + 2) * i) / n,
        b = i => x0 - 11 + ((x1 - x0 + 20) * i) / n;
      for (let i = 0; i < n; i++) {
        if (i % 2) F(Q([a(i), -fl * 0.92 + 1], [a(i + 1), -fl * 0.92 + 1], [b(i + 1), -fl * 0.5], [b(i), -fl * 0.5]), '#aaa0a8');
        O(`M${b(i)} ${-fl * 0.5}H${b(i + 1)}V${-fl * 0.42}Q${(b(i) + b(i + 1)) / 2} ${-fl * 0.24} ${b(i)} ${-fl * 0.42}Z`, i % 2 ? '#aaa0a8' : A, { w: 2, flat: 1 });
      }
    } else {
      const x = x0 + cw * 0.56;
      O(`M${x - 15} 8V${-fl * 0.45}Q${x} ${-fl * 0.95} ${x + 15} ${-fl * 0.45}V11Z`, lt(col, 0.36), { w: 2.8, flat: 1 });
      O(`M${x - 10} 8V${-fl * 0.42}Q${x} ${-fl * 0.74} ${x + 10} ${-fl * 0.42}V10Z`, '#625260', { w: 2.4, x: 4, y: 0, h: 0 });
      F(E(x + 5, -8, 2), '#ffd24a');
      win(x0 + cw * 1.5, -fl * 0.42, 10, fl * 0.22, 3, col);
    }
    // borostyán és törmelék
    if (o.ivy)
      for (const [x, y, s] of [
        [x1 - 4, 0, 13],
        [x1 + 3, -18, 12],
        [x1 - 3, -37, 11],
        [x1 + 4, -55, 9],
        [x1 - 1, -70, 7]
      ]) {
        O(leafy(x, y, s, s * 0.8, 8, 6, y | 0), '#56624e', { w: 2.4, flat: 1, oc: INKG });
        F(leafy(x - 2, y - 3, s * 0.6, s * 0.45, 6, 5, 3), '#78846a');
      }
    for (const [x, y, a, k] of [
      [x0 - 6, 16, 11, 1],
      [x0 + 12, 20, 8, 2],
      [x2 - 6, 6, 12, 3],
      [x1 + 4, 23, 9, 4],
      [x2 + 8, 12, 7, 5]
    ])
      rock(x, y, a, k % 2 ? '#9c919b' : '#8a7078', k + v, 2.6);
  }
  const HS = [
    { w: 70, d: 46, h: 126, col: '#a2949a', v: 0, roof: '#75626e', ivy: 1 },
    { w: 68, d: 48, h: 140, col: '#8b8f9e', v: 1 },
    { w: 70, d: 46, h: 132, col: '#97868f', v: 2, awn: '#5f6f7c', ivy: 1 }
  ];
  over(P1, 'bld', T => T.asphalt, i => house(HS[i % 3]));
  over(T0, 'facade', T => T.asphalt, i => {
    at(-72, -4, () => house({ ...HS[(i * 2 + 1) % 3], col: i % 2 ? '#958ea2' : '#9f9290', ivy: 0 }));
    at(70, 2, () => house({ ...HS[i % 2 ? 2 : 0], h: 104, col: i % 2 ? '#a59896' : '#8a959c', roof: '#656880' }));
  });
  const prev = MAP.ground;
  MAP.ground = function (c, L0, T, paths, K) {
    if (!G2.on || !LAND[L0.theme]) return prev(c, L0, T, paths, K);
    DR.use(c);
    c.save();
    c.scale(K / 100, K / 100);
    c.translate(L0.w * 100, L0.h * 100);
    c.lineCap = c.lineJoin = 'round';
    c.imageSmoothingQuality = 'high';
    const r = paint(c, L0, T, paths);
    c.restore();
    return r;
  };
  MAP.CEL = { patch, leafy, sprig, rock, clump, even, LAND, house, HS };
})();
