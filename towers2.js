// ===== TORNYOK RÉSZLETES RAJZAI =====
// Egy forgó torony több térbeli elemből áll össze: dobozok, csövek, tárcsák, fejek. A scene() mélység szerint rendezi és rajzolja őket.
// x: előre (a cső iránya), y: oldalra, z: felfelé. TT: a forgó rész, TB: a talapzat, TX: az élő (mozgó) részletek.
(function () {
  'use strict';
  const { O, F, L, X, E, at, mix, dk, lt, RR, Q, C, TB, TT, TOP, MISC, cyl, box3, P2, ground, pc, headSpr, lamp, plate } = DR,
    OUT = '#2a1712',
    TAU = Math.PI * 2,
    G = () => DR.g,
    OR = C.or,
    r1 = v => Math.round(v * 10) / 10;
  const TX = (DR.TX = {});
  const V = a => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return (x, y, z) => [x * c - y * s, (x * s + y * c) * 0.6 - (z || 0) * 0.8];
  };
  function scene(a, parts) {
    const c = Math.cos(a),
      s = Math.sin(a);
    parts
      .filter(Boolean)
      .map(p => [p.x * s + p.y * c + p.z * 0.35 + (p.k || 0), p])
      .sort((p, q) => p[0] - q[0])
      .forEach(p => p[1].f(a));
  }
  const box = (x0, x1, y0, y1, z0, z1, c, deco, plain) => ({
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    z: (z0 + z1) / 2,
    f: a => {
      const pr = box3(a, 0, [x0, x1, y0, y1, z0, z1], c, plain);
      if (deco) deco(pr, a);
    }
  });
  // cső: gyűrűkkel; q: emelkedés
  const tub = (x0, x1, y, z, r, c, o = {}) => ({
    x: (x0 + x1) / 2,
    y,
    z,
    k: o.k,
    f: a => {
      const v = V(a),
        Z = x => z + (x - x0) * (o.q || 0),
        p = v(x0, y, Z(x0)),
        q = v(x1, y, Z(x1));
      G().lineCap = o.cap || 'round';
      const ln = (d, w, col) => {
        const g = G();
        g.lineWidth = w;
        g.strokeStyle = col;
        g.beginPath();
        g.moveTo(d[0][0], d[0][1]);
        g.lineTo(d[1][0], d[1][1]);
        g.stroke();
      };
      ln([p, q], r * 2 + 6.4, OUT);
      ln([p, q], r * 2, dk(c, 0.28));
      ln(
        [
          [p[0], p[1] - r * 0.24],
          [q[0], q[1] - r * 0.24]
        ],
        r * 1.42,
        c
      );
      ln(
        [
          [p[0], p[1] - r * 0.55],
          [q[0], q[1] - r * 0.55]
        ],
        Math.max(1.2, r * 0.3),
        lt(c, 0.6)
      );
      for (const [x, w, h, col] of o.rings || []) {
        const m = v(x, y, Z(x)),
          n = v(x + w, y, Z(x + w));
        G().lineCap = 'butt';
        const ex = n[0] - m[0] || 0.01,
          ey = n[1] - m[1] || 0.01,
          d = Math.hypot(ex, ey),
          k = 3 / d,
          m2 = [m[0] - ex * k, m[1] - ey * k],
          n2 = [n[0] + ex * k, n[1] + ey * k];
        ln([m2, n2], h * 2 + 6, OUT);
        ln([m, n], h * 2, dk(col, 0.25));
        ln(
          [
            [m[0], m[1] - h * 0.3],
            [n[0], n[1] - h * 0.3]
          ],
          h * 1.25,
          col
        );
      }
      if (o.hole) {
        const m = v(x1 + (o.hx || 0), y, Z(x1));
        O(E(m[0], m[1], o.hole), '#1c1418', { w: 1.2, flat: 1 });
        if (o.glow) {
          F(E(m[0], m[1], o.hole * 0.8), o.glow);
          F(E(m[0], m[1], o.hole * 0.4), '#fff');
        }
      }
    }
  });
  const disc = (x, y, z, r, h, c, o = {}) => ({
    x,
    y,
    z: z + h / 2,
    k: o.k,
    f: a => {
      const p = V(a)(x, y, z),
        t = p[1] - h * 0.8;
      O(`M${r1(p[0] - r)} ${r1(t)}V${r1(p[1])}A${r} ${r * 0.5} 0 0 0 ${r1(p[0] + r)} ${r1(p[1])}V${r1(t)}Z`, c, {
        w: 2.8,
        x: r * 0.35,
        y: 0,
        h: 1.5
      });
      O(E(p[0], t, r, r * 0.5), lt(c, 0.22), { w: 2.2, x: -2, y: -1.5, h: 0 });
      if (o.top) o.top(p[0], t);
    }
  });
  const dome = (x, y, z, r, c, o = {}) => ({
    x,
    y,
    z,
    k: o.k,
    f: a => {
      const p = V(a)(x, y, z),
        h = r * (o.h || 1.1);
      O(
        `M${r1(p[0] - r)} ${r1(p[1])}Q${r1(p[0] - r)} ${r1(p[1] - h * 1.25)} ${r1(p[0])} ${r1(p[1] - h * 1.25)}Q${r1(p[0] + r)} ${r1(p[1] - h * 1.25)} ${r1(p[0] + r)} ${r1(p[1])}Q${r1(p[0])} ${r1(p[1] + r * 0.5)} ${r1(p[0] - r)} ${r1(p[1])}Z`,
        c,
        { w: 2.8, x: r * 0.35, y: r * 0.25, h: 2 }
      );
      if (o.deco) o.deco(p[0], p[1], r, h);
    }
  });
  const quad = (pts, c, o = {}) => ({
    x: pts.reduce((q, p) => q + p[0], 0) / pts.length,
    y: pts.reduce((q, p) => q + p[1], 0) / pts.length,
    z: pts.reduce((q, p) => q + p[2], 0) / pts.length,
    k: o.k,
    f: a => {
      const v = V(a),
        q = pts.map(p => v(...p)),
        g = G(),
        d = P2(q);
      g.lineJoin = 'round';
      g.lineWidth = 6;
      g.strokeStyle = OUT;
      g.stroke(d);
      g.fillStyle = Math.cos(a) * (o.n || 1) > 0 ? c : dk(c, 0.28);
      g.fill(d);
      const cx = q.reduce((s, p) => s + p[0], 0) / q.length,
        cy = q.reduce((s, p) => s + p[1], 0) / q.length,
        m = q.map(p => [cx + (p[0] - cx) * 0.76, cy + (p[1] - cy) * 0.76]);
      g.lineWidth = 1.5;
      g.strokeStyle = dk(c, 0.5);
      g.stroke(P2(m));
      for (const p of m) F(E(p[0], p[1], 1.3), OUT);
      if (o.deco) o.deco(v);
    }
  });
  const head = (x, y, z, look, s, col) => ({
    x,
    y,
    z: z + 14,
    f: a => {
      const p = V(a)(x, y, z),
        g = G();
      at(p[0], p[1], () => {
        g.save();
        g.beginPath();
        g.rect(-40, -80, 80, 82);
        g.clip();
        g.scale(s, s);
        if (Math.cos(a) < 0) g.scale(-1, 1);
        O('M-17 6Q-18 -12 -8 -14H8Q19 -12 18 6Z', col, { w: 3.4, x: 4, y: 3 });
        L('M-6 -13L2 -4L10 -13', 1.8, dk(col, 0.4));
        g.drawImage(headSpr(look), -47, -69, 100, 100);
        g.restore();
      });
    }
  });
  const fr = (x, y, z, f, k) => ({
    x,
    y,
    z,
    k,
    f: a => {
      const p = V(a)(x, y, z);
      at(p[0], p[1], () => f(a));
    }
  });
  const STEEL = '#8d98a3',
    DARK = '#4a525c',
    bolt = (x, y, r) => F(E(x, y, r || 1.5), OUT);
  // ------------------------------------------------------------ TALAPZAT: fokozatonként más
  const bagRing = (r, y0, n, a0, a1) => {
    const q = [];
    for (let i = 0; i < n; i++) {
      const t = a0 + ((a1 - a0) * i) / (n - 1);
      q.push([Math.cos(t) * r, y0 + Math.sin(t) * r * 0.36]);
    }
    q.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) =>
      O(`M${r1(x - 13)} ${r1(y - 6)}q13 -7 26 0q6 6 0 12q-13 5 -26 0q-6 -6 0 -12Z`, i % 3 ? C.tan : lt(C.tan, 0.15), {
        w: 2.6,
        x: 4,
        y: 4,
        h: 1.5
      })
    );
  };
  const seams = (rx, ry, y, h, n, c, w) => {
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * Math.PI,
        x = Math.cos(t) * rx,
        q = y + Math.sin(t) * ry;
      L(`M${r1(x)} ${r1(q - h + 2)}V${r1(q - 1.5)}`, w || 1.7, dk(c, 0.42));
    }
  };
  const tuft = (x, y, s) =>
      at(
        x,
        y,
        () => {
          F('M-9 2L-12 -7L-5 -2L-3 -13L2 -3L7 -11L8 2Q0 5 -9 2Z', '#4f7f1a');
          L('M-3 -1L-3 -9M4 -1L6 -7', 1.3, '#93c62c');
        },
        0,
        s || 1
      ),
    peb = (x, y, s) => at(x, y, () => O('M-6 1Q-7 -5 -1 -6Q6 -6 6 0Q3 4 -6 1Z', '#b5ab98', { w: 1.9, x: 2, y: 2, h: 1 }), 0, s || 1);
  function base(l, c0, o = {}) {
    const c = pc(c0);
    ground();
    F(E(8, 10, 86, 30), OUT, 0.28);
    tuft(-92, 20, 0.9);
    tuft(93, 16, 1);
    peb(-82, 31, 0.9);
    peb(85, 28, 0.8);
    if (l === 1) {
      // deszkaemelvény homokzsákokkal
      bagRing(66, 0, 8, Math.PI * 1.08, Math.PI * 1.92);
      cyl(58, 20, 4, 14, '#a8783e', { h: 2 });
      seams(58, 20, 4, 14, 11, '#a8783e', 2);
      for (let i = -4; i < 5; i++) {
        const x = i * 12.5,
          h = 20 * Math.sqrt(Math.max(0, 1 - (x * x) / 3364));
        L(`M${x} ${r1(-10 - h + 2)}V${r1(-10 + h - 2)}`, 1.7, '#7d5426');
      }
      cyl(38, 13, -13, 16, c, { h: 2 });
      seams(38, 13, -13, 16, 5, c);
      bagRing(68, 5, 9, Math.PI * 0.04, Math.PI * 0.96);
      O(RR(-15, 14, 30, 13, 2), '#8a5a2c', { w: 2.6, x: 3, y: 3 });
      L('M-13 20.500H13', 1.7, OUT);
      return;
    }
    if (l === 2) {
      // betongyűrű acéllemezekkel
      cyl(74, 25, 6, 14, '#b7b2a4', { h: 2 });
      seams(74, 25, 6, 14, 9, '#b7b2a4');
      for (const [x, y] of [
        [-52, 12],
        [-20, 25],
        [36, 20],
        [60, 6]
      ])
        L(`M${x} ${y - 6}l5 4l-3 5`, 1.5, '#7d786c');
      cyl(57, 19, -10, 14, c, { h: 2 });
      seams(57, 19, -10, 14, 8, c);
      for (const x of [-56, -28, 28, 56]) plate(x, 25 - Math.abs(x) * 0.3, 21, 22, c, x < 0 ? 4 : -4);
      cyl(39, 13, -21, 11, DARK, { h: 1.5 });
      seams(39, 13, -21, 11, 6, DARK);
    } else if (l === 3) {
      // páncélozott, támpillérekkel
      cyl(78, 27, 7, 14, C.dk, { h: 2 });
      seams(78, 27, 7, 14, 10, C.dk);
      cyl(62, 21, -8, 19, c, { h: 2.5 });
      seams(62, 21, -8, 19, 8, c);
      L('M-61 -18Q0 13 61 -18', 2, lt(c, 0.45));
      for (const x of [-62, -34, 34, 62]) {
        const y = 25 - Math.abs(x) * 0.26;
        O(`M${x - 11} ${y}L${x - 8} ${y - 34}L${x} ${y - 41}L${x + 8} ${y - 34}L${x + 11} ${y}Q${x} ${y + 5} ${x - 11} ${y}Z`, STEEL, {
          w: 2.8,
          x: 5,
          y: 3
        });
        bolt(x, y - 30);
        bolt(x, y - 10);
        L(`M${x - 6} ${y - 20}h12`, 2, dk(STEEL, 0.4));
      }
      cyl(40, 14, -25, 10, DARK, { h: 1.5 });
    } else {
      // vezérelt lövegállás: sávok, fények, pilonok
      cyl(80, 28, 8, 14, '#39404b', { h: 2 });
      seams(80, 28, 8, 14, 12, '#39404b');
      L('M-79 2Q0 33 79 2', 3, OR);
      cyl(66, 23, -7, 22, c, { h: 3 });
      seams(66, 23, -7, 22, 9, c);
      L('M-65 -14Q0 14 65 -14', 7.5, OUT);
      L('M-65 -14Q0 14 65 -14', 4, OR);
      for (const x of [-70, 70]) {
        O(`M${x - 10} 14V-24L${x} -34L${x + 10} -24V14Q${x} 19 ${x - 10} 14Z`, STEEL, { w: 2.8, x: 5, y: 3 });
        O(RR(x - 5, -20, 10, 14, 2), '#1f3a4a', { w: 1.8, flat: 1 });
        F(RR(x - 3, -18, 6, 10, 1), o.glow || C.cy);
        L(`M${x - 6} 2h12M${x - 6} 8h12`, 2, OR);
      }
      for (const x of [-38, 38]) plate(x, 20, 24, 27, c, x < 0 ? 4 : -4);
      cyl(42, 14, -28, 10, DARK, { h: 1.5 });
      L('M-41 -33Q0 -18 41 -33', 2, o.glow || C.cy);
    }
    // elülső ajtó, figyelmeztető csík, lámpák
    O('M-19 28V2Q0 7 19 2V28Q0 34 -19 28Z', dk(c, 0.08), { w: 2.8, x: 4, y: 4, h: 1.5 });
    O('M-11 28V9Q0 12 11 9V28Q0 32 -11 28Z', dk(c, 0.35), { w: 2.2, x: 3, y: 2 });
    for (let i = 0; i < 3; i++) F(`M${-16 + i * 12} 4.500l4 -3.500h4l-4 4.500Z`, C.ye);
    bolt(7, 20, 1.7);
    lamp(-29, 16, 10, l > 2 ? OR : C.ye);
    lamp(29, 16, 10, l > 2 ? OR : C.ye);
    if (l > 2) {
      X('M-74 12Q-90 18 -98 10', 2.6, l > 3 ? OR : STEEL, 2.6);
    }
  }
  Object.assign(TOP, {
    gun: l => -26 - l * 3,
    rocket: l => -26 - l * 3,
    flame: l => -26 - l * 3,
    cryo: l => -26 - l * 3,
    tesla: l => -22 - l * 3,
    rail: l => -26 - l * 3,
    sat: l => -26 - l * 3,
    radar: l => -28 - l * 3
  });
  // apróságok a tornyok mellett
  const kbox = (x, y, s, c) =>
      at(
        x,
        y,
        () => {
          O(RR(-13, -15, 26, 16, 2), c || '#7f9b35', { w: 2.6, x: 4, y: 3, h: 1.5 });
          O(RR(-14, -19, 28, 6, 1.5), lt(c || '#7f9b35', 0.12), { w: 2.2, x: 3, y: 2, h: 1 });
          L('M-8 -13V0M8 -13V0', 1.4, dk(c || '#7f9b35', 0.45));
          O(RR(-3, -14, 6, 5, 1), C.ye, { w: 1.3, flat: 1 });
        },
        0,
        s || 1
      ),
    can = (x, y, c, s) =>
      at(
        x,
        y,
        () => {
          O('M-8 -24V-2Q0 4 8 -2V-24Q0 -30 -8 -24Z', c, { w: 2.6, x: 4, y: 0, h: 1.5 });
          L('M-8 -17Q0 -13 8 -17M-8 -7Q0 -3 8 -7', 1.6, dk(c, 0.45));
          O(RR(-3, -31, 6, 5, 1.5), C.std, { w: 1.8, h: 0.8, x: 1, y: 1 });
        },
        0,
        s || 1
      ),
    reel = (x, y) =>
      at(x, y, () => {
        O(E(0, -11, 14, 14), C.wood, { w: 2.8, x: 3, y: 3 });
        O(E(0, -11, 9.5, 9.5), '#39404b', { w: 1.8, flat: 1 });
        L(E(0, -11, 7, 7), 1.4, OR);
        O(E(0, -11, 3.5), '#e0b878', { w: 1.5, h: 0.8 });
      });
  const shells = (x, y, n) => {
      for (let i = 0; i < n; i++)
        at(x + (i % 3) * 9 - (i > 2 ? -4 : 0), y - (i > 2 ? 7 : 0), () => {
          O(RR(-7, -7, 17, 8, 3), C.ye, { w: 2, x: 2, y: 3, h: 1 });
          F(E(10, -3, 1.8, 3), '#c8402c');
        });
    },
    rockt = (x, y, s) =>
      at(
        x,
        y,
        () => {
          O('M-30 -5l-8 -6h8l6 5ZM-30 3l-8 6h8l6 -5Z', C.redd, { w: 2, flat: 1 });
          O('M-30 -6H16Q28 -4 32 -1Q28 3 16 4H-30Z', C.wh, { w: 2.6, x: 2, y: 3 });
          O('M16 -6Q28 -4 32 -1Q28 3 16 4Z', C.red, { w: 2.2, x: 1, y: 2 });
          L('M-12 -6V4', 3, C.ye);
        },
        -0.08,
        s || 0.8
      ),
    sign = (x, y) =>
      at(x, y, () => {
        X('M0 0V-18', 2.6, C.wood, 3);
        O('M0 -34l12 17h-24Z', C.ye, { w: 2, x: 2, y: 2, h: 1 });
        L('M0 -29v6M0 -20.500v.5', 2.2, OUT);
      });
  const gen = (x, y, c) =>
    at(x, y, () => {
      O(RR(-17, -20, 34, 21, 3), c || '#7f9b35', { w: 2.6, x: 4, y: 4 });
      L('M-12 -14h11M-12 -10h11M-12 -6h11', 1.6, OUT);
      F(E(8, -13, 2.4), '#7be04a');
      F(E(8, -7, 2.4), OR);
      X('M12 -20v-6h5', 2.4, C.std, 3);
    });
  // ------------------------------------------------------------ GÉPÁGYÚ
  TB.gun = l => {
    base(l, C.ol);
    kbox(-76, 35, 0.85);
    if (l > 1) shells(58, 40, l > 2 ? 5 : 3);
    if (l > 2) kbox(-54, 41, 0.7, '#8a6a3a');
    L('M-64 27q8 -8 14 -2', 4, OUT);
    L('M-64 27q8 -8 14 -2', 2, C.ye);
  };
  TT.gun = (l, a, k, t, hot) => {
    cyl(l > 2 ? 24 : 18, l > 2 ? 9 : 7, 4, 10, C.dk);
    const g = G();
    g.translate(0, -18);
    g.scale(1.2, 1.2);
    const c = pc(l > 3 ? '#5b7280' : l > 2 ? '#7f9b35' : C.ol),
      len = 44 + l * 5,
      q = -k * 8,
      B = (y, z, r, o) =>
        tub(12 + q, len + q, y, z, r, STEEL, {
          rings: [
            [len - 9 + q, 9, r + 1.8, DARK],
            [22 + q, 5, r + 1.4, c]
          ],
          hole: r * 0.75,
          glow: hot ? '#ff7a2e' : 0,
          ...o
        });
    if (l === 1)
      scene(a, [
        box(-12, 10, -7, 7, -12, 0, DARK, 0, 1),
        box(-4 + q, 16 + q, -5, 5, 0, 9, C.dk, 0, 1),
        B(0, 4, 3.6),
        box(-6, 8, -19, -8, -6, 5, '#6b5230', 0, 1),
        quad(
          [
            [17, -21, -10],
            [17, -5, -10],
            [17, -5, 18],
            [17, -16, 18],
            [17, -21, 8]
          ],
          c
        ),
        quad(
          [
            [17, 21, -10],
            [17, 5, -10],
            [17, 5, 18],
            [17, 16, 18],
            [17, 21, 8]
          ],
          c
        ),
        head(-17, 0, -4, 'gi', 0.6, '#6f8a30'),
        fr(
          2,
          -10,
          4,
          () => {
            for (let i = 0; i < 4; i++) O(RR(-4 + i * 1.5, -4 + i * 2.6, 7, 2.8, 1), C.ye, { w: 1.2, flat: 1 });
          },
          3
        )
      ]);
    else if (l === 2)
      scene(a, [
        box(-20, 12, -12, 12, -13, -3, c, 0, 1),
        box(-14 + q, 15 + q, -11, 11, -3, 8, DARK),
        B(-6.5, 3, 3.8),
        B(6.5, 3, 3.8),
        quad(
          [
            [18, -25, -11],
            [18, 25, -11],
            [18, 25, 8],
            [18, 16, 21],
            [18, -16, 21],
            [18, -25, 8]
          ],
          c,
          {
            deco: v => {
              const p = v(18.5, 0, 13);
              O(E(p[0], p[1], 4.5, 3.5), '#8fdcf4', { w: 1.8, flat: 1 });
            }
          }
        ),
        disc(-3, 21, -6, 8.5, 11, '#8a6a3a', {
          top: (x, y) => {
            O(E(x, y, 3), C.ye, { w: 1.3, flat: 1 });
          }
        }),
        disc(-3, -21, -6, 8.5, 11, '#8a6a3a', { top: (x, y) => O(E(x, y, 3), C.ye, { w: 1.3, flat: 1 }) }),
        head(-19, 0, -3, 'gi_1', 0.6, '#6f8a30')
      ]);
    else if (l === 3)
      scene(a, [
        box(-24, 17, -13, 13, -14, 9, c, pr => {
          const p = pr(-4, 0, 9);
          O(E(p[0], p[1], 9, 5), dk(c, 0.1), { w: 2, x: 1, y: 1.5 });
        }),
        box(-13 + q, 18 + q, -28, -15, -10, 9, lt(c, 0.06)),
        box(-13 + q, 18 + q, 15, 28, -10, 9, lt(c, 0.06)),
        B(-22, 5, 3.4),
        B(-22, -5, 3.4),
        B(22, 5, 3.4),
        B(22, -5, 3.4),
        head(-9, 0, 9, 'gi_1', 0.55, '#5d7426'),
        box(
          3,
          13,
          -5,
          5,
          9,
          17,
          DARK,
          pr => {
            const p = pr(13, 0, 13);
            O(E(p[0], p[1], 3.2), '#8fdcf4', { w: 1.5, flat: 1 });
          },
          1
        ),
        box(-30, -24, -11, 11, -10, 6, '#6b5230', 0, 1),
        fr(-22, -12, 9, () => {
          X('M0 0V-22', 1.7, C.dk, 2.6);
          F(E(0, -23, 2.2), C.red);
        })
      ]);
    else {
      const spin = hot || k > 0.05 ? t * 30 : 0,
        rot = y => {
          const o = [];
          for (let i = 0; i < 3; i++) {
            const w = spin + (i * TAU) / 3;
            o.push(tub(16 + q, len + q, y + Math.cos(w) * 4.6, 2 + Math.sin(w) * 4.6, 2.7, STEEL, { hole: 2, glow: hot ? '#ff7a2e' : 0 }));
          }
          o.push(
            tub(30 + q, 34 + q, y, 2, 7.6, OR, { cap: 'butt', k: 1 }),
            tub(len - 9 + q, len - 5 + q, y, 2, 7.6, DARK, { cap: 'butt', k: 2 })
          );
          return o;
        };
      scene(a, [
        box(-26, 14, -15, 15, -15, 8, c, pr => {
          const p = pr(8, 0, 8),
            m = pr(-20, 0, 8);
          L(`M${pr(9, -13, 8)}L${pr(9, 13, 8)}`, 4, OR);
        }),
        box(-10 + q, 19 + q, -31, -17, -9, 11, '#38474f'),
        box(-10 + q, 19 + q, 17, 31, -9, 11, '#38474f'),
        ...rot(-24),
        ...rot(24),
        dome(-9, 0, 9, 13, C.wh, {
          h: 1.35,
          deco: (x, y, r) => {
            L(`M${x - r + 1} ${y - 3}Q${x} ${y + 5} ${x + r - 1} ${y - 3}`, 3.6, OR);
            F(E(x - 4, y - 12, 3, 4), '#fff', 0.7);
            L(`M${x} ${y - 16}V${y + 3}`, 1.3, '#b9ad94');
          }
        }),
        disc(-15, 24, 10, 6, 5, OR),
        disc(-15, -24, 10, 6, 5, OR),
        box(-34, -26, -12, 12, -11, 5, DARK, 0, 1)
      ]);
    }
  };
  // ------------------------------------------------------------ RAKÉTAVETŐ
  TB.rocket = l => {
    base(l, '#6f8794');
    rockt(62, 41, 0.8);
    if (l > 2) rockt(66, 32, 0.8);
    kbox(-76, 35, 0.8, '#6f8794');
    if (l > 1) sign(-54, 43);
  };
  TT.rocket = (l, a, k, t, o) => {
    cyl(l > 2 ? 24 : 19, l > 2 ? 9 : 7, 2, 12, C.dk);
    const g = G();
    g.translate(0, -28);
    g.scale(1.08, 1.08);
    const c = pc(l > 3 ? '#38474f' : l > 1 ? C.ol : '#8a9a4a'),
      q = 0.3,
      b = -k * 8,
      tips = [],
      pod = (y, z, nY, nZ, col, L0) => {
        const w = nY * 7.2 + 3,
          h = nZ * 7 + 2.5,
          x0 = -L0 + b,
          x1 = 26 + b,
          up = x => z + x * q;
        const P = {
          x: 0,
          y,
          z,
          f: a0 => {
            const cq = Math.cos(Math.atan(q)),
              sq = Math.sin(Math.atan(q)),
              v = V(a0),
              pt = (x, yy, zz) => v(x * cq - zz * sq, y + yy, z + x * sq + zz * cq),
              tip = () => {
                for (let i = 0; i < nY; i++)
                  for (let j = 0; j < nZ; j++) {
                    const yy = (i - (nY - 1) / 2) * 14,
                      zz = (j - (nZ - 1) / 2) * 13.5,
                      p = pt(x1 + 0.5, yy, zz);
                    if (o > 0.15) {
                      O(E(p[0], p[1], 5.2), '#1c1418', { w: 1.5, flat: 1 });
                      F(E(p[0] - 1, p[1] - 1, 2), '#4a3a3a');
                      continue;
                    }
                    const m = pt(x1 + 9, yy, zz),
                      e = pt(x1 + 20, yy, zz);
                    L(`M${p}L${m}`, 15, OUT);
                    L(`M${m}L${e}`, 9.5, OUT);
                    L(`M${p}L${m}`, 9.5, C.red);
                    L(`M${m}L${e}`, 4, '#ff8a66');
                    L(`M${p[0]} ${p[1] - 2.5}L${m[0]} ${m[1] - 2.5}`, 1.8, '#ffb8a0');
                  }
              };
            if (Math.sin(a0) < -0.1) tip();
            const pr0 = box3(
              a0,
              Math.atan(q),
              [x0, x1, -w, w, -h, h].map((n, i) => (i > 1 && i < 4 ? n : n)),
              'transparent',
              2
            );
            void pr0;
            const f4 = (pts, col2, w2) => {
              const d = P2(pts.map(p => pt(...p))),
                g2 = G();
              g2.lineJoin = 'round';
              g2.lineWidth = w2 || 6;
              g2.strokeStyle = OUT;
              g2.stroke(d);
              g2.fillStyle = col2;
              g2.fill(d);
            };
            const S = Math.sin(a0),
              C0 = Math.cos(a0),
              side = C0 > 0 ? w : -w,
              end = S > 0 ? x1 : x0;
            f4(
              [
                [x0, side, -h],
                [x1, side, -h],
                [x1, side, h],
                [x0, side, h]
              ],
              dk(col, 0.16)
            );
            f4(
              [
                [end, -w, -h],
                [end, w, -h],
                [end, w, h],
                [end, -w, h]
              ],
              dk(col, S > 0 ? 0.34 : 0.28)
            );
            f4(
              [
                [x0, -w, h],
                [x1, -w, h],
                [x1, w, h],
                [x0, w, h]
              ],
              lt(col, 0.16)
            );
            for (const x of [x0 + 8, x1 - 9]) {
              L(`M${pt(x, -w, h)}L${pt(x, w, h)}L${pt(x, side, -h)}`, 6.5, OUT);
              L(`M${pt(x, -w, h)}L${pt(x, w, h)}`, 3.3, l > 3 ? OR : C.ye);
              if (C0 > 0) L(`M${pt(x, w, h)}L${pt(x, w, -h)}`, 3.3, l > 3 ? OR : C.ye);
              else L(`M${pt(x, -w, h)}L${pt(x, -w, -h)}`, 3.3, l > 3 ? OR : C.ye);
            }
            for (let i = 1; i < nY; i++)
              L(`M${pt(x0 + 12, -w + (i * 2 * w) / nY, h)}L${pt(x1 - 13, -w + (i * 2 * w) / nY, h)}`, 1.7, dk(col, 0.4));
            const m1 = pt((x0 + x1) / 2, side, 0);
            O(E(m1[0], m1[1], 5, 4), C.wh, { w: 1.7, flat: 1 });
            F(E(m1[0], m1[1], 2.2), C.red);
            for (const x of [x0 + 3, x1 - 3])
              for (const z2 of [-h + 3, h - 3]) {
                const p = pt(x, side, z2);
                bolt(p[0], p[1], 1.2);
              }
            L(`M${pt(x0 + 2, -w + 1.5, h)}L${pt(x1 - 2, -w + 1.5, h)}`, 1.8, lt(col, 0.6));
            if (S < 0)
              for (let i = 0; i < nY; i++)
                for (let j = 0; j < nZ; j++) {
                  const p = pt(x0 - 0.5, (i - (nY - 1) / 2) * 14, (j - (nZ - 1) / 2) * 13.5);
                  O(E(p[0], p[1], 4.5), '#1c1418', { w: 1.4, flat: 1 });
                  F(E(p[0], p[1], 2.2), '#c8502c');
                }
            if (S >= -0.1) tip();
          }
        };
        return P;
      };
    if (l === 1) scene(a, [box(-12, 12, -9, 9, -14, -4, DARK, 0, 1), pod(0, 6, 1, 1, c, 40), head(-24, 15, -13, 'gi_2', 0.52, '#6f8a30')]);
    else if (l === 2)
      scene(a, [
        box(-12, 12, -13, 13, -15, -2, DARK, 0, 1),
        pod(-13, 6, 1, 1, c, 36),
        pod(13, 6, 1, 1, c, 36),
        box(
          -6,
          8,
          -4,
          4,
          -2,
          18,
          c,
          pr => {
            const p = pr(8, 0, 12);
            O(E(p[0], p[1], 3.5), '#8fdcf4', { w: 1.6, flat: 1 });
          },
          1
        )
      ]);
    else if (l === 3)
      scene(a, [
        box(-16, 14, -9, 9, -16, 8, dk(c, 0.1)),
        pod(-20, 6, 1, 2, c, 36),
        pod(20, 6, 1, 2, c, 36),
        head(-6, 0, 8, 'gi4', 0.52, '#4e6470'),
        box(
          6,
          13,
          -5,
          5,
          8,
          15,
          DARK,
          pr => {
            const p = pr(13, 0, 11.5);
            O(E(p[0], p[1], 3), OR, { w: 1.4, flat: 1 });
          },
          1
        )
      ]);
    else
      scene(a, [
        box(-18, 14, -10, 10, -17, 10, '#5b7280'),
        pod(-24, 8, 2, 2, c, 40),
        pod(24, 8, 2, 2, c, 40),
        disc(-6, 0, 10, 8, 5, OR),
        fr(
          -6,
          0,
          16,
          () => {
            O('M-19 -20Q-17 -4 0 -4Q17 -4 19 -20Z', C.wh, { w: 2.6, x: 5, y: 4 });
            O(E(0, -20, 19, 6), '#b9cdd0', { w: 2.2, x: -3, y: -2, h: 0 });
            L('M0 -20V-32', 3.6, OUT);
            L('M0 -20V-32', 1.4, STEEL);
            O(E(0, -33, 3.5), C.red, { w: 1.8, h: 1 });
          },
          20
        )
      ]);
  };
  // ------------------------------------------------------------ RADAR: valódi térbeli tányér, elölről és hátulról is
  TB.radar = l => {
    base(l, '#a59a80', { glow: '#7be04a' });
    reel(-78, 39);
    if (l > 1) gen(72, 42);
    if (l > 2)
      at(-50, -26, () => {
        X('M0 14V-40', 2.6, C.std, 4);
        L('M-12 -38H12M-9 -30H9M-6 -22H6', 5, OUT);
        L('M-12 -38H12M-9 -30H9M-6 -22H6', 2.2, OR);
      });
    if (l > 3) {
      X('M54 -14V-62', 2.6, C.std, 4);
      O(E(54, -64, 5), C.red, { w: 2.4, h: 1.5 });
    }
  };
  TT.radar = (l, a, k, t) => {
    const R = [0, 31, 36, 41, 47][l],
      H = [0, 30, 36, 40, 45][l],
      c = pc(C.wh),
      el = 0.5,
      ca = Math.cos(a),
      sa = Math.sin(a),
      ce = Math.cos(el),
      se = Math.sin(el),
      S = (x, y, z) => [x, y * 0.6 - z * 0.8];
    O(`M-13 4L-6 ${-H * 0.8}H6L13 4Q0 10 -13 4Z`, C.std, { w: 3, x: 5, y: 2 });
    L(`M-9 -4L6 ${-H * 0.5}M9 -4L-6 ${-H * 0.5}`, 2, OUT);
    O(RR(-9, -H * 0.8 - 7, 18, 12, 3), C.dk, { w: 2.8, x: 3, y: 3 });
    const o = [0, -H * 0.8 - 12],
      pt = (r, th, d) => {
        const cu = Math.cos(th) * r,
          sv = Math.sin(th) * r,
          x = -sa * cu - se * ca * sv + ca * ce * d,
          y = ca * cu - se * sa * sv + sa * ce * d,
          z = ce * sv + se * d,
          q = S(x, y, z);
        return [r1(q[0] + o[0]), r1(q[1] + o[1])];
      },
      ring = (r, d) => {
        const p = new Path2D();
        for (let i = 0; i <= 40; i++) p.lineTo(...pt(r, (i / 40) * TAU, d));
        p.closePath();
        return p;
      },
      front = sa * ce * 0.6 + se * 0.8 > 0.12,
      g = G(),
      rim = ring(R, 0),
      back = ring(R * 0.42, -R * 0.4);
    const hull = () => {
      g.lineJoin = 'round';
      for (const [w, col] of [
        [7, OUT],
        [0, dk(c, 0.16)]
      ])
        for (let i = 0; i < 12; i++) {
          const r = R * (0.42 + 0.58 * Math.sin(((i / 11) * Math.PI) / 2)),
            d = -R * 0.4 * (1 - i / 11) ** 1.7,
            p = ring(r, d);
          if (w) {
            g.lineWidth = w;
            g.strokeStyle = col;
            g.stroke(p);
          } else {
            g.fillStyle = i > 7 ? c : mix(dk(c, 0.3), c, i / 9);
            g.fill(p);
          }
        }
    };
    hull();
    if (front) {
      g.lineWidth = 6.4;
      g.strokeStyle = OUT;
      g.stroke(rim);
      g.fillStyle = lt(c, 0.2);
      g.fill(rim);
      const inn = ring(R * 0.88, -R * 0.08);
      g.fillStyle = '#b9cdd0';
      g.fill(inn);
      g.fillStyle = '#9fb8bc';
      g.fill(ring(R * 0.55, -R * 0.22));
      g.lineWidth = 1.3;
      g.strokeStyle = '#7f9aa0';
      for (let i = 0; i < 6; i++) {
        const p = pt(R * 0.86, (i * Math.PI) / 6, -R * 0.08),
          q = pt(R * 0.86, (i * Math.PI) / 6 + Math.PI, -R * 0.08),
          m = pt(0, 0, -R * 0.32);
        g.beginPath();
        g.moveTo(...p);
        g.quadraticCurveTo(...m, ...q);
        g.stroke();
      }
      g.stroke(ring(R * 0.55, -R * 0.22));
      g.lineWidth = 3;
      g.strokeStyle = l > 2 ? OR : C.red;
      g.stroke(ring(R * 0.96, 0));
    } else {
      g.lineWidth = 2;
      g.strokeStyle = dk(c, 0.35);
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        g.moveTo(...pt(R * 0.42, (i * TAU) / 8, -R * 0.4));
        g.quadraticCurveTo(...pt(R * 0.85, (i * TAU) / 8, -R * 0.3), ...pt(R * 0.98, (i * TAU) / 8, -R * 0.02));
        g.stroke();
      }
      g.stroke(ring(R * 0.72, -R * 0.24));
      g.lineWidth = 5.5;
      g.strokeStyle = OUT;
      g.stroke(back);
      g.fillStyle = C.std;
      g.fill(back);
    }
    const f0 = pt(0, 0, R * 0.82),
      arms = () => {
        for (let i = 0; i < 3; i++) {
          const p = pt(R * 0.8, (i * TAU) / 3 + 0.5, 0);
          L(`M${p}L${f0}`, 6, OUT);
        }
        for (let i = 0; i < 3; i++) {
          const p = pt(R * 0.8, (i * TAU) / 3 + 0.5, 0);
          L(`M${p}L${f0}`, 2.4, STEEL);
        }
        O(E(f0[0], f0[1], 7.5), (t * 1.5) % 1 > 0.5 ? '#ff7a5a' : C.red, { w: 2.8, h: 2 });
        F(E(f0[0] - 2, f0[1] - 2.5, 2), '#fff', 0.7);
      };
    if (front) arms();
    else {
      const p = pt(0, 0, -R * 0.42);
      O(E(p[0], p[1], 5), l > 2 ? OR : C.ye, { w: 2, h: 1 });
    }
  };
  // ------------------------------------------------------------ DRÓNDOKK
  TT.dock = () => {};
  TOP.dock = l => -36 - l * 5;
  TB.dock = l => {
    base(l, C.old);
    const y = -24 - l * 5,
      R = 44 + l * 2.5;
    if (l > 2) {
      for (const x of [-40, 0, 40]) {
        O(RR(x - 15, -24 - Math.abs(x) * 0.1, 30, 18, 3), '#2b2126', { w: 2.6, flat: 1 });
        F(E(x, -10 - Math.abs(x) * 0.1, 12, 3), '#ffb85a', 0.35);
        O(RR(x - 16, -27 - Math.abs(x) * 0.1, 32, 5, 1), STEEL, { w: 2, x: 2, y: 2 });
        at(x, -10 - Math.abs(x) * 0.1, () => DR.UNIT.ally({ t: 0.3 }), 0, 0.36);
      }
      cyl(R, R * 0.34, y + 13, 12, l > 3 ? '#5b7280' : C.ol, { h: 2.5 });
      seams(R, R * 0.34, y + 13, 12, 9, l > 3 ? '#5b7280' : C.ol);
    } else {
      cyl(R, R * 0.34, -14, 8 + l * 5 - 2, C.ol, { h: 2.5 });
      seams(R, R * 0.34, -14, 6 + l * 5, 8, C.ol);
    }
    O(E(0, y + 1, R - 2, R * 0.33), C.dk, { x: -3, y: -3, h: 0 });
    L(E(0, y + 1, R - 9, R * 0.33 - 4), 2.4, C.ye);
    L(E(0, y + 1, R - 22, R * 0.33 - 9), 1.5, '#8d98a3');
    L(`M-9 ${y - 5}L-11 ${y + 7}M9 ${y - 5}L11 ${y + 7}M-10 ${y + 1}H10`, 4.6, C.wh);
    for (let i = 0; i < 8; i++) {
      const q = (i * TAU) / 8 + 0.39,
        x = Math.cos(q) * (R - 5),
        z = y + 1 + Math.sin(q) * (R * 0.33 - 2);
      F(E(x, z, 3.2, 2), OUT);
      F(E(x, z, 2, 1.2), i % 2 ? '#7be04a' : OR);
    }
    for (const x of l > 1 ? [-R + 2, R - 2] : [-R + 4]) {
      X(`M${x} ${y + 12}V${y - 18}`, 4.4, C.std);
      O(E(x, y - 21, 5), OR, { w: 2.6, h: 1.5 });
    }
    can(-80, 39, C.red);
    if (l > 1) can(-66, 43, C.red, 0.85);
    if (l > 1)
      at(62, 8, () => {
        O(RR(-17, -44, 34, 48, 3), '#8aa040', { w: 2.8, x: 6, y: 4 });
        L('M-15 -14H15M-15 -5H15', 1.6, dk('#8aa040', 0.4));
        O(RR(-13, -40, 26, 16, 2), '#8fdcf4', { w: 2.2, flat: 1 });
        G().save();
        G().beginPath();
        G().rect(-12, -39, 24, 14);
        G().clip();
        at(-1, -23, () => {
          G().scale(0.42, 0.42);
          G().drawImage(headSpr('gi4'), -46, -69, 100, 100);
        });
        G().restore();
        F('M-11 -39h8l-5 9h-3Z', '#fff', 0.55);
        O('M-22 -43L-15 -52H16L22 -43Z', '#5d7426', { w: 2.6, x: 4, y: 3 });
        if (l > 2) {
          X('M4 -52V-78', 2.4, C.std, 3.4);
          O('M4 -78L30 -74L28 -65L4 -67Z', OR, { w: 2.2, x: 2, y: 2 });
          L('M12 -76.500v9M21 -75v8', 2.4, C.wh);
        }
      });
    if (l > 3)
      at(-60, 6, () => {
        X('M0 4V-46', 3.4, C.std, 4.4);
        at(
          0,
          -50,
          () => {
            O('M-15 -10Q-13 6 0 6Q13 6 15 -10Z', C.wh, { w: 2.6, x: 4, y: 3 });
            O(E(0, -10, 15, 5), '#b9cdd0', { w: 2, x: -2, y: -1, h: 0 });
            L('M0 -10V-20', 3.4, OUT);
            O(E(0, -21, 3.4), C.red, { w: 1.7, h: 1 });
          },
          -0.3
        );
      });
  };
  // ------------------------------------------------------------ LÁNGSZÓRÓ: a felső fokozatok sárkányfejűek
  TB.flame = l => {
    base(l, '#a8502c', { glow: '#ffb02e' });
    can(-80, 39, C.red);
    if (l > 1) can(-66, 44, '#e0862a', 0.9);
    at(76, 39, () => {
      O(RR(-11, -20, 22, 21, 3), '#a8302a', { w: 2.6, x: 4, y: 3 });
      L('M-8 -17L8 -2M8 -17L-8 -2', 1.8, dk('#a8302a', 0.5));
      O(RR(3, -25, 7, 6, 1), C.dk, { w: 1.8, flat: 1 });
    });
    if (l > 3) F('M-58 -28q4 -14 9 0q6 -18 11 0q4 -11 9 1ZM30 -27q4 -11 9 0q5 -18 11 0q4 -13 9 0Z', '#ff9a2e');
  };
  const tank2 = (x, y, z, h, c) => ({
    x,
    y,
    z: z + h / 2,
    f: a => {
      const p = V(a)(x, y, z),
        q = -h * 0.8;
      O(
        `M${r1(p[0] - 8)} ${r1(p[1] + q)}V${r1(p[1])}Q${r1(p[0])} ${r1(p[1] + 7)} ${r1(p[0] + 8)} ${r1(p[1])}V${r1(p[1] + q)}Q${r1(p[0])} ${r1(p[1] + q - 13)} ${r1(p[0] - 8)} ${r1(p[1] + q)}Z`,
        c,
        { w: 2.8, x: 5, y: 1, h: 2 }
      );
      L(`M${p[0] - 7.5} ${p[1] - 4}Q${p[0]} ${p[1] + 1} ${p[0] + 7.5} ${p[1] - 4}`, 2.6, C.ye);
      L(`M${p[0] - 7.5} ${p[1] + q + 3}Q${p[0]} ${p[1] + q + 8} ${p[0] + 7.5} ${p[1] + q + 3}`, 1.6, dk(c, 0.45));
      O(RR(p[0] - 3.5, p[1] + q - 13, 7, 6, 1.5), C.std, { w: 1.9, x: 1, y: 1, h: 0.8 });
      O(E(p[0], p[1] - h * 0.4, 4, 4.5), '#fff3d8', { w: 1.4, flat: 1 });
      F(`M${p[0]} ${p[1] - h * 0.4 - 3}q3 3 0 6q-3 -3 0 -6Z`, C.red);
    }
  });
  TT.flame = (l, a, k, t, on) => {
    cyl(l > 2 ? 24 : 18, l > 2 ? 9 : 7, 4, 10, C.dk);
    const g = G();
    g.translate(0, -18);
    g.scale(1.15, 1.15);
    const len = 34 + l * 4,
      c = pc(l > 3 ? '#8f2230' : '#c8502c'),
      hose = fr(
        -6,
        9,
        2,
        () => {
          L('M-12 -4Q-4 10 12 2', 6, OUT);
          L('M-12 -4Q-4 10 12 2', 3, '#39404b');
        },
        4
      );
    if (l < 3)
      scene(a, [
        box(-10, 13, -10, 10, -13, 4, l > 1 ? c : DARK, 0, l < 2),
        ...(l > 1 ? [tank2(-22, -10, -13, 24, C.red), tank2(-22, 10, -13, 24, C.red)] : [tank2(-20, -9, -13, 24, C.red)]),
        hose,
        tub(8, len, 0, 0, 5, STEEL, {
          rings: [
            [len - 11, 10, 8, l > 1 ? OR : '#a86f36'],
            [14, 5, 6.5, DARK]
          ],
          hole: 4.5
        }),
        l > 1 &&
          quad(
            [
              [15, -23, -12],
              [15, 23, -12],
              [15, 23, 6],
              [15, 14, 18],
              [15, -14, 18],
              [15, -23, 6]
            ],
            c
          ),
        head(-14, l > 1 ? 0 : 9, l > 1 ? 2 : -12, 'bomber', 0.54, '#a8302a')
      ]);
    else {
      const w = l > 3 ? 17 : 14;
      scene(a, [
        box(-20, 10, -w, w, -14, 8, c, pr => {
          L(`M${pr(4, -w + 2, 8)}L${pr(4, w - 2, 8)}`, 4, C.ye);
        }),
        tank2(-25, -11, -13, 30, C.red),
        tank2(-25, 11, -13, 30, C.red),
        l > 3 && tank2(-30, 0, -13, 34, OR),
        hose,
        fr(
          17,
          0,
          2,
          a0 => {
            // sárkányfej
            const S = Math.sin(a0),
              C0 = Math.cos(a0),
              fl = C0 < 0 ? -1 : 1,
              sx = Math.max(0.52, Math.abs(C0));
            g.scale(fl * sx * (l > 3 ? 1.2 : 1.05), l > 3 ? 1.2 : 1.05);
            g.rotate(S * 0.35 * 1);
            const gr = l > 3 ? '#a02a34' : '#5f8a3a';
            for (let i = 0; i < 4; i++) O(`M${-20 + i * 7} ${-13 - i * 1.5}l-3 -9l9 5Z`, OR, { w: 2.2, x: 1, y: 1, h: 1 });
            if (l > 3) {
              O('M-6 -17Q-14 -34 -30 -36Q-20 -26 -15 -13Z', '#fff3d8', { w: 2.6, x: 3, y: 3 });
              L('M-13 -22l5 -3M-18 -28l4 -4', 1.6, '#b8a888');
            }
            O('M-22 -12Q-12 -20 4 -19Q14 -20 26 -13Q35 -11 35 -3L30 0L8 1Q-6 14 -22 10Z', gr, { w: 3.2, x: 4, y: 6, h: 2 });
            O('M-14 8Q0 14 10 9L30 10Q33 14 28 17L6 19Q-10 18 -14 8Z', dk(gr, 0.12), { w: 3, x: 3, y: 3 });
            F('M8 1L30 0V10L10 9Z', '#4a1418');
            for (let i = 0; i < 4; i++) {
              F(`M${11 + i * 5.5} .5l2.600 5l2.600 -5.300Z`, '#fff3d8');
              F(`M${12 + i * 5} 10l2.300 -4.500l2.300 4.500Z`, '#fff3d8');
            }
            O(E(6, -10, 5.5, 4.5), C.ye, { w: 2, flat: 1 });
            L('M7 -13v6', 2.4, OUT);
            L('M-2 -16L13 -13', 3, OUT);
            F(E(30, -8, 1.9, 1.4), OUT);
            for (const [x, y] of [
              [-14, -5],
              [-8, -9],
              [-10, 1],
              [-17, 3],
              [-3, -3]
            ])
              L(`M${x} ${y}q3 3 6 0`, 1.6, dk(gr, 0.4));
          },
          14
        )
      ]);
    }
  };
  TX.flame = (l, a, k, t, on) => {
    const len = (34 + l * 4) * 1.15,
      x = Math.cos(a) * len,
      y = Math.sin(a) * len * 0.6 - (l > 2 ? 15 : 19);
    if (l > 2 && !on) return;
    if (on) {
      F(E(x, y, 6 + Math.sin(t * 40) * 1.5), '#ffb02e');
      F(E(x, y, 3), '#fff6c0');
    } else {
      F(E(x, y - 2, 3 + Math.sin(t * 20) * 0.7), '#4fb8f0');
      F(E(x, y - 2, 1.3), '#e8f8ff');
    }
  };
  // ------------------------------------------------------------ FAGYÁGYÚ
  const ice = (x, y, h, w) => {
    O(
      `M${x - w} ${y}L${x - w * 0.6} ${y - h * 0.7}L${x} ${y - h}L${x + w * 0.7} ${y - h * 0.6}L${x + w} ${y}Q${x} ${y + 4} ${x - w} ${y}Z`,
      '#c8f0fc',
      { w: 2.4, x: w * 0.5, y: 2, h: 1.5 }
    );
    L(`M${x} ${y - h + 2}L${x - w * 0.1} ${y - 2}`, 1.4, '#8fd0e8');
  };
  TB.cryo = l => {
    base(l, '#7fb0c8');
    for (const [x, y, h, w] of [
      [-62, 8, 22, 6],
      [-52, 12, 14, 5],
      [58, 10, 20, 6],
      [67, 6, 12, 4],
      [-70, -4, 18, 5],
      [72, -4, 24, 6],
      [-36, 18, 11, 4],
      [40, 18, 13, 4]
    ].slice(0, l * 2))
      ice(x, y, h + l * 3, w);
    F(E(0, 28, 46, 5), '#e8fbff', 0.6);
    can(-82, 40, '#5fb4dc');
    if (l > 1) can(-68, 44, '#dff4fa', 0.9);
    if (l > 2) can(80, 40, '#5fb4dc');
    F('M-90 38q14 -5 30 6q-14 6 -30 -6ZM62 40q14 -6 28 1q-12 6 -28 -1Z', '#e8fbff', 0.8);
  };
  TT.cryo = (l, a, k, t) => {
    cyl(l > 2 ? 24 : 18, l > 2 ? 9 : 7, 4, 10, C.dk);
    const g = G();
    g.translate(0, -18);
    g.scale(1.15, 1.15);
    const len = 40 + l * 4,
      q = -k * 6,
      c = pc(l > 3 ? '#3f6a9a' : '#6fa8c8'),
      rg = [];
    for (let i = 0; i < 2 + l; i++) rg.push([16 + (i * (len - 24)) / (2 + l) + q, 2.6, 7.5 + (l > 2 ? 1.5 : 0), i % 2 ? '#5fc4e8' : STEEL]);
    const barrel = tub(8 + q, len + q, 0, 2, 6, '#dff4fa', { rings: [...rg, [len - 9 + q, 8, 10, '#8fdcf4']], hole: 6, glow: '#5fd8ff' }),
      tankD = (x, y, z, r, h) =>
        dome(x, y, z, r, '#bff0fa', {
          h,
          deco: (X0, Y0, r2, h2) => {
            const cy = Y0 - h2 * 0.6;
            L(`M${X0 - 6} ${cy + 3}l12 -7M${X0 + 6} ${cy + 3}l-12 -7M${X0} ${cy + 6}v-13`, 2, '#fff');
            L(`M${X0 - r2 + 0.5} ${Y0 - 3}Q${X0} ${Y0 + 4} ${X0 + r2 - 0.5} ${Y0 - 3}`, 3, C.std);
            F(E(X0 - r2 * 0.4, Y0 - h2 * 0.8, 2.5, 5), '#fff', 0.8);
          }
        });
    if (l === 1)
      scene(a, [box(-15, 11, -11, 11, -13, 5, c, 0, 1), barrel, tankD(-6, 0, 5, 10, 1.5), head(-22, 0, -13, 'szikra', 0.5, '#e08a2a')]);
    else if (l === 2)
      scene(a, [
        box(-18, 13, -14, 14, -13, 7, c),
        barrel,
        tankD(-8, -8, 7, 8, 1.7),
        tankD(-8, 8, 7, 8, 1.7),
        box(
          5,
          12,
          -4,
          4,
          7,
          13,
          DARK,
          pr => {
            const p = pr(12, 0, 10);
            O(E(p[0], p[1], 2.6), '#5fe06a', { w: 1.3, flat: 1 });
          },
          1
        )
      ]);
    else if (l === 3)
      scene(a, [
        box(-20, 14, -15, 15, -14, 8, c),
        barrel,
        tankD(-10, 0, 8, 12, 1.7),
        fr(4, -15, 6, () => ice(0, 3, 20, 5), 6),
        fr(4, 15, 6, () => ice(0, 3, 20, 5), 6),
        fr(-18, -13, 8, () => ice(0, 2, 24, 5), 2),
        fr(-18, 13, 8, () => ice(0, 2, 24, 5), 2)
      ]);
    else
      scene(a, [
        box(-22, 14, -17, 17, -15, 9, c, pr => L(`M${pr(9, -15, 9)}L${pr(9, 15, 9)}`, 4, OR)),
        barrel,
        fr(
          24,
          0,
          2,
          a0 => {
            const w = 6 + Math.abs(Math.sin(a0)) * 13,
              h = 19;
            L(E(0, 0, w, h), 10, OUT);
            L(E(0, 0, w, h), 5.5, '#8fdcf4');
            L(E(0, 0, w, h), 1.8, '#fff');
            for (let i = 0; i < 4; i++) {
              const u = (i * TAU) / 4 + 0.78;
              O(E(Math.cos(u) * w, Math.sin(u) * h, 3.5), OR, { w: 1.8, h: 1 });
            }
          },
          3
        ),
        tankD(-9, -9, 9, 9, 1.9),
        tankD(-9, 9, 9, 9, 1.9),
        fr(-21, 0, 9, () => ice(0, 2, 28, 6), 2)
      ]);
  };
  TX.cryo = (l, a, k, t) => {
    const g = G();
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.5 + i / 3) % 1;
      g.save();
      g.globalAlpha = (1 - q) * 0.5;
      F(E(Math.sin(i * 2 + t) * 18, -24 + q * 24, 6 + q * 8), '#e8fbff');
      g.restore();
    }
  };
  // ------------------------------------------------------------ TESLA
  TB.tesla = l => {
    base(l, '#7a6a88', { glow: '#ffe25a' });
    reel(-80, 39);
    at(76, 40, () => {
      O(RR(-15, -18, 30, 19, 3), '#39404b', { w: 2.6, x: 4, y: 3 });
      O(RR(-10, -23, 6, 6, 1), C.red, { w: 1.6, flat: 1 });
      O(RR(4, -23, 6, 6, 1), C.bl, { w: 1.6, flat: 1 });
      F('M1 -15l-5 8h4l-2 6l7 -9h-4l2 -5Z', C.ye);
    });
    L('M66 18Q58 12 50 0', 4, OUT);
    L('M66 18Q58 12 50 0', 1.8, C.red);
    if (l > 1) sign(-56, 42);
  };
  TT.tesla = (l, a, k, t) => {
    const h = 44 + l * 10,
      R0 = 15 + l * 2.5,
      y = -h - R0 * 0.7;
    cyl(24, 9, 4, 9, '#4a4058');
    for (const s of [-1, 1]) {
      const x = s * (l > 2 ? 36 : 28);
      O(RR(x - 8, -24, 16, 26, 3), '#4a4058', { w: 2.6, x: 4, y: 3 });
      F(`M${x + 1} -21l-5 9h4l-2 8l7 -11h-4l2 -6Z`, C.ye);
      L(`M${x - s * 8} -14Q${s * 14} -20 ${s * 9} -10`, 4.4, OUT);
      L(`M${x - s * 8} -14Q${s * 14} -20 ${s * 9} -10`, 2, C.red);
    }
    O(`M-14 3L-9 ${-h}H9L14 3Q0 9 -14 3Z`, pc('#6a5a78'), { x: 6, y: 2 });
    const n = 5 + l * 2,
      iso = f => {
        const w = 23 - f * 8,
          yy = -4 - f * (h - 6);
        O(E(0, yy, w, w * 0.36), '#dfe8ec', { w: 2.6, x: 5, y: 2, h: 1.5 });
      };
    iso(0.02);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1),
        yy = -7 - f * (h - 14),
        w = 20 - f * 7;
      O(E(0, yy, w, w * 0.34), i % 2 ? '#e8a05a' : '#c8783a', { w: 2.4, x: 4, y: 2, h: 1.3 });
      L(`M${-w * 0.6} ${yy - w * 0.08}Q0 ${yy + w * 0.12} ${w * 0.4} ${yy}`, 1.3, '#ffd8a0');
    }
    iso(0.98);
    if (l === 1) {
      O(E(0, y, R0), '#b9c8d8', { x: 6, y: 6, h: 3 });
      L(`M${-R0 + 1} ${y}Q0 ${y + 7} ${R0 - 1} ${y}`, 1.8, '#7f92a8');
    } else if (l === 2) {
      O(E(0, y + 6, R0 * 1.5, R0 * 0.62), '#a9b8c8', { x: 7, y: 5, h: 3 });
      O(E(0, y + 3, R0 * 0.85, R0 * 0.3), '#7f92a8', { w: 2, x: -3, y: -2, h: 0 });
      O(E(0, y - 4, R0 * 0.6), '#d0dcea', { x: 4, y: 4, h: 2 });
    } else if (l === 3) {
      for (const [dx, dy] of [
        [-30, 16],
        [30, 16],
        [0, -4]
      ]) {
        X(`M0 ${-h + 4}Q${dx * 0.3} ${y + dy + 14} ${dx} ${y + dy}`, 5, STEEL, 5.5);
        O(E(dx, y + dy, dx ? 9.5 : 14), dx ? '#8fdcf4' : '#d0dcea', { x: 4, y: 4, h: 2 });
        F(E(dx - 3, y + dy - 4, 3, 2), '#fff', 0.8);
      }
    } else {
      O(E(0, y - 2, R0 + 5), '#3a2a6a', { x: 6, y: 6, h: 3, w: 3.6 });
      F(E(0, y - 2, R0 + 1), '#6a4ac8', 0.6);
      F(E(0, y - 2, R0 * 0.5), '#c8a8ff', 0.8);
      F(E(0, y - 2, R0 * 0.25), '#fff');
      for (let i = 0; i < 4; i++) {
        const q = (i * TAU) / 8;
        L(E(0, y - 2, (R0 + 5) * Math.abs(Math.cos(q)) + 0.1, R0 + 5), 1.9, OR);
      }
      O(E(0, y + R0 + 3, 14, 5), OR, { w: 2.4, x: 3, y: 1, h: 1.3 });
      O(RR(-5, y - R0 - 15, 10, 9, 2), OR, { w: 2.4, x: 2, y: 2, h: 1 });
    }
    if (l !== 3) F(E(-R0 * 0.35, y - R0 * 0.4, R0 * 0.28, R0 * 0.2), '#fff', 0.85);
    if (l > 1)
      for (const s of [-1, 1]) {
        const x = s * (l > 2 ? 36 : 28);
        X(`M${x} -24V${-h * 0.55}`, 4, C.std, 5);
        for (let i = 0; i < 2; i++) O(E(x, -30 - i * 7, 7, 2.8), '#dfe8ec', { w: 1.7, x: 1, y: 1, h: 0.8 });
        O(E(x, -h * 0.55 - 6, 7), '#8fdcf4', { w: 2.6, x: 2, y: 2 });
      }
  };
  TX.tesla = (l, a, k, t) => {
    const g = G(),
      h = 44 + l * 10,
      R0 = 15 + l * 2.5,
      y = -h - R0 * 0.7,
      z = Math.floor(t * 14),
      J = (x0, y0, x1, y1, q) => {
        let d = `M${x0} ${y0}`;
        for (let i = 1; i < 5; i++) {
          const f = i / 5;
          d += `L${r1(x0 + (x1 - x0) * f + Math.sin(z * 7 + i * 5 + q) * 7)} ${r1(y0 + (y1 - y0) * f + Math.cos(z * 5 + i * 3 + q) * 7)}`;
        }
        return d + `L${x1} ${y1}`;
      };
    if (k > 0 || z % 5 < 2) {
      const s = z % 2 ? 1 : -1,
        d = J(s * R0 * 0.7, y, s * (R0 + 22), y - 14 + (z % 3) * 12, 1);
      L(d, 6, '#2a4a8a');
      L(d, 2.6, '#dff6ff');
    }
    if (l > 1 && z % 4 === 1) {
      const s = z % 8 > 4 ? 1 : -1,
        d = J(s * (l > 2 ? 36 : 28), -h * 0.55 - 6, s * R0, y + 6, 3);
      L(d, 4.5, '#2a4a8a');
      L(d, 1.9, '#dff6ff');
    }
    if (k > 0.2) {
      g.save();
      g.globalAlpha = k * 0.5;
      F(E(0, y, R0 * 2), '#8fdcff');
      g.restore();
    }
  };
  // ------------------------------------------------------------ SÍNÁGYÚ
  TB.rail = l => {
    base(l, '#5a7a6a', { glow: l > 3 ? OR : C.cy });
    for (const [x, y] of [
      [-80, 40],
      [78, 40]
    ].slice(0, l > 1 ? 2 : 1))
      at(x, y, () => {
        O('M-10 -26V-2Q0 4 10 -2V-26Q0 -32 -10 -26Z', C.std, { w: 2.6, x: 5, y: 0 });
        O('M-6 -22V-6Q0 -3 6 -6V-22Q0 -25 -6 -22Z', l > 3 ? OR : C.cy, { w: 1.8, x: 2, y: 0, h: 1.2 });
      });
    L('M-70 26Q-60 14 -48 6', 5, OUT);
    L('M-70 26Q-60 14 -48 6', 2.2, l > 3 ? OR : C.cy);
  };
  TT.rail = (l, a, k, t) => {
    cyl(l > 2 ? 26 : 21, l > 2 ? 10 : 8, 4, 10, C.dk);
    const g = G();
    g.translate(0, -20);
    g.scale(1.12, 1.12);
    const len = 66 + l * 6,
      kk = -k * 12,
      gl = l > 3 ? '#ff9a3a' : '#5adcff',
      c = pc(l > 3 ? '#39404b' : '#5a7a6a'),
      rail = y => tub(8 + kk, len + kk, y, 0, 3.8, STEEL, { cap: 'butt', k: Math.abs(y) < 9 ? 0 : 0 }),
      coil = x => ({
        x: x + kk,
        y: 0,
        z: 0,
        k: 1,
        f: a0 => {
          const v = V(a0),
            p = v(x + kk, -13, -6),
            q = v(x + kk, 13, -6),
            p2 = v(x + kk, -13, 7),
            q2 = v(x + kk, 13, 7),
            d = P2([p, q, q2, p2]);
          g.lineJoin = 'round';
          L(d, 10.5, OUT);
          L(d, 5, DARK);
          const m = v(x + kk, 0, 7);
          O(E(m[0], m[1], 3.2, 2.5), gl, { w: 1.4, flat: 1 });
        }
      }),
      n = 2 + Math.ceil(l * 0.8),
      P = [rail(-8), rail(8)];
    for (let i = 0; i < n; i++) P.push(coil(22 + (i * (len - 32)) / (n - 1)));
    P.push(tub(10 + kk, len - 3 + kk, 0, -1, 1.5, gl, { cap: 'butt', k: -1 }));
    P.push(
      box(-30, 12, -16, 16, -13, 11, c, pr => {
        const p = pr(-8, 0, 11);
        O(E(p[0], p[1], 12, 7), DARK, { w: 2.2, x: 2, y: 2 });
        O(E(p[0], p[1] - 0.5, 7.5, 4.3), gl, { w: 1.6, flat: 1 });
        F(E(p[0] - 2, p[1] - 1.5, 2.5, 1.3), '#fff');
      })
    );
    for (const y of l > 1 ? [-22, 22] : [22])
      P.push(
        box(
          -26,
          2,
          y - 5,
          y + 5,
          -9,
          6,
          DARK,
          pr => {
            for (let i = 0; i < 4; i++) L(`M${pr(-22 + i * 6, y - 4, 6)}L${pr(-22 + i * 6, y + 4, 6)}`, 2.2, gl);
          },
          1
        )
      );
    if (l > 1)
      for (let i = 0; i < 4; i++)
        P.push(
          quad(
            [
              [-32 - i * 4, -13, -8],
              [-32 - i * 4, 13, -8],
              [-32 - i * 4, 13, 8 + (l > 2 ? 5 : 0)],
              [-32 - i * 4, -13, 8 + (l > 2 ? 5 : 0)]
            ],
            i % 2 ? STEEL : DARK,
            { n: -1 }
          )
        );
    if (l < 3) P.push(head(-22, -13, 8, 'gi4_1', 0.5, '#4e6470'));
    else
      P.push(
        box(
          -2,
          9,
          -6,
          6,
          11,
          20,
          DARK,
          pr => {
            const p = pr(9, 0, 15.5);
            O(E(p[0], p[1], 3.6), gl, { w: 1.5, flat: 1 });
          },
          1
        ),
        fr(-24, 12, 11, () => {
          X('M0 0V-24', 1.8, C.dk, 2.8);
          F(E(0, -25, 2.4), gl);
        })
      );
    scene(a, P);
  };
  TX.rail = (l, a, k, t) => {
    const len = (66 + l * 6) * 1.12,
      ch = Math.max(0, 1 - k * 1.3),
      x = Math.cos(a) * len,
      y = Math.sin(a) * len * 0.6 - 20,
      g = G();
    if (ch < 0.05) return;
    g.save();
    g.globalAlpha = ch * (0.55 + 0.3 * Math.sin(t * 9));
    F(E(x, y, 6 + ch * 3), l > 3 ? '#ff9a3a' : '#5adcff');
    F(E(x, y, 3), '#fff');
    g.restore();
  };
  // ------------------------------------------------------------ MŰHOLDLÉZER
  TB.sat = l => {
    base(l, '#8a8f9a', { glow: l > 3 ? '#ffd95a' : C.cy });
    at(-78, 41, () => {
      X('M-10 0V-10M12 0V-10', 3, C.wood, 3);
      O(RR(-15, -14, 32, 6, 1.5), C.wood, { w: 2.2, x: 2, y: 2 });
      O('M-7 -14L-10 -28H8L10 -14Z', C.dk, { w: 2.2, x: 1, y: 1 });
      F('M-5 -16L-7 -26H6L7 -16Z', '#5fe06a');
    });
    if (l > 1) gen(76, 42, '#8a8f9a');
  };
  TT.sat = (l, a, k, t) => {
    const r = 28 + l * 3.5,
      y = -44 - l * 2;
    O(`M-14 4L-7 ${y + 14}H7L14 4Q0 10 -14 4Z`, C.std, { x: 5, y: 2, w: 3 });
    L(`M-9 -4L6 ${y * 0.55}M9 -4L-6 ${y * 0.55}`, 2, OUT);
    O(RR(-10, y + 8, 20, 11, 3), C.dk, { w: 2.8, x: 3, y: 3 });
    const pan = (s, dy, w) => {
      X(`M${s * 12} ${y + 12 + dy}L${s * 34} ${y + 6 + dy}`, 4, STEEL, 4.4);
      O(
        Q([s * 32, y - 8 + dy], [s * (32 + w), y - 2 + dy], [s * (32 + w), y + 24 + dy], [s * 32, y + 18 + dy]),
        l > 3 ? '#4a4a9a' : '#3f6fb8',
        { x: 4, y: 4, w: 3.2, h: 2 }
      );
      for (let i = 1; i < 4; i++) {
        const x = s * (32 + (w * i) / 4);
        L(`M${x} ${y - 7 + (6 * i) / 4 + dy}V${y + 17 + (6 * i) / 4 + dy}`, 1.5, '#9fc8f0');
      }
      L(`M${s * 32} ${y + 5 + dy}L${s * (32 + w)} ${y + 11 + dy}`, 1.5, '#9fc8f0');
      L(`M${s * 35} ${y - 4 + dy}l${s * 8} 13`, 2.4, '#ffffff66');
    };
    if (l > 2) {
      pan(-1, 25, 26);
      pan(1, 25, 26);
    }
    pan(-1, -3, 32 + l * 2);
    pan(1, -3, 32 + l * 2);
    const c = pc(l > 3 ? '#ffd95a' : C.wh);
    O(`M${-r} ${y - 6}Q${-r * 0.92} ${y + r * 0.74} 0 ${y + r * 0.74}Q${r * 0.92} ${y + r * 0.74} ${r} ${y - 6}Z`, c, {
      x: 10,
      y: 7,
      h: 3
    });
    L(
      `M${-r * 0.6} ${y + 5}Q${-r * 0.5} ${y + r * 0.5} ${-r * 0.15} ${y + r * 0.72}M${r * 0.6} ${y + 5}Q${r * 0.5} ${y + r * 0.5} ${r * 0.15} ${y + r * 0.72}`,
      1.7,
      dk(c, 0.3)
    );
    L(`M${-r * 0.88} ${y + r * 0.22}Q0 ${y + r * 0.72} ${r * 0.88} ${y + r * 0.22}`, 3.2, l > 2 ? OR : C.bl);
    O(E(0, y - 6, r, r * 0.32), '#2a3a5a', { h: 0, x: -4, y: -2, w: 3.2 });
    F(E(0, y - 5, r * 0.72, r * 0.2), '#3f5f8a');
    F(E(0, y - 4, r * 0.38, r * 0.1), l > 3 ? '#ffb85a' : '#6ad0ff');
    for (const s of [-1, 1]) {
      L(`M${s * r * 0.7} ${y - 6}L0 ${y - r * 0.95}`, 6, OUT);
      L(`M${s * r * 0.7} ${y - 6}L0 ${y - r * 0.95}`, 2.4, STEEL);
    }
    O(E(0, y - r, 7.5), l > 3 ? OR : '#ff5a3a', { w: 2.8, h: 2 });
    F(E(-2.5, y - r - 2.5, 2), '#fff', 0.8);
  };
  TX.sat = (l, a, k, t) => {
    if (k <= 0.1) return;
    const g = G(),
      r = 28 + l * 3.5,
      y = -44 - l * 2 - r;
    g.save();
    g.globalAlpha = Math.min(1, k);
    L(`M0 ${y}V-430`, 16 * Math.min(1, k), '#ffb05a');
    L(`M0 ${y}V-430`, 7 * Math.min(1, k), '#fff6d0');
    F(E(0, y, 10), '#fff6c0');
    g.restore();
  };
  // ------------------------------------------------------------ LAKTANYA: őrposzt → barakk → erőd → kommandós bázis
  TB.bar = (l, p) => {
    const t = (p && p.t) || 0,
      op = p && p.open ? 1 : 0;
    ground();
    F(E(8, 10, 90, 30), OUT, 0.28);
    tuft(-94, 20, 1);
    tuft(95, 16, 0.9);
    peb(-86, 33, 0.9);
    peb(80, 36, 0.8);
    const door = (w, h, c, arch) => {
      O(
        arch
          ? `M${-w - 6} 21V${-h}Q${-w - 6} ${-h - 15} 0 ${-h - 15}Q${w + 6} ${-h - 15} ${w + 6} ${-h}V21Q0 25 ${-w - 6} 21Z`
          : `M${-w - 5} 21V${-h - 5}H${w + 5}V21Q0 25 ${-w - 5} 21Z`,
        STEEL,
        { x: 5, y: 3, w: 3 }
      );
      O(
        arch
          ? `M${-w} 21V${-h + 1}Q${-w} ${-h - 9} 0 ${-h - 9}Q${w} ${-h - 9} ${w} ${-h + 1}V21Q0 24 ${-w} 21Z`
          : `M${-w} 21V${-h}H${w}V21Q0 24 ${-w} 21Z`,
        op ? '#1c1216' : c,
        { w: 2.6, x: 4, y: 3 }
      );
      if (!op) {
        L(`M0 ${-h - 6}V22`, 2.2, OUT);
        L(`M${-w + 2} ${-h * 0.4}H-3M3 ${-h * 0.4}H${w - 2}M${-w + 2} 8H-3M3 8H${w - 2}`, 1.7, dk(c, 0.45));
        F(E(-4, 0, 1.9) + E(4, 0, 1.9), C.ye);
      } else F(`M${-w} 21L${-w * 0.4} -8H${w * 0.4}L${w} 21Z`, '#ffb85a', 0.35);
    };
    const win = (x, y, w, h, lit) => {
      O(RR(x, y, w, h, 2), lit === 0 ? '#5a7f94' : '#ffd97a', { w: 2.2, flat: 1 });
      L(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, 1.5, OUT);
      O(RR(x - 3, y + h - 1, w + 6, 4, 1), '#b7b2a4', { w: 1.7, x: 1, y: 1.5, h: 0.8 });
    };
    const flag = (x, y, h, c) => {
        const f = Math.sin(t * 4) * 4;
        X(`M${x} ${y}V${y - h}`, 3.2, C.wood, 5);
        O(
          `M${x + 2} ${y - h + 2}Q${x + 16} ${y - h - 6 + f} ${x + 36} ${y - h + 4 + f}L${x + 28} ${y - h + 14 + f}L${x + 37} ${y - h + 25 + f}Q${x + 16} ${y - h + 16 + f} ${x + 2} ${y - h + 24}Z`,
          c,
          { w: 2.8, x: 4, y: 4 }
        );
        F(E(x + 15, y - h + 11 + f, 4.5), '#fff3d8');
      },
      rack = (x, y) =>
        at(x, y, () => {
          X('M-11 16V-8M11 16V-8M-13 -4H13', 3, C.wood, 3);
          for (const q of [-6, 1, 8]) {
            L(`M${q - 3} 15L${q + 4} -22`, 4.6, OUT);
            L(`M${q - 3} 15L${q + 0.5} -4`, 2.6, C.wood);
            L(`M${q + 0.5} -4L${q + 4} -22`, 1.9, C.st);
          }
        });
    if (l === 1) {
      const c = pc(PNTless(C.wood)),
        r = '#7f9b35'; // faház őrtoronnyal
      X('M36 6L42 -84M74 6L68 -84', 5, C.woodd, 5);
      X('M38 -20L72 -52M72 -20L40 -52', 3.4, C.wood, 3.6);
      O('M32 -84H78L75 -106H35Z', '#a8783e', { x: 6, y: 4 });
      L('M36 -95H75M46 -85V-105M58 -85V-105M68 -85V-105', 1.6, '#7d5426');
      at(55, -90, () => {
        G().save();
        G().beginPath();
        G().rect(-30, -60, 60, 52);
        G().clip();
        G().scale(0.52, 0.52);
        G().drawImage(headSpr('gi_2'), -46, -98 + 16, 100, 100);
        G().restore();
      });
      X('M37 -104V-132M73 -104V-132', 3.4, C.woodd, 4);
      O('M27 -130L55 -152L83 -130Q55 -122 27 -130Z', r, { x: 6, y: 5, w: 3 });
      O('M-72 13L-68 -48H30L34 13Q-20 27 -72 13Z', c, { x: 12, y: 4, h: 3 });
      for (let i = 0; i < 5; i++) L(`M${-71 + i * 0.6} ${-38 + i * 11}H${31 + i * 0.5}`, 1.8, dk(c, 0.38));
      for (const x of [-69, 30]) L(`M${x} -46V13`, 2.4, dk(c, 0.45));
      O('M-84 -44L-62 -78H24L46 -44Q-20 -32 -84 -44Z', r, { x: 10, y: 8, h: 3 });
      for (let i = 0; i < 6; i++) L(`M${-56 + i * 15} -76L${-68 + i * 20} -40`, 1.9, dk(r, 0.38));
      O('M-44 -70l16 -2l2 12l-15 2Z', lt(r, 0.2), { w: 1.6, x: 1, y: 2, h: 0.8 });
      win(-60, -24, 17, 16);
      win(8, -24, 17, 16);
      at(-19, 0, () => door(13, 18, C.woodd, 1));
      flag(-56, -72, 40, C.bl);
      rack(-84, 4);
      kbox(20, 30, 0.8);
      bagRing(70, 10, 4, Math.PI * 0.08, Math.PI * 0.3);
      return;
    }
    const c = pc(['', '', '#a8604a', '#a9a294', '#5b7280'][l]),
      H = 50 + l * 8;
    if (l === 2) {
      const r = '#5d7426';
      O(`M-68 13L-65 ${-H}H65L68 13Q0 30 -68 13Z`, c, { x: 18, y: 4, h: 3 });
      for (let q = 0; q < 6; q++)
        for (let i = 0; i < 9; i++)
          if ((q * 3 + i * 2) % 5 < 2) L(`M${-60 + i * 14 + (q % 2) * 6} ${-H + 12 + q * 11}h10v5h-10Z`, 1.4, dk(c, 0.3));
      X(`M-44 ${-H - 14}V${-H - 50}`, 11, '#8f4a38', 4);
      O(RR(-52, -H - 56, 17, 8, 1), '#b7b2a4', { w: 2.4, x: 2, y: 2 });
      O(`M-80 ${-H + 6}L-56 ${-H - 34}H56L80 ${-H + 6}Q0 ${-H + 20} -80 ${-H + 6}Z`, r, { x: 14, y: 8, h: 3 });
      for (let i = 0; i < 9; i++) L(`M${-50 + i * 12.5} ${-H - 32}L${-68 + i * 17} ${-H + 11}`, 1.9, dk(r, 0.38));
      O(`M-22 ${-H + 10}V${-H - 16}L0 ${-H - 32}L22 ${-H - 16}V${-H + 10}Q0 ${-H + 14} -22 ${-H + 10}Z`, lt(c, 0.06), { x: 6, y: 4 });
      O(`M-28 ${-H - 13}L0 ${-H - 38}L28 ${-H - 13}L22 ${-H - 9}L0 ${-H - 28}L-22 ${-H - 9}Z`, r, { w: 2.8, x: 3, y: 4 });
      win(-9, -H - 12, 18, 16);
      win(-56, -34, 20, 20);
      win(36, -34, 20, 20, 0);
      door(15, 20, C.woodd, 1);
      flag(50, -H - 24, 44, C.bl);
      rack(-84, 6);
    } else if (l === 3) {
      // erőd bástyákkal
      O(`M-58 13L-56 ${-H + 6}H56L58 13Q0 28 -58 13Z`, c, { x: 16, y: 4, h: 3 });
      for (let i = 0; i < 5; i++) O(RR(-52 + i * 22, -H - 6, 15, 15, 1), lt(c, 0.05), { w: 2.8, x: 4, y: 3 });
      O(RR(-58, -H + 6, 116, 9, 1), dk(c, 0.06), { w: 2.6, x: 3, y: 3 });
      for (const s of [-1, 1]) {
        const x = s * 60;
        O(`M${x - 23} 18L${x - 20} ${-H - 8}H${x + 20}L${x + 23} 18Q${x} 27 ${x - 23} 18Z`, lt(c, 0.05), { x: 13, y: 4, h: 3 });
        O(RR(x - 25, -H - 16, 50, 11, 1), c, { w: 2.8, x: 4, y: 3 });
        for (let i = 0; i < 3; i++) O(RR(x - 24 + i * 18, -H - 28, 12, 14, 1), lt(c, 0.08), { w: 2.6, x: 3, y: 3 });
        O(`M${x - 4} ${-H + 20}h8v20h-8Z`, '#2b2126', { w: 2.4, flat: 1 });
        F(`M${x - 2} ${-H + 30}h4v8h-4Z`, '#ffd97a');
        for (const [dx, dy] of [
          [-15, -20],
          [6, -4],
          [-12, 4],
          [8, -34]
        ])
          L(`M${x + dx} ${dy}h10v6h-10Z`, 1.6, dk(c, 0.35));
      }
      at(-60, -H - 26, () => {
        G().save();
        G().beginPath();
        G().rect(-30, -60, 60, 50);
        G().clip();
        G().scale(0.5, 0.5);
        G().drawImage(headSpr('gi_1'), -46, -98 + 22, 100, 100);
        G().restore();
      });
      for (let i = 0; i < 3; i++) O(RR(-78 + i * 18, -H - 28, 12, 14, 1), lt(c, 0.08), { w: 2.6, x: 3, y: 3 });
      win(-34, -26, 13, 17);
      win(21, -26, 13, 17);
      door(16, 22, '#6b4a2c', 1);
      O(`M-14 ${-H + 20}h28v13q-14 9 -28 0Z`, C.wh, { w: 2.4, x: 3, y: 2 });
      star5(0, -H + 26.5, 6.5, C.red);
      flag(60, -H - 16, 46, C.bl);
    } else {
      // kommandós bázis: lapos bunker, vezérlőtorony, reflektor
      O(`M-82 14L-74 ${-H * 0.62}H74L82 14Q0 32 -82 14Z`, c, { x: 18, y: 5, h: 3 });
      L(`M-77 ${-H * 0.3}Q0 ${-H * 0.3 + 16} 77 ${-H * 0.3}`, 2, dk(c, 0.4));
      O(`M-80 ${-H * 0.62 + 3}L-70 ${-H * 0.62 - 13}H70L80 ${-H * 0.62 + 3}Q0 ${-H * 0.62 + 15} -80 ${-H * 0.62 + 3}Z`, '#38474f', {
        x: 8,
        y: 6,
        h: 2
      });
      L(`M-78 ${-H * 0.62 + 5}Q0 ${-H * 0.62 + 17} 78 ${-H * 0.62 + 5}`, 4, OR);
      O(`M-34 ${-H * 0.62 - 8}L-30 ${-H - 18}H30L34 ${-H * 0.62 - 8}Q0 ${-H * 0.62} -34 ${-H * 0.62 - 8}Z`, lt(c, 0.06), {
        x: 10,
        y: 4,
        h: 3
      });
      O(`M-28 ${-H - 11}H28L30 ${-H * 0.62 - 26}H-30Z`, '#1f3a4a', { w: 2.6, flat: 1 });
      F(`M-25 ${-H - 9}H25L26.500 ${-H * 0.62 - 29}H-26.500Z`, '#6ad0ff', 0.75);
      L(`M-9 ${-H - 10}V${-H * 0.62 - 28}M9 ${-H - 10}V${-H * 0.62 - 28}`, 2.4, OUT);
      F(`M-24 ${-H - 8}h9l-7 14h-3Z`, '#fff', 0.6);
      O(`M-40 ${-H - 14}L-32 ${-H - 27}H32L40 ${-H - 14}Z`, '#38474f', { x: 5, y: 4 });
      X(`M-22 ${-H - 27}V${-H - 66}`, 3, C.std, 4.5);
      L(`M-30 ${-H - 60}h16M-28 ${-H - 52}h12`, 5, OUT);
      L(`M-30 ${-H - 60}h16M-28 ${-H - 52}h12`, 2.2, STEEL);
      O(E(-22, -H - 68, 4.5), (t * 2) % 1.571 > 0.8 ? '#ff7a5a' : C.red, { w: 2.2, h: 1 });
      at(-56, -H * 0.62 - 12, () => {
        X('M0 0V-12', 4, C.std);
        O(RR(-11, -30, 22, 19, 5), C.dk, { w: 2.6, x: 3, y: 3 });
        O(E(6, -20, 6, 8), '#fff6c0', { w: 2, flat: 1 });
      });
      for (const x of [-60, 34]) {
        O(RR(x, -28, 26, 12, 3), '#1f3a4a', { w: 2.4, flat: 1 });
        F(RR(x + 3, -25.5, 20, 7, 1), '#ffd97a');
        L(`M${x + 9} -26v8M${x + 17} -26v8`, 1.6, OUT);
      }
      door(17, 24, '#38474f');
      L('M-15 -12H15M-15 6H15', 2.4, OR);
      for (const x of [-74, 74]) O(`M${x - 8} 20V-6L${x} -15L${x + 8} -6V20Q${x} 25 ${x - 8} 20Z`, STEEL, { w: 2.6, x: 4, y: 2 });
      flag(18, -H - 26, 42, OR);
    }
    if (l < 4) (bagRing(78, 3, 4, Math.PI * 0.72, Math.PI * 0.92), bagRing(78, 3, 4, Math.PI * 0.08, Math.PI * 0.28));
  };
  function PNTless(c) {
    return c;
  }
  function star5(x, y, r, c) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
    }
    F(d + 'Z', c);
  }
  DR.towerBase = base;
})();
