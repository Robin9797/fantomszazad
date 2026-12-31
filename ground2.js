// ===== FESTETT TALAJ: ecsetvonások, fűszálak, bevágott földút, rétegzett víz és szikla =====
'use strict';
(() => {
  const { O, F, L, E, Q, RR, at, mix, dk, lt, OUT } = DR;
  let S1 = 7;
  const rr = () => {
      S1 = (S1 * 16807) % 2147483647;
      return S1 / 2147483647;
    },
    rn = a => (rr() * 2 - 1) * a,
    C = DR.C;
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  // zaj: lassan változó foltosság
  const H2 = (x, y) => {
      const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    sm = t => t * t * (3 - 2 * t);
  const nz = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = sm(x - i),
      v = sm(y - j);
    return (H2(i, j) * (1 - u) + H2(i + 1, j) * u) * (1 - v) + (H2(i, j + 1) * (1 - u) + H2(i + 1, j + 1) * u) * v;
  };
  const fb = (x, y) => (nz(x, y) + nz(x * 2.1 + 7, y * 2.1 + 3) * 0.5 + nz(x * 4.3 + 1, y * 4.3 + 9) * 0.25) / 1.75;
  // ecset: sörtés nyom, színenként egyszer elkészítve
  const ST = new Map();
  function dab(c, x, y, l, w, a, col, al) {
    let s = ST.get(col);
    if (!s) {
      s = [0, 1, 2].map(n => {
        const [k, q] = mk(96, 40);
        for (let i = 0; i < 30; i++) {
          const v = (i / 29) * 2 - 1,
            e = Math.sqrt(1 - v * v * 0.94),
            y0 = 20 + v * 17;
          q.strokeStyle = col;
          q.globalAlpha = 0.25 + 0.5 * H2(i, n + 3);
          q.lineWidth = 1.6;
          q.lineCap = 'round';
          q.beginPath();
          q.moveTo(48 - 42 * e + H2(i, n) * 12, y0);
          q.quadraticCurveTo(48, y0 - 3 + H2(n, i) * 3, 48 + 42 * e - H2(i + 9, n) * 16, y0 + 1);
          q.stroke();
        }
        return k;
      });
      ST.set(col, s);
    }
    c.save();
    c.globalAlpha = al;
    c.translate(x, y);
    c.rotate(a);
    c.drawImage(s[((x * 7 + y) | 0) % 3 < 0 ? 0 : ((x * 7 + y) | 0) % 3], -l / 2, -w / 2, l, w);
    c.restore();
  }
  // fűcsomó: ívelt szálak, sötét tő, világos hegy
  function tuft(c, x, y, h, n, cols, lean, sp) {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
        bx = x + t * (sp || h * 0.42),
        hh = h * (0.62 + 0.5 * rr()) * (1 - 0.25 * Math.abs(t)),
        tx = bx + t * h * 0.42 + (lean || 0) * hh + rn(2),
        w = h * 0.13 + 0.9;
      c.fillStyle = cols[(i + ((rr() * 3) | 0)) % cols.length];
      c.beginPath();
      c.moveTo(bx - w, y);
      c.quadraticCurveTo(bx - w * 0.3 + t * 1.5, y - hh * 0.6, tx, y - hh);
      c.quadraticCurveTo(bx + w * 1.1 + t * 2, y - hh * 0.5, bx + w, y);
      c.closePath();
      c.fill();
    }
  }
  const flowerC = [
    ['#ffffff', '#f6c22e'],
    ['#ffd84a', '#e08a1e'],
    ['#f59ac0', '#ffe27a'],
    ['#c9a2f2', '#ffe27a']
  ];
  function flower(c, x, y, s, k) {
    const [a, b] = flowerC[k % 4];
    c.strokeStyle = '#4c7f1a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - 7 * s);
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const q = i * 1.257 - 0.3;
      F(E(x + Math.cos(q) * 3.3 * s, y - 9 * s + Math.sin(q) * 2.6 * s, 2.3 * s, 2 * s), i > 1 && i < 4 ? mix(a, '#7a5a90', 0.22) : a);
    }
    F(E(x, y - 9 * s, 1.7 * s, 1.5 * s), b);
  }
  function stone(c, x, y, a, b, col, moss) {
    F(E(x + a * 0.25, y + b * 0.45, a * 1.12, b * 0.75), '#1f2a10', 0.32);
    const n = 8,
      p = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 6.283,
        m = 0.86 + rr() * 0.22;
      p.push([x + Math.cos(t) * a * m, y + Math.sin(t) * b * m]);
    }
    O(Q(...p), col, { w: 2, x: a * 0.34, y: b * 0.4, h: 1.4 });
    F(E(x - a * 0.25, y - b * 0.38, a * 0.42, b * 0.22), '#fff8dc', 0.32);
    if (moss) F(E(x + a * 0.1, y - b * 0.55, a * 0.5, b * 0.3), '#86a83a', 0.8);
  }
  // tagolt sziklafal füves peremmel
  function cliff(c, fx, fz, a, T) {
    const x = fx * 100,
      y = fz * 100,
      w = a * 100,
      col = T.cliff || '#a89c8c',
      G3 = [T.dark, T.grass, T.light],
      top = t => {
        const u = t * 2 - 1;
        return y - 70 + 24 * u * u;
      };
    for (let i = 6; i > 0; i--) F(E(x + 18, y + 9, w + 10 + i * 7, 12 + i * 5), '#1b2a10', 0.07);
    // hátsó fal: egybefüggő sötét sziklatest, hogy ne legyen rés a tömbök közt
    {
      let d = `M${x - w} ${y + 2}`;
      for (let i = 0; i <= 12; i++) d += `L${x - w + (i / 12) * 2 * w} ${top(i / 12) + 2}`;
      d += `L${x + w} ${y + 2}Q${x} ${y + 16} ${x - w} ${y + 2}Z`;
      O(d, dk(col, 0.42), { w: 4, flat: 1 });
    }
    let px = x - w,
      k = 0;
    const bl = [];
    while (px < x + w - 4) {
      let bw = 40 + rr() * 46;
      if (x + w - px - bw < 34) bw = x + w - px;
      bl.push([px, bw, k++]);
      px += bw;
    }
    for (const back of [1, 0])
      for (const [bx, bw, i] of bl) {
        if (i % 2 !== back) continue;
        const t0 = (bx + bw / 2 - x + w) / (2 * w),
          h = y - top(t0),
          yb = y + 3 + back * -3 + rr() * 7,
          m = mix(col, i % 3 ? '#8f8390' : '#cdbb98', 0.3),
          mx = bx + bw * (0.42 + rr() * 0.2),
          my = yb - h * (0.52 + rr() * 0.16);
        O(
          Q(
            [bx - 2, yb - 2],
            [bx + 1, yb - h * 0.96],
            [bx + bw - 1, yb - h * 0.98],
            [bx + bw + 2, yb - 3],
            [bx + bw * 0.7, yb + 6],
            [bx + bw * 0.28, yb + 5]
          ),
          m,
          { w: 2.6, x: bw * 0.16, y: 5, h: 0 }
        );
        F(Q([bx + 1, yb - h * 0.96], [bx + bw - 1, yb - h * 0.98], [mx, my]), lt(m, 0.16), 0.8);
        F(Q([bx, yb - h * 0.94], [mx, my], [bx + bw * 0.3, yb + 3], [bx, yb - 3]), lt(m, 0.34), 0.75);
        F(Q([bx + bw, yb - h * 0.94], [mx, my], [bx + bw * 0.7, yb + 4], [bx + bw, yb - 4]), dk(m, 0.3), 0.6);
        L(`M${mx} ${my}l${rn(6)} ${h * 0.2}l${rn(8)} ${h * 0.16}`, 2, dk(m, 0.55));
        if (i % 2) L(`M${bx + bw * 0.12} ${yb - h * 0.3}l${bw * 0.2} 5l5 9`, 1.7, dk(m, 0.5));
        L(`M${bx + 3} ${yb - h * 0.8}L${bx + 2} ${yb - 12}`, 2, lt(m, 0.5));
      }
    F(`M${x - w} ${y - 12}Q${x} ${y + 6} ${x + w} ${y - 12}V${y + 6}Q${x} ${y + 18} ${x - w} ${y + 6}Z`, '#3a2f4a', 0.2);
    {
      c.save();
      c.translate(x, y - 66);
      c.scale(1, 58 / (w + 10));
      const q = c.createRadialGradient(0, 0, w * 0.2, 0, 0, w + 10);
      q.addColorStop(0, 'rgba(190,228,96,.6)');
      q.addColorStop(0.7, 'rgba(178,220,84,.32)');
      q.addColorStop(1, 'rgba(178,220,84,0)');
      c.fillStyle = q;
      c.fillRect(-w - 10, -w - 10, 2 * w + 20, w + 10);
      c.restore();
    }
    // fűperem: rálógó, csipkés gyep
    const N = Math.round(w / 9),
      lip = (dy, ex) => {
        const p = new Path2D(),
          X = i => x - w - 13 + (i / N) * (2 * w + 26);
        p.moveTo(X(0) - ex, top(0) - 10);
        p.quadraticCurveTo(X(0) - 5 - ex, top(0) + 8, X(0) + 2, top(0) + 14 + dy);
        for (let i = 1; i <= N; i++) {
          const h = 9 + 17 * H2(i, x) + (i % 2 ? 8 : 0);
          p.quadraticCurveTo((X(i - 1) + X(i)) / 2 + 2, top((i - 0.5) / N) + h + 8 + dy + ex, X(i), top(i / N) + 8 + dy + ex * 0.5);
        }
        p.quadraticCurveTo(X(N) + 6 + ex, top(1) + 4, X(N) + ex, top(1) - 10);
        for (let i = N; i >= 0; i--) p.lineTo(X(i), top(i / N) - 13 - 5 * Math.sin(i * 1.7) - ex);
        p.closePath();
        return p;
      };
    c.globalAlpha = 0.5;
    c.fillStyle = '#1f2a14';
    c.fill(lip(8, 0));
    c.globalAlpha = 1;
    c.fillStyle = OUT;
    c.fill(lip(0, 3.2));
    const lp = lip(0, 0);
    c.fillStyle = T.grass;
    c.fill(lp);
    c.save();
    c.clip(lp);
    for (let i = 0; i < N * 4; i++) {
      const t = rr(),
        X = x - w - 10 + t * (2 * w + 20),
        q = rr();
      dab(c, X, top(t) - 12 + q * 28, 36, 9, rn(0.2), q < 0.4 ? T.light : q < 0.75 ? T.grass : T.dark, 0.6);
    }
    for (let i = 0; i < N; i++) {
      const t = (i + rr()) / N,
        X = x - w - 10 + t * (2 * w + 20);
      L(`M${X} ${top(t) + 2}q2 8 1 ${10 + rr() * 8}`, 2, T.dark);
    }
    c.restore();
    for (let i = 0; i < N; i++) {
      const t = i / N,
        X = x - w - 8 + t * (2 * w + 16);
      if (rr() < 0.7) tuft(c, X, top(t) - 10 + rn(4), 12 + rr() * 8, 3, [T.light, T.grass, '#b4dc4a']);
    }
    for (let i = 0; i < a * 4; i++) stone(c, x + rn(w), y + 14 + rr() * 9, 6 + rr() * 10, 5 + rr() * 6, col, rr() < 0.3);
    for (let i = 0; i < a * 7; i++) tuft(c, x + rn(w + 14), y + 20 + rr() * 8, 11 + rr() * 9, 4, [T.deep, T.dark, T.grass]);
  }
  const T1 = { tree: MAP.TREES.tree, bush: MAP.TREES.bush, pine: MAP.TREES.pine },
    blob = (x, y, r, m, sd) => {
      const n = 11;
      let d = '';
      for (let a = 0; a < n; a++) {
        const q = (a / n) * 6.283 + sd,
          w = ((a + 1) / n) * 6.283 + sd,
          k = (q + w) / 2,
          e = 1 + 0.07 * Math.sin(a * 2.3 + sd * 5);
        d +=
          (a ? '' : `M${x + Math.cos(q) * r * e} ${y + Math.sin(q) * r * m}`) +
          `Q${x + Math.cos(k) * r * 1.27 * e} ${y + Math.sin(k) * r * m * 1.27} ${x + Math.cos(w) * r} ${y + Math.sin(w) * r * m}`;
      }
      return d + 'Z';
    };
  // egy lombcsomó: körvonal, sötét alj, közép, napos tető, levélnyomok
  function clump(x, y, r, m, c0, sd, lit) {
    const p = blob(x, y, r, m, sd);
    F(p, dk(c0, 0.34));
    DR.g.save();
    DR.g.clip(DR.P(p));
    F(blob(x - r * 0.1, y - r * m * 0.14, r * 0.93, m, sd + 0.4), c0);
    F(blob(x - r * 0.2, y - r * m * 0.3, r * 0.7, m, sd + 0.9), lt(c0, 0.16 + lit));
    F(blob(x - r * 0.28, y - r * m * 0.46, r * 0.42, m, sd + 0.2), lt(c0, 0.34 + lit));
    const g = DR.g;
    for (let i = 0; i < r * 0.95; i++) {
      const a = H2(i, sd * 9 + x) * 6.283,
        d = Math.sqrt(H2(i + 40, y)) * r * 0.94,
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d * m,
        up = ((-Math.cos(a) * 0.5 - Math.sin(a) * 0.85) * d) / r,
        col = up > 0.28 ? lt(c0, 0.5 + lit) : up > -0.2 ? lt(c0, 0.24 + lit) : dk(c0, 0.16);
      g.globalAlpha = 0.75;
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(X, Y, 3.4, 1.9, -0.5 + H2(i, 8) * 1.1, 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }
  const crown = (L0, c0) => {
    for (const [x, y, r, m] of L0) L(blob(x, y, r, m, x * 0.1), 7, OUT);
    L0.forEach(([x, y, r, m, l], i) => {
      clump(x, y, r, m, c0, x * 0.1, l || 0);
      if (i) {
        const g = DR.g;
        g.save();
        g.globalAlpha = 0.5;
        L(`M${x - r * 0.8} ${y + r * m * 0.72}Q${x} ${y + r * m * 1.35} ${x + r * 0.9} ${y + r * m * 0.55}`, 2.4, dk(c0, 0.55));
        g.restore();
      }
    });
  };
  MAP.TREES.tree = (i, T) => {
    if (!G2.on || (T.leaf[0] !== '#4f9a24' && !T.taxi)) return T1.tree(i, T);
    const c0 = ['#4d9a2a', '#5dab30', '#3f8a30'][i % 3],
      k = i % 2;
    F(E(8, 3, 46, 13), '#1b2a10', 0.3);
    O('M-13 4Q-7 -14 -9 -52H12Q7 -18 17 4Q10 6 6 1Q1 9 -4 2Q-9 7 -13 4Z', '#8f6032', { x: 7, y: 3 });
    L('M-3 -6Q-1 -22 -3 -40M5 -10Q3 -26 6 -42', 1.8, '#5f3a1a');
    L('M-6 -10Q-4 -26 -5 -40', 1.6, '#c08a50');
    F('M-9 -52H12V-38Q2 -30 -9 -40Z', '#2a1712', 0.35);
    crown(
      k
        ? [
            [30, -66, 24, 0.86, 0],
            [-30, -66, 26, 0.86, 0],
            [0, -62, 28, 0.8, 0],
            [22, -92, 26, 0.88, 0.04],
            [-20, -94, 27, 0.88, 0.08],
            [2, -112, 24, 0.86, 0.16]
          ]
        : [
            [28, -64, 24, 0.86, 0],
            [-26, -62, 25, 0.86, 0],
            [2, -60, 26, 0.8, 0],
            [24, -88, 23, 0.9, 0.03],
            [-22, -90, 25, 0.9, 0.08],
            [0, -112, 25, 0.9, 0.15]
          ],
      c0
    );
    if (i === 2)
      for (const [x, y] of [
        [-28, -70],
        [14, -62],
        [4, -92],
        [30, -86],
        [-10, -112],
        [-34, -92]
      ]) {
        O(E(x, y, 4.6), '#d8382a', { w: 2, h: 1, x: 1.5, y: 1.5 });
        F(E(x - 1.4, y - 1.6, 1.3), '#ffd9c0');
      }
  };
  MAP.TREES.bush = (i, T) => {
    if (!G2.on || (T.leaf[0] !== '#4f9a24' && !T.taxi)) return T1.bush(i, T);
    const c0 = ['#4b9630', '#58a62c', '#418c36'][i % 3];
    F(E(5, 3, 36, 10), '#1b2a10', 0.3);
    crown(
      [
        [18, -12, 16, 0.8, 0],
        [-18, -12, 17, 0.8, 0],
        [1, -19, 20, 0.84, 0.08]
      ],
      c0
    );
    if (i % 3 === 0)
      for (const [x, y] of [
        [-18, -14],
        [6, -26],
        [18, -10],
        [-4, -12]
      ]) {
        O(E(x, y, 3.6), '#d8382a', { w: 1.8, h: 1 });
        F(E(x - 1.1, y - 1.2, 1), '#ffd9c0');
      }
  };
  MAP.TREES.pine = (i, T) => {
    if (!G2.on || (T.leaf[0] !== '#4f9a24' && !T.taxi)) return T1.pine(i, T);
    F(E(6, 3, 34, 11), '#1b2a10', 0.3);
    O('M-7 3V-22H7V3Q0 7 -7 3Z', '#8a5a2c', { x: 5, y: 2 });
    const c0 = i % 2 ? '#3a8a44' : '#2f7a42';
    for (const [y, w, h] of [
      [-12, 43, 42],
      [-36, 36, 40],
      [-60, 28, 38],
      [-82, 19, 34]
    ]) {
      let d = `M0 ${y - h}Q${w * 0.45} ${y - h * 0.42} ${w} ${y - 1}`;
      const n = 7;
      for (let k = 1; k <= n; k++) {
        const x = w - (k / n) * 2 * w;
        d += `L${x + w / n} ${y + (k % 2 ? 7 : 3)}L${x} ${y - 3}`;
      }
      d += `Q${-w * 0.45} ${y - h * 0.42} 0 ${y - h}Z`;
      O(d, c0, { x: 9, y: 7, h: 0 });
      F(
        `M0 ${y - h + 3}Q${-w * 0.42} ${y - h * 0.4} ${-w * 0.86} ${y - 5}L${-w * 0.5} ${y - 7}L${-w * 0.4} ${y - 1}L${-w * 0.1} ${y - 9}Q${-w * 0.16} ${y - h * 0.5} 0 ${y - h + 3}Z`,
        lt(c0, 0.3),
        0.75
      );
      for (let k = 0; k < 7; k++) {
        const t = H2(k, y),
          x = (H2(k + 3, w) * 2 - 1) * w * 0.62 * (0.35 + t * 0.6),
          Y = y - h * (0.75 - t * 0.6);
        L(`M${x} ${Y}l${x > 0 ? 5 : -5} 7`, 1.8, x < 0 ? lt(c0, 0.5) : dk(c0, 0.4));
      }
    }
  };
  // fű alapozása (g3: a zöldek)
  function grass(c, W, H, g3) {
    // 1. alapozás: nagy lágy foltok, aztán több ezer ecsetvonás a foltosság szerint
    for (let i = 0; i < 90; i++) {
      const x = rn(W / 2),
        y = rn(H / 2),
        r = 150 + rr() * 260,
        n = fb(x / 520, y / 420),
        q = c.createRadialGradient(0, 0, 0, 0, 0, r),
        col = n > 0.52 ? '166,212,74' : '74,128,30';
      q.addColorStop(0, `rgba(${col},.42)`);
      q.addColorStop(1, `rgba(${col},0)`);
      c.save();
      c.translate(x, y);
      c.scale(1, 0.55);
      c.fillStyle = q;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let i = 0; i < 4200; i++) {
      const x = rn(W / 2 + 40),
        y = rn(H / 2 + 20),
        n = fb(x / 380, y / 270) + rn(0.09),
        col = n < 0.36 ? g3.deep : n < 0.46 ? g3.dark : n < 0.56 ? g3.mid : n < 0.66 ? g3.lit : g3.sun;
      dab(c, x, y, 66 + rr() * 90, 18 + rr() * 21, rn(0.42) - 0.12, col, 0.36 + rr() * 0.22);
    }
  }
  function meadow(c, W, H, g3, T, free) {
    const tone = (x, y) => {
      const n = fb(x / 380, y / 270);
      return n < 0.42 ? [g3.deep, '#4f851b', g3.dark] : n < 0.58 ? [g3.dark, g3.mid, g3.deep] : [g3.mid, g3.lit, g3.dark];
    };
    // apróságok: fűcsomók, virágfoltok, kavicsok, lóhere
    const dt = [];
    for (let i = 0; i < 1500; i++) {
      const x = rn(W / 2),
        y = rn(H / 2);
      if (free(x, y, 22)) dt.push([x, y, i]);
    }
    dt.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of dt) {
      const k = i % 12;
      if (k < 9) {
        const t = tone(x, y),
          h = 8 + rr() * 9;
        F(E(x + 3, y + 1, h * 0.7, h * 0.2), '#2f5210', 0.22);
        tuft(c, x, y, h, 3 + (i % 3), k < 3 ? [g3.lit, g3.sun, g3.mid] : t, rn(0.15));
      } else if (k === 9) stone(c, x, y, 5 + rr() * 7, 4 + rr() * 4, rr() < 0.5 ? T.rock : '#b5a68e', rr() < 0.4);
      else if (k === 10) {
        const f = ((i / 12) | 0) % 4;
        for (let n = 0; n < 3 + (i % 4); n++) flower(c, x + rn(22), y + rn(11), 0.95 + rr() * 0.4, f);
      } else
        for (let n = 0; n < 5; n++) {
          const a = x + rn(16),
            b = y + rn(8);
          for (const [p, q] of [
            [-2.6, 0],
            [2.6, 0],
            [0, -2.8]
          ])
            F(E(a + p, b + q, 2.6, 2.2), n % 2 ? '#5f9a2a' : '#6fae34');
        }
    }
  }
  // gyepperem az út szélén: a túlsó oldalon rálógó párna, az innensőn felnyúló fűszálak
  function turf(c, runs, g3) {
    for (const [r, sg] of runs) {
      for (const [o1, dy, col, al] of [
        [-13, 9, '#4a2a14', 0.45],
        [-12, 3.4, OUT, 1],
        [-9, 0, '#5f9a22', 1],
        [-3, -3, '#79b22b', 1],
        [5, -5, g3.mid, 0.9]
      ]) {
        const p = new Path2D();
        r.forEach((v, i) => {
          const b = 5 * Math.sin(i * 1.05) + 6 * H2(i, sg + 4),
            k = o1 - b * (o1 < 0 ? 1 : 0.4),
            x = v.x + v.nx * sg * k,
            y = v.y + v.ny * sg * k + dy;
          if (!i) p.moveTo(x, y);
          else {
            const w = r[i - 1],
              k1 = o1 - (5 * Math.sin((i - 0.5) * 1.05) + (6 * (H2(i, sg + 4) + H2(i - 1, sg + 4))) / 2) * (o1 < 0 ? 1 : 0.4) - 3;
            p.quadraticCurveTo((x + w.x + w.nx * sg * k1) / 2, (y + w.y + w.ny * sg * k1 + dy) / 2, x, y);
          }
        });
        for (let i = r.length - 1; i >= 0; i--) {
          const v = r[i];
          p.lineTo(v.x + v.nx * sg * 24, v.y + v.ny * sg * 24);
        }
        p.closePath();
        c.globalAlpha = al;
        c.fillStyle = col;
        c.fill(p);
      }
      c.globalAlpha = 1;
      r.forEach((v, i) => {
        for (let k = 0; k < 3; k++) {
          const d = 6 + rr() * 34;
          dab(c, v.x + v.nx * sg * d, v.y + v.ny * sg * d, 40 + rr() * 26, 11, rn(0.4), [g3.dark, g3.mid, g3.lit][(i + k) % 3], 0.5);
        }
      });
    }
    const tf = [];
    for (const [r, sg] of runs)
      r.forEach((v, i) => {
        const lo = v.ny * sg;
        for (let k = 0; k < 2; k++) {
          if (rr() < 0.25) continue;
          const d = lo > 0.1 ? -8 + rr() * 9 : 2 + rr() * 12;
          tf.push([
            v.x + v.nx * sg * d + rn(4),
            v.y + v.ny * sg * d + (lo > 0.1 ? 9 : 2),
            lo > 0.1 ? 15 + rr() * 13 : 10 + rr() * 8,
            lo > 0.1 ? 5 : 4
          ]);
        }
      });
    tf.sort((a, b) => a[1] - b[1]);
    for (const [x, y, h, n] of tf) {
      const q = rr();
      tuft(
        c,
        x,
        y,
        h,
        n,
        q < 0.34 ? [g3.deep, '#4a7d1a', g3.dark] : q < 0.72 ? [g3.dark, g3.mid, '#5b9320'] : [g3.mid, g3.lit, g3.sun],
        rn(0.2)
      );
    }
  }
  // kőlábú fahíd; w: a víz három színe
  function bridge(c, b, [w0, w1, w2]) {
    at(
      b.x,
      b.y,
      () => {
        F('M-60 88H60V168H-60Z', w0, 0.35);
        F('M-54 88H54V142H-54Z', w1);
        F('M-54 88H54V122H-54Z', w2, 0.85);
        O('M-112 92Q-70 104 -58 128Q0 78 58 128Q70 104 112 92V70H-112Z', '#8d8478', { x: 0, y: 8 });
        for (let i = 0; i < 9; i++) L(`M${-96 + i * 24} ${84 + (i % 2) * 5}l6 14`, 1.8, '#665d54');
        O('M-104 -92H104V92H-104Z', '#b07a3a', { w: 4, x: 0, y: 5, h: 0 });
        for (let x = -104, i = 0; x < 104; x += 17, i++) {
          const p = ['#c98f4c', '#b87e3e', '#d6a05c', '#bf8644'][(i * 3) % 4];
          F(`M${x + 1} -91h15v182h-15Z`, p);
          F(`M${x + 1.5} -91h3.5v182h-3.5Z`, lt(p, 0.35), 0.6);
          F(`M${x + 13} -91h3v182h-3Z`, dk(p, 0.3), 0.55);
          L(`M${x} -91V91`, 2.4, '#54331a');
          c.lineWidth = 1.1;
          c.strokeStyle = 'rgba(94,56,24,.55)';
          for (let k = 0; k < 3; k++) {
            const y = -84 + rr() * 150,
              g0 = x + 5 + rr() * 6;
            c.beginPath();
            c.moveTo(g0, y);
            c.quadraticCurveTo(g0 + 2, y + 14, g0 - 1, y + 26 + rr() * 14);
            c.stroke();
          }
          F(E(x + 8, -76, 1.9) + E(x + 8, 76, 1.9), '#4a2d16');
          F(E(x + 7.4, -76.6, 0.8) + E(x + 7.4, 75.4, 0.8), '#f0cf96');
        }
        F('M-104 -92H104V-70H-104Z', '#2a1712', 0.26);
        F('M-104 -70H104V-60H-104Z', '#2a1712', 0.12);
        F('M-104 -30H104V30H-104Z', '#ffe9b0', 0.12);
        for (const y of [-98, 90]) {
          F(`M-122 ${y + 10}h244v9h-244Z`, '#1f1410', 0.3);
          O(RR(-118, y - 14, 236, 26, 5), '#aaa092', { x: 0, y: 9, h: 3 });
          for (let x = -118, i = 0; x < 104; i++) {
            const w = 26 + H2(i, y) * 18;
            F(RR(x + 2, y - 12, Math.min(w, 116 - x) - 3, 12, 3), i % 3 ? '#c4baa9' : '#b3a898', 0.85);
            L(`M${x + w} ${y - 12}v23`, 1.8, '#665d54');
            x += w;
          }
          for (const x of [-116, 116]) {
            O(RR(x - 15, y - 30, 30, 44, 4), '#b5ab9b', { x: 8, y: 8, h: 3 });
            L(`M${x - 12} ${y - 8}h22M${x - 2} ${y - 8}v18`, 1.6, '#756b60');
            O(RR(x - 19, y - 38, 38, 13, 4), '#d6cdbb', { w: 3, x: 3, y: 5, h: 2 });
            F(E(x + 8, y + 9, 8, 4), '#7fa03a', 0.8);
          }
        }
      },
      b.a
    );
  }
  MAP.ground1 = MAP.ground;
  MAP.ground = function (c, L0, T, paths, K) {
    if (!G2.on || L0.id !== 1) return MAP.ground1(c, L0, T, paths, K);
    DR.use(c);
    S1 = 21;
    const W = L0.w * 200,
      H = L0.h * 200,
      hw = 104;
    c.save();
    c.scale(K / 100, K / 100);
    c.translate(W / 2, H / 2);
    c.imageSmoothingQuality = 'high';
    const g3 = { deep: '#5b9320', dark: '#6ba324', mid: '#7cb42c', lit: '#8fc437', sun: '#a6d44a' };
    c.fillStyle = g3.mid;
    c.fillRect(-W / 2, -H / 2, W, H);
    // 1. alapozás
    grass(c, W, H, g3);
    for (const q of L0.cliffs || []) cliff(c, q[0], q[1], q[2], T);
    // 2. búzatábla
    for (const [fx, fz, a, b] of L0.fields || []) {
      const x = fx * 100,
        y = fz * 100,
        w = a * 100,
        h = b * 100;
      F(`M${x - w - 6} ${y - h}H${x + w + 14}V${y + h + 16}H${x - w - 6}Z`, '#1f3010', 0.25);
      O(
        `M${x - w} ${y - h}Q${x} ${y - h - 12} ${x + w} ${y - h + 4}L${x + w + 8} ${y + h}Q${x} ${y + h + 12} ${x - w - 6} ${y + h - 4}Z`,
        '#9a6432',
        { w: 3, x: 0, y: 12, h: 3 }
      );
      for (let i = 0; i < (w * h) / 700; i++) dab(c, x + rn(w - 30), y + rn(h - 10), 60, 10, rn(0.06), i % 2 ? '#7d4f28' : '#b87c42', 0.5);
      const R = Math.round(b * 7.4);
      for (let r = 0; r < R; r++) {
        const yy = y - h + 22 + (r * (2 * h - 24)) / R;
        F(`M${x - w + 6} ${yy + 3}h${2 * w - 10}v5h${-2 * w + 10}Z`, '#5f3a1c', 0.55);
        for (let k = 0; k < w / 6.2; k++) {
          const px = x - w + 14 + k * 12.4 + rn(3),
            hh = 21 + rr() * 9,
            le = rn(5) + 3;
          c.lineCap = 'round';
          c.strokeStyle = '#6b431a';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(px, yy + 3);
          c.quadraticCurveTo(px, yy - hh * 0.5, px + le, yy - hh);
          c.stroke();
          c.strokeStyle = ['#dba02a', '#f0c23e', '#ffe07a'][k % 3];
          c.lineWidth = 3.1;
          c.stroke();
          F(E(px + le, yy - hh + 1, 4.6, 7.4), '#6b431a');
          F(E(px + le, yy - hh, 3.3, 6), ['#f0c23e', '#ffdd70', '#ffeba6'][k % 3]);
        }
      }
    }
    // 3. patak: földpart, mélyülő víz, fodrok, hab
    const riv = L0.river ? S.smooth(L0.river) : null,
      rc = [];
    if (riv) {
      for (let s = 0; s < riv.len; s += 0.1) {
        const q = S.at(riv, s, {});
        rc.push([q.x * 100, q.z * 100, q.a]);
      }
      const wob = (k, sd) => 1 + 0.1 * Math.sin(k * 0.18 + sd) + 0.07 * Math.sin(k * 0.42) + 0.03 * Math.sin(k * 0.9 + sd * 2);
      const ed = (w, sd) => rc.map((v, k) => [v[0] - Math.sin(v[2]) * w * wob(k, sd) * sd, v[1] + Math.cos(v[2]) * w * wob(k, sd) * sd]);
      const rb = (w, col, dx, al) => {
        const p = new Path2D(),
          a = ed(w, -1),
          b = ed(w, 1).reverse();
        [...a, ...b].forEach((v, i) => (i ? p.lineTo(v[0] + (dx || 0), v[1]) : p.moveTo(v[0] + (dx || 0), v[1])));
        p.closePath();
        c.globalAlpha = al === undefined ? 1 : al;
        c.fillStyle = col;
        c.fill(p);
        c.globalAlpha = 1;
        return p;
      };
      for (let i = 5; i > 0; i--) rb(78 + i * 5, '#3f6a14', 0, 0.1);
      rb(79, OUT);
      rb(75, '#6b4524');
      rb(71, '#8f6234', 2);
      rb(65, '#b98c50', 3);
      rb(60, '#d8b272', 3, 0.7);
      rb(55, '#17586f');
      rb(52, '#1f7f9c');
      const wp = rb(50, '#2b9bba');
      c.save();
      c.clip(wp);
      for (let w = 44; w > 8; w -= 6) rb(w, '#5fcfe2', 2, 0.13);
      for (let i = 0; i < rc.length; i++) {
        const v = rc[i];
        for (let k = 0; k < 3; k++) {
          const d = rn(44);
          dab(
            c,
            v[0] - Math.sin(v[2]) * d,
            v[1] + Math.cos(v[2]) * d,
            40 + rr() * 40,
            8 + rr() * 7,
            v[2] + rn(0.12),
            ['#46b8d2', '#1f86a4', '#8fe4ee', '#2b9bba'][(i + k) % 4],
            0.34
          );
        }
      }
      c.lineCap = 'round';
      for (let i = 5; i < rc.length - 6; i += 3) {
        const v = rc[i],
          d = rn(38),
          l = 3 + ((rr() * 4) | 0),
          x = v[0] - Math.sin(v[2]) * d,
          y = v[1] + Math.cos(v[2]) * d,
          e = rc[Math.min(rc.length - 1, i + l)],
          x2 = e[0] - Math.sin(e[2]) * d,
          y2 = e[1] + Math.cos(e[2]) * d;
        c.strokeStyle = i % 2 ? 'rgba(235,252,255,.55)' : 'rgba(190,240,250,.4)';
        c.lineWidth = 1.6 + rr() * 2;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo((x + x2) / 2 + rn(7), (y + y2) / 2, x2, y2);
        c.stroke();
      }
      {
        const sh = ed(48, 1),
          s2 = ed(48, -1),
          left = sh[4][0] < s2[4][0] ? sh : s2;
        for (const [lw, al] of [
          [34, 0.1],
          [22, 0.14],
          [11, 0.2]
        ]) {
          c.strokeStyle = `rgba(10,50,74,${al})`;
          c.lineWidth = lw;
          c.beginPath();
          left.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
          c.stroke();
        }
      }
      for (const sd of [-1, 1]) {
        const e = ed(47.5, sd);
        let on = 0;
        c.strokeStyle = 'rgba(240,253,255,.85)';
        for (let i = 0; i < e.length - 1; i++) {
          const a = nz(i * 0.22, sd * 5 + 9) > 0.42;
          if (a && !on) {
            c.beginPath();
            c.moveTo(...e[i]);
            on = 1;
            c.lineWidth = 2.4 + 2.2 * H2(i, sd);
          } else if (a) c.lineTo(...e[i]);
          if (on && (!a || i > e.length - 3)) {
            c.stroke();
            on = 0;
          }
        }
      }
      c.restore();
      for (const sd of [-1, 1]) {
        const e = ed(80, sd),
          e2 = ed(60, sd);
        for (let i = 2; i < e.length; i += 1) {
          const [x, y] = e[i];
          if (rr() < 0.8)
            tuft(c, x + rn(5), y + 6 + rn(4), 13 + rr() * 11, 4, rr() < 0.5 ? [g3.deep, '#4a7d1a', g3.dark] : [g3.dark, g3.mid, g3.lit]);
          if (rr() < 0.11)
            stone(c, e2[i][0] + rn(7), e2[i][1] + rn(5), 6 + rr() * 13, 4 + rr() * 8, rr() < 0.5 ? '#a9a298' : '#8f8a88', rr() < 0.35);
        }
      }
    }
    // 4. út: bevágott földút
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
          return { x: q.x - q.ty * w, y: q.y + q.tx * w, nx: -q.ty, ny: q.tx, tx: q.tx, ty: q.ty };
        });
    const same = (j, i) => {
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
      edges = cen.map((o, j) => [side(o, -hw, j + 1), side(o, hw, j + 4)]);
    for (let j = 1; j < cen.length; j++)
      cen[j].forEach((_, i) => {
        const m = same(j, i);
        if (m >= 0) {
          edges[j][0][i] = edges[0][0][m];
          edges[j][1][i] = edges[0][1][m];
        }
      });
    const fill = (g0, col, dy, al) => {
      const p = new Path2D();
      for (let j = 0; j < cen.length; j++) {
        const a = edges[j][0],
          b = edges[j][1],
          q = new Path2D();
        a.forEach((v, i) => {
          const x = v.x - v.nx * g0,
            y = v.y - v.ny * g0 + (dy || 0);
          i ? q.lineTo(x, y) : q.moveTo(x, y);
        });
        for (let i = b.length - 1; i >= 0; i--) {
          const v = b[i];
          q.lineTo(v.x + v.nx * g0, v.y + v.ny * g0 + (dy || 0));
        }
        q.closePath();
        if (al === undefined || al === 1) {
          c.fillStyle = col;
          c.fill(q);
        }
        p.addPath(q);
      }
      if (al !== undefined && al < 1) {
        c.globalAlpha = al;
        c.fillStyle = col;
        c.fill(p, 'nonzero');
        c.globalAlpha = 1;
      }
      return p;
    };
    for (let i = 5; i > 0; i--) fill(6 + i * 6, '#3f6a14', 2, 0.11);
    fill(9, OUT, -5);
    fill(7, '#5f3c20', -4);
    fill(6, '#8a5c30', 0);
    fill(1, '#a87c42', 6);
    const rp = fill(-3, '#d2a653', 9);
    c.save();
    c.clip(rp);
    for (const [d, col, al] of [
      [96, '#dcb362', 0.5],
      [84, '#e3bd6c', 0.5],
      [70, '#e9c777', 0.5],
      [54, '#efd084', 0.45],
      [36, '#f4d992', 0.4],
      [20, '#f8e2a2', 0.3]
    ])
      for (const o of cen) {
        const a = side(o, -d, 7),
          b = side(o, d, 9),
          p = new Path2D();
        a.forEach((v, i) => (i ? p.lineTo(v.x, v.y) : p.moveTo(v.x, v.y)));
        for (let i = b.length - 1; i >= 0; i--) p.lineTo(b[i].x, b[i].y);
        p.closePath();
        c.globalAlpha = al;
        c.fillStyle = col;
        c.fill(p);
      }
    c.globalAlpha = 1;
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i],
          A = Math.atan2(q.ty, q.tx);
        for (let k = 0; k < 4; k++) {
          const d = rn(100),
            e = Math.abs(d) > 62,
            n = nz(i * 0.09, d * 0.02 + 4);
          dab(
            c,
            q.x - q.ty * d + rn(6),
            q.y + q.tx * d,
            44 + rr() * 64,
            8 + rr() * 13,
            A + rn(0.16),
            e
              ? ['#c4954a', '#d2a653', '#b5863f', '#e0b765'][(i + k) % 4]
              : n > 0.5
                ? ['#fae7ae', '#f3d88f', '#ecca7a'][k % 3]
                : ['#dfb865', '#e8c576', '#f3d88f'][k % 3],
            0.32
          );
        }
      }
    for (const o of cen)
      for (const d0 of [-30, 30])
        for (let i = 2; i < o.length; i += 2) {
          const q = o[i],
            n = nz(i * 0.07, d0),
            d = d0 + Math.sin(i * 0.05) * 7,
            A = Math.atan2(q.ty, q.tx);
          if (n > 0.3) {
            dab(c, q.x - q.ty * d, q.y + q.tx * d, 44, 15, A, '#c4954a', 0.2 + n * 0.22);
            dab(c, q.x - q.ty * (d + 9), q.y + q.tx * (d + 9), 40, 5, A, '#fff0c0', 0.3);
          }
        }
    // a gyepperem árnyéka a felső élen, derengés az alsón
    for (const e of edges)
      for (const sg of [0, 1])
        for (const [lw, al] of [
          [44, 0.07],
          [28, 0.1],
          [15, 0.16]
        ]) {
          c.lineJoin = c.lineCap = 'round';
          let on = 0;
          c.strokeStyle = `rgba(92,48,22,${al})`;
          c.lineWidth = lw;
          c.beginPath();
          e[sg].forEach(v => {
            const up = v.ny * (sg ? 1 : -1) < 0.1;
            if (up) {
              on ? c.lineTo(v.x, v.y + 4) : c.moveTo(v.x, v.y + 4);
              on = 1;
            } else on = 0;
          });
          c.stroke();
        }
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i];
        if (nz(i * 0.11, 40) > 0.5 && rr() < 0.6) {
          const d = rn(96),
            x = q.x - q.ty * d,
            y = q.y + q.tx * d,
            a = 1.2 + rr() * rr() * 4;
          F(E(x + 1, y + 1.4, a, a * 0.7), '#8a5c30', 0.7);
          F(E(x, y, a, a * 0.7), rr() < 0.5 ? '#fbeec6' : '#c9a878');
        }
        if (rr() < 0.14) {
          const d = (rr() < 0.5 ? -1 : 1) * (72 + rr() * 24);
          stone(c, q.x - q.ty * d, q.y + q.tx * d, 5 + rr() * 7, 4 + rr() * 4, rr() < 0.5 ? '#b39a7c' : '#9c948c');
        }
        if (rr() < 0.03) {
          const d = rn(60),
            x = q.x - q.ty * d,
            y = q.y + q.tx * d;
          L(`M${x} ${y}l${rn(12)} ${5 + rr() * 6}l${rn(14)} ${4 + rr() * 6}`, 1.6, '#b5863f');
        }
      }
    c.restore();
    const bridges = [];
    if (riv)
      cen.forEach(o => {
        let b = { d: 1e9 };
        for (const q of o)
          for (const v of rc) {
            const d = Math.hypot(q.x - v[0], q.y - v[1]);
            if (d < b.d) b = { d, x: q.x, y: q.y, a: Math.atan2(q.ty, q.tx) };
          }
        if (b.d < 40) bridges.push(b);
      });
    const dup = (j, i) => same(j, Math.min(cen[j].length - 1, i)) >= 0,
      lone = cen.map((o, j) => cen.map((p, m) => (m === j ? [] : o.filter(q => !p.some(v => Math.hypot(v.x - q.x, v.y - q.y) < 26))))),
      inside = (x, y, j, w) =>
        cen.some((o, m) => m !== j && lone[m][j].some(q => Math.abs(q.x - x) < w && Math.hypot(q.x - x, q.y - y) < w)),
      nearB = (x, y) => bridges.some(b => Math.hypot(b.x - x, b.y - y) < 150 && Math.abs(b.x - x) < 104);
    // 5. gyepperem: a túlsó oldalon rálógó párna, az innensőn felnyúló fűszálak
    const runs = [];
    edges.forEach((e, j) =>
      e.forEach((pts, sg) => {
        let r = [];
        const end = () => {
          if (r.length > 3) runs.push([r, sg ? 1 : -1]);
          r = [];
        };
        pts.forEach((v, i) => (dup(j, i) || inside(v.x, v.y, j, hw - 4) || nearB(v.x, v.y) ? end() : r.push(v)));
        end();
      })
    );
    turf(c, runs, g3);
    // 6. hidak
    for (const b of bridges) bridge(c, b, ['#0c3d52', '#2b9bba', '#124c63']);
    const field = (x, y, r) =>
      (L0.fields || []).some(f => Math.abs(f[0] * 100 - x) < f[2] * 100 + r && Math.abs(f[1] * 100 - y) < f[3] * 100 + r);
    const free = (x, y, r) =>
      !field(x, y, r) &&
      !(L0.cliffs || []).some(q => Math.abs(q[0] * 100 - x) < q[2] * 100 + r && y > q[1] * 100 - 90 - r * 0.3 && y < q[1] * 100 + 24 + r) &&
      rc.every(v => Math.hypot(v[0] - x, v[1] - y) > 88 + r) &&
      cen.every(o => o.every(q => Math.hypot(q.x - x, q.y - y) > hw + r)) &&
      L0.pads.every(p => Math.hypot(p[0] * 100 - x, p[1] * 100 - y) > 96 + r * 0.6);
    // 7. apróságok
    meadow(c, W, H, g3, T, free);
    // 8. fény: meleg nap balról fentről, hűvösebb szélek
    {
      let q = c.createRadialGradient(-W * 0.22, -H * 0.3, 60, -W * 0.1, -H * 0.1, W * 0.66);
      q.addColorStop(0, 'rgba(255,240,150,.26)');
      q.addColorStop(0.5, 'rgba(255,240,160,.05)');
      q.addColorStop(1, 'rgba(24,30,70,.26)');
      c.fillStyle = q;
      c.fillRect(-W / 2, -H / 2, W, H);
      for (const [y0, y1] of [
        [-H / 2, -H / 2 + 230],
        [H / 2, H / 2 - 170]
      ]) {
        q = c.createLinearGradient(0, y0, 0, y1);
        q.addColorStop(0, 'rgba(20,28,40,.44)');
        q.addColorStop(1, 'rgba(20,28,40,0)');
        c.fillStyle = q;
        c.fillRect(-W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0));
      }
    }
    c.restore();
    return { free, bridges: bridges.map(b => [b.x / 100, b.y / 100]) };
  };
  // közös ecsetek a többi festett tájnak (ground3.js)
  MAP.GP = { mk, H2, nz, fb, dab, tuft, blob, stone, flower, grass, meadow, turf, bridge, rr, rn, seed: n => (S1 = n) };
})();
