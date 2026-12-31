// ===== FESTETT SIVATAG (2. pálya: Olajmező) ===== dűnék, szélfodrok, réteges falú vájatút, pálmák, sziklák
'use strict';
(() => {
  const { O, F, L, E, Q, RR, at, mix, dk, lt, OUT, C } = DR,
    { H2, nz, fb, dab, tuft, blob, rr, rn, seed } = MAP.GP;
  const sandy = T => G2.on && T.map && T.map.tree === 'palm';
  // homok, agyag és a lila árnyék színei
  const SAND = { deep: '#cf9350', dark: '#dda763', mid: '#efc684', lit: '#f7d79c', sun: '#fde7ba' },
    CLAY = ['#f0c283', '#d98a4e', '#bf6a3e', '#96493a', '#6d3338'],
    SHD = '#5a2f52',
    SD = SAND,
    CL = CLAY;
  // görbe menti sáv kitöltése
  const ribbon = (c, a, b, col, al) => {
    const p = new Path2D();
    a.forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1])));
    for (let i = b.length - 1; i >= 0; i--) p.lineTo(b[i][0], b[i][1]);
    p.closePath();
    c.globalAlpha = al === undefined ? 1 : al;
    c.fillStyle = col;
    c.fill(p);
    c.globalAlpha = 1;
  };
  // egy dűne: napos hát, éles gerinc, árnyékos lejtő
  function dune(c, x, y, a, b, k, al, col) {
    const [c1, c2, c3, c4, c5] = col || ['255,232,176', '178,98,68', '192,116,74', '190,120,80', '140,74,58'];
    const N = 26,
      rid = [],
      top = [],
      bot = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        u = t * 2 - 1,
        e = 1 - u * u,
        px = x + u * a,
        ry = y - b * e * (0.75 + 0.25 * Math.sin(t * 5 + k)) + Math.sin(t * 7 + k * 2) * 5 * e;
      rid.push([px + 16 * e, ry]);
      top.push([px - 30 * e, ry - b * 0.95 * e]);
      bot.push([px + 30 * e, ry + b * 1.25 * e]);
    }
    let q = c.createLinearGradient(0, y - b * 1.9, 0, y - b * 0.5);
    q.addColorStop(0, `rgba(${c1},0)`);
    q.addColorStop(1, `rgba(${c1},.8)`);
    ribbon(c, top, rid, q, al);
    q = c.createLinearGradient(0, y - b, 0, y + b * 0.4);
    q.addColorStop(0, `rgba(${c2},.62)`);
    q.addColorStop(0.45, `rgba(${c3},.36)`);
    q.addColorStop(1, `rgba(${c4},0)`);
    ribbon(c, rid, bot, q, al);
    c.globalAlpha = al;
    c.lineCap = 'round';
    for (const [dy, col, lw] of [
      [1.5, `rgba(${c5},.5)`, 3.4],
      [-1, 'rgba(255,240,200,.7)', 2.4]
    ]) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      rid.slice(6, -6).forEach((v, i) => (i ? c.lineTo(v[0], v[1] + dy) : c.moveTo(v[0], v[1] + dy)));
      c.stroke();
    }
  }
  // szögletes, réteges kő; m: 1 = nagyobb, repedésekkel
  function block(x, y, a, h, col, m) {
    F(E(x + a * 0.35, y + 2, a * 1.25, a * 0.34), SHD, 0.3);
    const j = i => 0.88 + H2(i, x + y) * 0.24,
      p = [
        [x - a, y + 1],
        [x - a * 0.92 * j(1), y - h * 0.55],
        [x - a * 0.45, y - h * j(2)],
        [x + a * 0.3, y - h * 0.94 * j(3)],
        [x + a * 0.86 * j(4), y - h * 0.5],
        [x + a, y + 1],
        [x + a * 0.4, y + a * 0.2],
        [x - a * 0.4, y + a * 0.22]
      ],
      k = [x + a * 0.05, y - h * 0.5];
    O(Q(...p), col, { w: 2.6, x: a * 0.2, y: 3, h: 0 });
    F(Q(p[1], p[2], p[3], k), lt(col, 0.36));
    F(Q(p[0], p[1], k, [x - a * 0.2, y + a * 0.18]), lt(col, 0.14));
    F(Q(p[3], p[4], p[5], [x + a * 0.4, y + a * 0.18], k), mix(col, SHD, 0.4));
    if (m) {
      L(`M${k[0]} ${k[1]}l${a * 0.1} ${h * 0.22}l${-a * 0.12} ${h * 0.2}`, 2, dk(col, 0.5));
      L(`M${p[1][0] + 3} ${p[1][1]}L${p[2][0]} ${p[2][1] + 2}L${p[3][0] - 2} ${p[3][1] + 2}`, 2, lt(col, 0.6));
    }
  }
  // tábla-hegy: egymásra rakott rétegek, törmelékszoknya
  function butte(x, y, w, h, sd, pal) {
    const CL = pal ? pal.cl : CLAY,
      SD = pal ? pal.sd : SAND;
    F(E(x + w * 0.16, y + 6, w * 1.2, h * 0.17), SHD, 0.32);
    const N = 13,
      edge = (t, s) => w * (1 - 0.3 * t ** 0.8) * (1 + (H2(Math.floor(t * 6), sd + s) - 0.5) * 0.14),
      LY = 6;
    O(
      `M${x - w} ${y + 2}L${x - edge(1, 1)} ${y - h}Q${x} ${y - h * 1.09} ${x + edge(1, 2)} ${y - h}L${x + w} ${y + 2}Q${x} ${y + h * 0.14} ${x - w} ${y + 2}Z`,
      CL[2],
      { w: 4, x: 0, y: 0, h: 0, flat: 1 }
    );
    for (let i = 0; i < LY; i++) {
      const t0 = i / LY,
        t1 = (i + 1) / LY,
        col = [CL[3], CL[2], CL[1], CL[2], CL[1], CL[0]][i],
        y0 = y - h * t0 + (i ? 0 : 3),
        y1 = y - h * t1,
        a0 = edge(t0, 1),
        a1 = edge(t1, 1),
        b0 = edge(t0, 2),
        b1 = edge(t1, 2),
        sag = h * 0.07;
      F(`M${x - a0} ${y0}L${x - a1} ${y1}Q${x} ${y1 + sag} ${x + b1} ${y1}L${x + b0} ${y0}Q${x} ${y0 + sag} ${x - a0} ${y0}Z`, col);
      F(`M${x + b0 * 0.42} ${y0 + sag * 0.6}L${x + b1 * 0.36} ${y1 + sag * 0.7}L${x + b1} ${y1}L${x + b0} ${y0}Z`, SHD, 0.3);
      F(`M${x - a0} ${y0}L${x - a1} ${y1}L${x - a1 * 0.62} ${y1 + sag * 0.5}L${x - a0 * 0.7} ${y0 + sag * 0.4}Z`, '#ffe2ac', 0.34);
      if (i % 2) L(`M${x - a0 + 2} ${y0}Q${x} ${y0 + sag} ${x + b0 - 2} ${y0}`, 1.8, dk(col, 0.36));
    }
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N,
        px = x - w * 0.8 + u * w * 1.6,
        t = H2(i, sd) * 0.6 + 0.12;
      L(`M${px} ${y - h * (t + 0.24)}l${rn(4)} ${h * 0.11}l${rn(5)} ${h * 0.12}`, 2, dk(CL[2], 0.5));
    }
    // homokos tető és törmelék
    const a = edge(1, 1),
      b = edge(1, 2);
    O(
      `M${x - a - 5} ${y - h + 4}Q${x - a * 0.5} ${y - h * 1.13} ${x} ${y - h * 1.1}Q${x + b * 0.6} ${y - h * 1.12} ${x + b + 5} ${y - h + 4}Q${x + b * 0.7} ${y - h + 13} ${x + b * 0.4} ${y - h + 8}Q${x} ${y - h + 17} ${x - a * 0.5} ${y - h + 9}Q${x - a * 0.8} ${y - h + 13} ${x - a - 5} ${y - h + 4}Z`,
      SD.lit,
      { w: 3, x: 3, y: 4, h: 0 }
    );
    F(E(x - a * 0.3, y - h * 1.05, a * 0.55, h * 0.03), '#fff3cf', 0.8);
    for (let i = 0; i < 7; i++) {
      const r = 7 + H2(i, sd + 4) * 11;
      block(x - w * 0.95 + (i / 6) * w * 1.9, y + 6 + H2(i, 3) * 7, r, r * 0.95, i % 2 ? CL[1] : CL[2]);
    }
  }
  // ---- NÖVÉNYEK, DÍSZLETEK ----
  const T0 = {};
  for (const k of ['palm', 'cactus', 'dry', 'mesa', 'rock']) T0[k] = MAP.TREES[k];
  const over = (o, k, f) => {
    const old = o[k];
    o[k] = (i, T) => (T && sandy(T) ? f(i, T) : old(i, T));
  };
  // pálmalevél: ívelt gerinc, fogazott levélkék
  function frond(l, up, dr, w, col) {
    const N = 11,
      a = [],
      b = [],
      m = [],
      pt = t => [l * t, -up * 4 * t * (1 - t) * 0.6 - up * t * 0.4 + dr * t * t];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        [x, y] = pt(t),
        [x2, y2] = pt(Math.min(1, t + 0.02)),
        q = Math.atan2(y2 - y || 0.01, x2 - x || 0.01),
        ww = w * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) ** 0.7,
        nx = -Math.sin(q),
        ny = Math.cos(q);
      m.push([x, y]);
      a.push([x - nx * ww * 0.55, y - ny * ww * 0.55], [x + Math.cos(q) * 5 - nx * ww * 0.2, y + Math.sin(q) * 5 - ny * ww * 0.2]);
      b.push([x + nx * ww + Math.cos(q) * 7, y + ny * ww + Math.sin(q) * 7], [x + Math.cos(q) * 7 + nx * ww * 0.35, y + Math.sin(q) * 7 + ny * ww * 0.35]);
    }
    const line = p => p.map((v, i) => (i ? 'L' : 'M') + v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(''),
      poly = p => line(p) + 'Z';
    O(poly([...a, ...b.reverse()]), col, { w: 3, x: 0, y: 0, h: 0, flat: 1 });
    F(poly([...m, ...a.slice().reverse()]), lt(col, 0.3));
    for (let i = 1; i < N; i++) L(`M${m[i][0]} ${m[i][1]}l5 ${w * 0.6}`, 1.4, dk(col, 0.35));
    L(line(m), 2.2, lt(col, 0.6));
  }
  over(MAP.TREES, 'palm', i => {
    const s = i === 1 ? -1 : 1,
      h = [118, 104, 128][i % 3],
      lean = [26, 30, 18][i % 3];
    at(0, 0, () => {
      F(E(14, 4, 40, 11), SHD, 0.32);
      DR.g.save();
      DR.g.scale(s, 1);
      const X = t => lean * t * t,
        W = t => 9.5 - 3.6 * t + (t < 0.12 ? (0.12 - t) * 45 : 0);
      let l = '',
        r = '';
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        l += `${k ? 'L' : 'M'}${X(t) - W(t)} ${3 - h * t}`;
        r = `L${X(t) + W(t)} ${3 - h * t}` + r;
      }
      O(l + r + 'Z', '#b07a48', { w: 3.4, x: 5, y: 0, h: 0 });
      for (let k = 1; k < 13; k++) {
        const t = k / 13,
          x = X(t),
          w = W(t),
          y = 3 - h * t;
        F(`M${x - w - 1.5} ${y - 3}Q${x} ${y + 5} ${x + w + 1.5} ${y - 3}L${x + w} ${y + 1}Q${x} ${y + 9} ${x - w} ${y + 1}Z`, '#6d4028', 0.85);
        F(`M${x - w + 1} ${y - 5}Q${x - w * 0.4} ${y - 1} ${x} ${y - 1.5}L${x} ${y - 4}Q${x - w * 0.4} ${y - 4} ${x - w + 1} ${y - 8}Z`, '#e6b57a', 0.75);
      }
      const cx = X(1),
        cy = 4 - h,
        G = ['#3f7f33', '#56a03a', '#74b83f'];
      // hátsó, középső, elülső levelek
      for (const [d, l1, up, dr, c0] of [
        [-1, 50, 30, 20, 0],
        [1, 52, 32, 18, 0],
        [-1, 34, 46, 4, 0],
        [1, 30, 48, 2, 0],
        [-1, 66, 30, 34, 1],
        [1, 68, 28, 32, 1],
        [-1, 56, 14, 58, 1],
        [1, 54, 12, 58, 1],
        [-1, 60, 40, 24, 2],
        [1, 62, 40, 26, 2],
        [1, 24, 20, 58, 2],
        [-1, 26, 20, 60, 2]
      ]) {
        DR.g.save();
        DR.g.translate(cx, cy);
        DR.g.scale(d, 1);
        frond(l1, up, dr, 16, G[c0]);
        DR.g.restore();
      }
      for (const [x, y] of [
        [-7, 5],
        [6, 7],
        [0, 11]
      ]) {
        O(E(cx + x, cy + y, 5.4), '#8a4f2a', { w: 2.2, x: 2, y: 2, h: 0 });
        F(E(cx + x - 1.6, cy + y - 1.8, 1.7), '#e8b27c');
      }
      DR.g.restore();
      const g = DR.g;
      for (const x of [-15, 13]) tuft(g, x, 6, 13, 4, ['#8f9a3a', '#b3b04c', '#6f8432']);
    });
  });
  over(MAP.TREES, 'cactus', i => {
    F(E(12, 4, 34, 9), SHD, 0.32);
    const g = DR.g,
      c0 = ['#4f9a4a', '#5aa648', '#46905a'][i % 3],
      limb = (d, w) => {
        L(d, w + 6, OUT);
        L(d, w, dk(c0, 0.22));
        g.save();
        g.translate(-w * 0.12, 0);
        L(d, w * 0.68, c0);
        g.translate(-w * 0.13, 0);
        L(d, w * 0.26, lt(c0, 0.42));
        g.translate(w * 0.4, 0);
        L(d, 1.8, dk(c0, 0.42));
        g.restore();
      };
    g.lineJoin = g.lineCap = 'round';
    limb('M-2 -26Q-25 -24 -25 -38V-54', 12);
    if (i !== 1) limb('M2 -40Q26 -38 26 -52V-68', 12);
    limb(`M0 0V${i === 1 ? -62 : -80}`, 22);
    for (let k = 0; k < 7; k++)
      for (const x of [-7, 1, 8]) L(`M${x} ${-9 - k * 10}l-3 -3M${x} ${-9 - k * 10}l3 -3`, 1.2, '#fff2cf');
    const fl = (x, y) => {
      for (let k = 0; k < 5; k++) {
        const a = -2.9 + k * 0.66;
        O(E(x + Math.cos(a) * 5, y + Math.sin(a) * 4, 3.8, 3.2), k % 2 ? '#ff8fb4' : '#f46a9c', { w: 1.5, h: 0, x: 0, y: 0, flat: 1 });
      }
      F(E(x, y - 1, 2.4), '#ffe27a');
    };
    fl(0, i === 1 ? -74 : -92);
    if (i !== 1) fl(26, -76);
    block(-13, 5, 8, 7, CL[1]);
    tuft(g, 14, 6, 12, 4, ['#a8923e', '#c9b054', '#86803a']);
  });
  over(MAP.TREES, 'dry', i => {
    F(E(6, 3, 28, 8), SHD, 0.28);
    const g = DR.g,
      cs = i % 2 ? ['#8c8a38', '#b0a748', '#d2c265', '#746f30'] : ['#b8803a', '#d9a650', '#f0c878', '#95602e'];
    g.save();
    g.lineJoin = 'round';
    seed(31 + i);
    for (const [o, c1] of [
      [4, [OUT]],
      [0, cs]
    ]) {
      seed(31 + i);
      g.save();
      if (o) {
        g.shadowColor = OUT;
        g.shadowBlur = 0;
        for (const [x, y] of [
          [-2, 0],
          [2, 0],
          [0, -2],
          [0, 2]
        ]) {
          seed(31 + i);
          g.save();
          g.translate(x, y);
          tuft(g, 0, 3, 36, 13, c1, 0, 17);
          g.restore();
        }
      } else tuft(g, 0, 3, 36, 13, c1, 0, 17);
      g.restore();
    }
    g.restore();
    if (i === 2) for (const [x, y] of [[-15, -27], [2, -37], [16, -25]]) O(E(x, y, 4), '#ffb84a', { w: 1.6, h: 0, x: 1, y: 1 });
    block(16, 5, 7, 6, CL[1]);
  });
  over(MAP.TREES, 'mesa', i => {
    seed(51 + i * 7);
    if (i % 2) {
      butte(58, -12, 76, 96, 5);
      butte(-46, 4, 92, 74, 9);
    } else {
      butte(-62, -14, 66, 112, 3);
      butte(36, 4, 104, 80, 7);
    }
  });
  over(MAP.TREES, 'rock', i => {
    const c0 = [CL[1], '#c97a52', '#cf8a5c'][i % 3];
    if (i % 3 !== 1) block(17, 0, 16, 17, dk(c0, 0.08));
    block(-4, 4, 25, 30, c0, 1);
    block(-26, 8, 8, 8, lt(c0, 0.12));
    tuft(DR.g, 22, 9, 12, 4, ['#a8923e', '#c9b054', '#86803a']);
  });
  over(MAP.PROPS, 'oasis', () => {
    const g = DR.g;
    seed(17);
    F(blob(0, 2, 88, 0.42, 0.6), '#7f8a3a', 0.35);
    O(blob(0, 0, 80, 0.4, 0.4), '#6fa03a', { w: 3, flat: 1 });
    F(blob(-2, -3, 74, 0.38, 0.4), '#93bf4a');
    F(blob(0, 1, 63, 0.38, 0.9), '#a8703e');
    F(blob(0, 3, 61, 0.37, 0.9), '#14637c');
    F(blob(1, 6, 56, 0.34, 0.9), '#2398b4');
    F(blob(4, 9, 42, 0.3, 0.9), '#52c8d8');
    F(blob(8, 11, 24, 0.24, 0.9), '#a6eef0', 0.8);
    L('M-34 -4q12 -5 24 0M6 -8q10 -4 20 0M-22 12q14 6 30 2', 2.2, '#e6fdff');
    for (const [x, y, s] of [
      [-28, 6, 1],
      [-15, 12, 0.7],
      [30, 1, 0.8]
    ]) {
      O(`M${x} ${y}m${-10 * s} 0a${10 * s} ${5 * s} 0 1 1 ${18 * s} ${3 * s}l${-8 * s} ${-3 * s}Z`, '#5cb04a', { w: 1.8, x: 1, y: 1, h: 0 });
    }
    O(E(-28, 2, 4.4, 3.4), '#ff9cc0', { w: 1.6, h: 0, x: 1, y: 1 });
    for (let k = 0; k < 26; k++) {
      const a = k * 0.242,
        x = Math.cos(a) * 73,
        y = Math.sin(a) * 28 + 4;
      tuft(g, x, y, 13 + H2(k, 1) * 11, 5, k % 2 ? ['#4f8f2e', '#76b23c', '#3d7a2c'] : ['#68a336', '#a4cc52', '#4f8f2e']);
    }
    for (const x of [-60, -52, -45, 55, 63]) {
      const h = 36 + H2(x, 3) * 14,
        y = 4 + Math.abs(x) * -0.04;
      L(`M${x} ${y}Q${x + 2} ${y - h * 0.6} ${x + 4} ${y - h}`, 5, OUT);
      L(`M${x} ${y}Q${x + 2} ${y - h * 0.6} ${x + 4} ${y - h}`, 2, '#7aa83c');
      O(E(x + 4, y - h, 3.6, 8), '#8a4f2a', { w: 2, x: 1, y: 1, h: 0 });
    }
    block(40, 26, 12, 11, CL[1]);
    block(-44, 25, 9, 8, CL[2]);
  });
  const BANK = {
    h: 27,
    cl: ['#eab274', CL[1], CL[2], CL[3], CL[4]],
    crack: '#5c2c30',
    glow: '#ffdca8',
    lip: '#f6d498',
    sd: [SD.mid, SD.lit, SD.sun],
    stone: (x, y, a) => block(x, y, a, a * 0.95, rr() < 0.5 ? CL[1] : CL[2]),
    tuft: [
      ['#a8823a', '#cba250', '#e8c878'],
      ['#7f8a3a', '#a5a548', '#c6bf62']
    ]
  };
  // az út alakja: középvonal, széles sávok, és a szélek önálló szakaszai [pontok, oldal]
  function road(c, paths, hw, skip) {
    const cen = paths.map(p => {
      const o = [];
      for (let s = 0; s < p.len; s += 0.11) {
        const q = S.at(p, s, {});
        o.push({ x: q.x * 100, y: q.z * 100, tx: Math.cos(q.a), ty: Math.sin(q.a) });
      }
      return o;
    });
    const wv = (i, k) => Math.sin(i * 0.13 + k) * 7 + Math.sin(i * 0.31 + k * 2) * 5 + Math.sin(i * 0.053 + k * 3) * 9,
      side = (o, d, k) =>
        o.map((q, i) => {
          const w = d + wv(i, k);
          return { x: q.x - q.ty * w, y: q.y + q.tx * w, nx: -q.ty, ny: q.tx };
        }),
      same = (j, i) => {
        if (!j) return -1;
        const q = cen[j][i];
        let b = -1,
          bd = 26;
        cen[0].forEach((v, m) => {
          const d = Math.hypot(v.x - q.x, v.y - q.y);
          if (d < bd) {
            bd = d;
            b = m;
          }
        });
        return b;
      },
      com = cen.map((o, j) => o.map((_, i) => same(j, i))),
      edges = cen.map((o, j) => [side(o, -hw, j + 1), side(o, hw, j + 4)]);
    for (let j = 1; j < cen.length; j++)
      com[j].forEach((m, i) => {
        if (m >= 0) for (const e of [0, 1]) edges[j][e][i] = edges[0][e][m];
      });
    const fill = (g0, col, dy) => {
      const p = new Path2D();
      for (const [a, b] of edges) {
        const q = new Path2D();
        a.forEach((v, i) => (i ? q.lineTo(v.x - v.nx * g0, v.y - v.ny * g0 + (dy || 0)) : q.moveTo(v.x - v.nx * g0, v.y - v.ny * g0 + (dy || 0))));
        for (let i = b.length - 1; i >= 0; i--) q.lineTo(b[i].x + b[i].nx * g0, b[i].y + b[i].ny * g0 + (dy || 0));
        q.closePath();
        c.fillStyle = col;
        if (col) c.fill(q);
        p.addPath(q);
      }
      return p;
    };
    // az út szélének önálló szakaszai: [pontok, oldal]
    const lone = cen.map((o, j) => cen.map((_, m) => (m === j ? [] : o.filter(q => !cen[m].some(v => Math.hypot(v.x - q.x, v.y - q.y) < 26))))),
      inside = (x, y, j) => cen.some((o, m) => m !== j && lone[m][j].some(q => Math.hypot(q.x - x, q.y - y) < hw - 4)),
      runs = [];
    edges.forEach((e, j) =>
      e.forEach((pts, sg) => {
        let r = [];
        const end = () => {
          if (r.length > 3) runs.push([r, sg ? 1 : -1]);
          r = [];
        };
        pts.forEach((v, i) => ((j && com[j][i] >= 0) || inside(v.x, v.y, j) || (skip && skip(v.x, v.y)) ? end() : r.push(v)));
        end();
      })
    );
    return { cen, side, fill, runs, edges };
  }
  // az út széle: fal a túlsó oldalon, rálógó párkány; P0: színek és magasság
  function bank(c, r, sg, P0) {
      const up = v => Math.max(0, -v.ny * sg), // 1: a fal szemben áll velünk
        P = (k, f) =>
          r.map((v, i) => {
            const h = 8 + P0.h * up(v) * (0.82 + 0.3 * nz(i * 0.17, sg + 6)),
              w = f ? (nz(i * 0.45, f * 7 + sg) - 0.5) * 7 * up(v) : 0;
            return [v.x + v.nx * sg * 9, v.y + v.ny * sg * 9 + 9 * up(v) + h * (k - 0.5) + w];
          }),
        rim = P(0);
      ribbon(c, P(-0.1), P(1.08), OUT);
      ribbon(c, P(0), P(1), P0.cl[4]);
      for (const [a, b, col] of [
        [0.66, 0.9, P0.cl[3]],
        [0.4, 0.68, P0.cl[2]],
        [0.18, 0.42, P0.cl[1]],
        [0, 0.2, P0.cl[0]]
      ])
        ribbon(c, P(a, a * 9), P(b, b * 9), col);
      const lo = P(1);
      r.forEach((v, i) => {
        const u = up(v);
        if (u < 0.35 || i % 2 || rr() < 0.35) return;
        const [x, y] = rim[i],
          h = lo[i][1] - y;
        L(`M${x} ${y + h * 0.16}l${rn(4)} ${h * 0.36}l${rn(5)} ${h * 0.34}`, 1.9, P0.crack);
        F(`M${x + 2} ${y + h * 0.2}h7l-2 ${h * 0.5}h-4Z`, P0.glow, 0.24);
      });
      // homokpárkány: rálóg a falra, csipkés széle van
      const lip = (o, dy) =>
          rim.map(([x, y], i) => {
            const v = r[i],
              b = 5 * nz(i * 0.6, sg * 3 + 8) + 4 * Math.abs(Math.sin(i * 0.62));
            return [x + v.nx * sg * o, y + v.ny * sg * o + dy + b * (0.35 + up(v))];
          }),
        out = rim.map(([x, y], i) => [x + r[i].nx * sg * 26, y + r[i].ny * sg * 26 - 3]);
      ribbon(c, lip(-3, 5), out, SHD, 0.4);
      ribbon(c, lip(-3, 1.6), out, OUT);
      ribbon(c, lip(-1, -1.4), out, P0.lip);
      ribbon(
        c,
        lip(6, -4),
        rim.map(([x, y], i) => [x + r[i].nx * sg * 30, y + r[i].ny * sg * 30 - 3]),
        P0.sd[1]
      );
      rim.forEach(([x, y], i) => {
        const v = r[i];
        for (let k = 0; k < 3; k++) {
          const d = 12 + rr() * 30;
          dab(c, x + v.nx * sg * d, y + v.ny * sg * d - 3, 56 + rr() * 34, 13, Math.atan2(v.nx * -1, v.ny) + rn(0.25), P0.sd[(i + k) % 3], 0.5);
        }
      });
      rim.forEach(([x, y], i) => {
        const v = r[i],
          q = rr(),
          d = 8 + rr() * 16,
          X = x + v.nx * sg * d,
          Y = y + v.ny * sg * d;
        if (q < 0.13) {
          const a = 6 + rr() * 9;
          P0.stone(X, Y + 2, a);
        } else if (q < 0.3) {
          F(E(X + 4, Y + 1, 12, 3.6), SHD, 0.24);
          tuft(c, X, Y, 12 + rr() * 11, 5, P0.tuft[rr() < 0.6 ? 0 : 1], rn(0.2));
        }
      });
  }
  // ---- TALAJ ----
  const ground2 = MAP.ground;
  MAP.ground = function (c, L0, T, paths, K) {
    if (!G2.on || L0.id !== 2) return ground2(c, L0, T, paths, K);
    DR.use(c);
    seed(33);
    const W = L0.w * 200,
      H = L0.h * 200,
      hw = 104;
    c.save();
    c.scale(K / 100, K / 100);
    c.translate(W / 2, H / 2);
    c.lineCap = c.lineJoin = 'round';
    c.imageSmoothingQuality = 'high';
    // 1. homok: lágy foltok, ecsetvonások
    c.fillStyle = SD.mid;
    c.fillRect(-W / 2, -H / 2, W, H);
    for (let i = 0; i < 80; i++) {
      const x = rn(W / 2),
        y = rn(H / 2),
        r = 180 + rr() * 300,
        q = c.createRadialGradient(0, 0, 0, 0, 0, r),
        col = fb(x / 620, y / 460) > 0.5 ? '255,228,170' : '206,132,78';
      q.addColorStop(0, `rgba(${col},.4)`);
      q.addColorStop(1, `rgba(${col},0)`);
      c.save();
      c.translate(x, y);
      c.scale(1, 0.5);
      c.fillStyle = q;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let i = 0; i < 2600; i++) {
      const x = rn(W / 2 + 40),
        y = rn(H / 2 + 20),
        n = fb(x / 460, y / 300) + rn(0.08);
      dab(
        c,
        x,
        y,
        90 + rr() * 130,
        16 + rr() * 20,
        rn(0.12) - 0.06,
        n < 0.38 ? SD.deep : n < 0.47 ? SD.dark : n < 0.56 ? SD.mid : n < 0.66 ? SD.lit : SD.sun,
        0.26 + rr() * 0.2
      );
    }
    // 2. dűnék hátulról előre, köztük szélfodrok
    const du = [];
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 7; i++)
        if (rr() < 0.72) du.push([-W / 2 + ((i + 0.5 + (j % 2) * 0.5) / 7) * W + rn(150), -H / 2 + ((j + 0.7) / 9) * H + rn(50), 230 + rr() * 260, 34 + rr() * 40]);
    du.sort((a, b) => a[1] - b[1]);
    // három egymásra rakott, egyre keskenyebb rétegből, hogy a csücskük elhalványuljon
    du.forEach((d, i) => {
      for (const m of [1, 0.84, 0.66]) {
        c.globalAlpha = 0.42;
        dune(c, d[0], d[1], d[2] * m, d[3], i * 1.7, 0.42);
      }
      c.globalAlpha = 1;
    });
    for (let i = 0; i < 150; i++) {
      const x = rn(W / 2),
        y = rn(H / 2);
      if (fb(x / 300 + 9, y / 200) < 0.48) continue;
      const n = 4 + ((rr() * 5) | 0),
        l = 60 + rr() * 110;
      for (let k = 0; k < n; k++) {
        const yy = y + k * 10,
          m = l * (1 - Math.abs(k / (n - 1) - 0.45) * 0.9),
          x0 = x - m / 2 + rn(12);
        for (const [dy, col, lw] of [
          [0, 'rgba(178,106,66,.42)', 2.6],
          [2.8, 'rgba(255,240,200,.65)', 2]
        ]) {
          c.strokeStyle = col;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(x0, yy + dy);
          c.bezierCurveTo(x0 + m * 0.25, yy - 7 + dy, x0 + m * 0.45, yy + 6 + dy, x0 + m * 0.62, yy - 1 + dy);
          c.quadraticCurveTo(x0 + m * 0.8, yy - 7 + dy, x0 + m, yy + dy);
          c.stroke();
        }
      }
    }
    // 3. az út alakja
    const { cen, side, fill, runs } = road(c, paths, hw);
    c.globalAlpha = 0.12;
    for (let i = 5; i > 0; i--) fill(12 + i * 7, '#a85a40', 3);
    c.globalAlpha = 1;
    fill(13, OUT);
    fill(10, CL[3]);
    fill(5, CL[2], 2);
    const rp = fill(0, '#b46a42', 3);
    // 4. útfelület: döngölt agyag, világos közép, keréknyomok
    c.save();
    c.clip(rp);
    for (const [d, col, al] of [
      [90, '#be764b', 0.6],
      [74, '#c78255', 0.6],
      [56, '#d08f61', 0.55],
      [36, '#d99d70', 0.5]
    ])
      for (const o of cen) {
        const a = side(o, -d, 7).map(v => [v.x, v.y]),
          b = side(o, d, 9).map(v => [v.x, v.y]);
        ribbon(c, a, b, col, al);
      }
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i],
          A = Math.atan2(q.ty, q.tx);
        for (let k = 0; k < 4; k++) {
          const d = rn(102),
            e = Math.abs(d) > 64;
          dab(
            c,
            q.x - q.ty * d + rn(6),
            q.y + q.tx * d,
            50 + rr() * 70,
            8 + rr() * 13,
            A + rn(0.13),
            (e ? ['#a35c39', '#b46a42', '#965235', '#c07a4e'] : ['#d08f61', '#dfa87c', '#c58052', '#d99d70'])[(i + k) % 4],
            0.3
          );
        }
      }
    for (const o of cen)
      for (const d0 of [-34, 30])
        for (let i = 1; i < o.length; i++) {
          const n = nz(i * 0.06, d0 * 0.3);
          if (n < 0.4) continue;
          const q = o[i],
            d = d0 + Math.sin(i * 0.05 + 0) * 9,
            x = q.x - q.ty * d,
            y = q.y + q.tx * d;
          at(
            x,
            y,
            () => {
              F('M-6 -7h12v14h-12Z', '#a86038', 0.15 + n * 0.14);
              F('M-4 -7l4 5l-4 9h4l4 -9l-4 -5Z', '#85452f', 0.2 + n * 0.22);
              F('M-6 7h12v2.500h-12Z', '#ffe2b4', 0.42);
            },
            Math.atan2(q.ty, q.tx)
          );
        }
    // a fal vetett árnyéka az úton (fentről jön a fény); ahol két út összeér, ott nincs
    for (const [r, sg] of runs)
      for (const [lw, al] of [
        [96, 0.07],
        [66, 0.1],
        [38, 0.15]
      ]) {
        let on = 0;
        c.lineCap = 'butt';
        c.strokeStyle = `rgba(90,42,72,${al})`;
        c.lineWidth = lw;
        c.beginPath();
        r.forEach(v => {
          if (v.ny * sg < -0.05 || v.nx * sg < -0.6) {
            on ? c.lineTo(v.x, v.y + 10) : c.moveTo(v.x, v.y + 10);
            on = 1;
          } else on = 0;
        });
        c.stroke();
        c.lineCap = 'round';
      }
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i];
        if (rr() < 0.4) {
          const d = rn(94),
            x = q.x - q.ty * d,
            y = q.y + q.tx * d,
            a = 1.4 + rr() * rr() * 4.4;
          F(E(x + 1.4, y + 1.8, a * 1.1, a * 0.75), '#74382c', 0.6);
          F(E(x, y, a, a * 0.7), rr() < 0.5 ? '#f8dcae' : '#d9a070');
        }
        if (rr() < 0.1) {
          const d = (rr() < 0.5 ? -1 : 1) * (70 + rr() * 22),
            r = 5 + rr() * 8;
          block(q.x - q.ty * d, q.y + q.tx * d, r, r * 0.85, rr() < 0.5 ? CL[1] : '#d99a6c');
        }
        if (rr() < 0.05) {
          const d = rn(60),
            x = q.x - q.ty * d,
            y = q.y + q.tx * d;
          L(`M${x} ${y}l${rn(14)} ${6 + rr() * 6}l${rn(16)} ${4 + rr() * 7}M${x + 3} ${y + 6}l${8 + rr() * 8} ${rn(5)}`, 1.7, '#9c5636');
        }
      }
    c.restore();
    // 5. vájatfal a túlsó oldalon, homokpárkány az innensőn
    for (const [r, sg] of runs) bank(c, r, sg, BANK);
    // 6. sziklák, csővezeték
    for (const [fx, fz, a] of L0.cliffs || []) {
      // két széles tábla egymás mellett, eltérő magassággal
      const x = fx * 100,
        y = fz * 100,
        w = a * 100;
      butte(x + w * 0.42, y - 12, w * 0.58, 64, a);
      butte(x - w * 0.24, y + 4, w * 0.74, 86, a + 3);
    }
    for (const pl of L0.pipes || []) {
      const d = 'M' + pl.map(p => p[0] * 100 + ' ' + p[1] * 100).join('L'),
        ln = (dy, w, col) => {
          c.save();
          c.translate(0, dy);
          L(d, w, col);
          c.restore();
        };
      ln(20, 24, 'rgba(90,47,82,.3)');
      ln(0, 31, OUT);
      ln(0, 24, '#6f6a80');
      ln(-3, 17, '#a29cab');
      ln(-6, 9, '#d6cfd2');
      ln(-8, 3, '#fff8ea');
      for (let i = 1; i < pl.length; i++)
        for (let k = 1; k < 5; k++) {
          const x = (pl[i - 1][0] + ((pl[i][0] - pl[i - 1][0]) * k) / 5) * 100,
            y = (pl[i - 1][1] + ((pl[i][1] - pl[i - 1][1]) * k) / 5) * 100;
          O(RR(x - 7, y - 16, 14, 42, 2), '#8d6a58', { w: 2.4, x: 3, y: 4 });
          if ((i * 5 + k) % 3 === 0) F(`M${x + 16} ${y - 4}q8 3 6 15q-7 2 -9 -4Z`, '#b5603a', 0.75);
        }
      for (const p of pl) {
        O(RR(p[0] * 100 - 14, p[1] * 100 - 21, 28, 42, 5), '#e8792e', { w: 3, x: 5, y: 7 });
        F(RR(p[0] * 100 - 10, p[1] * 100 - 17, 7, 32, 3), '#ffc07a', 0.8);
      }
    }
    const free = (x, y, r) =>
      !(L0.cliffs || []).some(q => Math.abs(q[0] * 100 - x) < q[2] * 100 + r && y > q[1] * 100 - 100 - r * 0.3 && y < q[1] * 100 + 24 + r) &&
      cen.every(o => o.every(q => Math.hypot(q.x - x, q.y - y) > hw + r)) &&
      L0.pads.every(p => Math.hypot(p[0] * 100 - x, p[1] * 100 - y) > 96 + r * 0.6);
    // 7. repedezett agyagfoltok, olajfolt a kutaknál, apróságok
    for (let n = 0, i = 0; n < 9 && i < 200; i++) {
      const x = rn(W / 2 - 100),
        y = rn(H / 2 - 120),
        a = 90 + rr() * 70;
      if (!free(x, y, a * 0.7)) continue;
      n++;
      F(blob(x, y, a, 0.42, i), '#c98a58', 0.5);
      c.save();
      c.clip(DR.P(blob(x, y, a * 0.94, 0.42, i)));
      const G = 27,
        V = (p, q) => [x + (p + (q % 2) * 0.5) * G + (H2(p, q + i) - 0.5) * 17, y + q * G * 0.52 + (H2(p + 9, q + i) - 0.5) * 9];
      for (let q = -7; q < 8; q++)
        for (let p = -7; p < 8; p++) {
          const s = q & 1 ? 1 : 0,
            v = [V(p, q), V(p + 1, q), V(p + s, q + 1), V(p + s - 1, q + 1)],
            mx = (v[0][0] + v[1][0] + v[2][0] + v[3][0]) / 4,
            my = (v[0][1] + v[1][1] + v[2][1] + v[3][1]) / 4,
            z = v.map(k => [mx + (k[0] - mx) * 0.86, my + (k[1] - my) * 0.82]);
          F(Q(...z.map(k => [k[0] + 0.8, k[1] + 2.4])), '#8f4f38', 0.75);
          F(Q(...z), H2(p, q) > 0.5 ? '#edc08a' : '#e3b079');
          L(`M${z[0][0]} ${z[0][1]}L${z[1][0]} ${z[1][1]}`, 1.4, '#ffeac4');
        }
      c.restore();
    }
    for (const g of (L0.gim || []).filter(g => g.k === 'pump')) {
      const x = g.x * 100 + 30,
        y = g.z * 100 + 26;
      F(blob(x, y, 62, 0.36, g.x), '#4a2a34', 0.4);
      F(blob(x, y, 50, 0.34, g.x + 1), '#2b1d2a', 0.85);
      F(blob(x - 10, y - 4, 24, 0.2, 2), '#7a6a94', 0.6);
      F(E(x - 16, y - 6, 8, 2), '#e8d8f0', 0.8);
    }
    const dt = [];
    for (let i = 0; i < 900; i++) {
      const x = rn(W / 2),
        y = rn(H / 2);
      if (free(x, y, 24)) dt.push([x, y, i]);
    }
    dt.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of dt) {
      const k = i % 10;
      if (k < 3) {
        F(E(x + 4, y + 1, 11, 3), SHD, 0.2);
        tuft(c, x, y, 10 + rr() * 10, 4 + (i % 3), k ? ['#b98d42', '#d9b25e', '#f0d28a'] : ['#8a8f3c', '#adab4c', '#c8c266'], rn(0.25));
      } else if (k < 6) {
        const r = 3 + rr() * rr() * 9;
        block(x, y, r, r * 0.85, [CL[1], '#d9a070', '#c98a68'][k - 3]);
      } else if (k === 6)
        for (let n = 0; n < 6; n++) {
          const a = 1.5 + rr() * 2;
          F(E(x + rn(26), y + rn(12), a, a * 0.7), n % 2 ? '#b87850' : '#fbe6bc');
        }
      else if (k === 7 && i % 3 === 0) {
        // sivatagi virágok
        for (let n = 0; n < 4; n++) {
          const a = x + rn(18),
            b = y + rn(8),
            col = i % 2 ? '#ff8f7a' : '#ffd24a';
          L(`M${a} ${b}v-8`, 1.8, '#7a8a3a');
          for (let m = 0; m < 5; m++) F(E(a + Math.cos(m * 1.257) * 3, b - 10 + Math.sin(m * 1.257) * 2.5, 2.3, 2), col);
          F(E(a, b - 10, 1.6), '#fff2b0');
        }
      } else if (k === 8 && i % 4 === 0) {
        // lábnyomok
        for (let n = 0; n < 7; n++) {
          F(E(x + n * 15, y + (n % 2) * 8 + n * 2, 4, 2.6), '#b06c46', 0.5);
          F(E(x + n * 15, y + (n % 2) * 8 + n * 2 + 2.4, 3.6, 1.2), '#ffeac4', 0.6);
        }
      }
    }
    // 8. fény: aranyló nap balról fentről, lilás szélek
    let q = c.createRadialGradient(-W * 0.24, -H * 0.32, 60, -W * 0.1, -H * 0.1, W * 0.68);
    q.addColorStop(0, 'rgba(255,236,160,.34)');
    q.addColorStop(0.45, 'rgba(255,220,150,.06)');
    q.addColorStop(1, 'rgba(92,36,84,.3)');
    c.fillStyle = q;
    c.fillRect(-W / 2, -H / 2, W, H);
    for (const [y0, y1] of [
      [-H / 2, -H / 2 + 230],
      [H / 2, H / 2 - 170]
    ]) {
      q = c.createLinearGradient(0, y0, 0, y1);
      q.addColorStop(0, 'rgba(70,26,60,.42)');
      q.addColorStop(1, 'rgba(70,26,60,0)');
      c.fillStyle = q;
      c.fillRect(-W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0));
    }
    c.restore();
    return { free, bridges: [] };
  };
  Object.assign(MAP.GP, { ribbon, dune, block, butte, road, bank });
})();
