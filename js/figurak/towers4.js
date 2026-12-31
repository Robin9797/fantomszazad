// ===== RAJZFILMES TORNYOK: szintenként fejlődő talp, nagy, jól felismerhető felső rész =====
// 1. szint: fa és homokzsák, 2.: kő, 3.: acél, 4.: díszes acél fényekkel. Csak az új grafikánál (G2.on) él.
'use strict';
(() => {
  const { O, F, L, X, E, Q, RR, at, mix, dk, lt, OUT, C, LOOK, TB, TT, TX, TOP, pc } = DR,
    { body, star, head } = BAB,
    { sprig, rock } = MAP.CEL,
    G = () => DR.g,
    W = Math.PI * 2;
  const AC = {
      gun: '#86a23a',
      rocket: '#d0472f',
      radar: '#3f97a4',
      dock: '#7fa03a',
      flame: '#e57a2a',
      cryo: '#5cbbe6',
      tesla: '#8f5fc8',
      rail: '#3f8f74',
      sat: '#4f82d0',
      mine: '#c08a34'
    },
    RX = 55,
    RY = 19,
    HT = [0, 25, 31, 37, 43]; // a talp magassága szintenként
  const cyl = (rx, ry, y0, y1) => `M${-rx} ${y0}A${rx} ${ry} 0 0 0 ${rx} ${y0}V${y1}A${rx} ${ry} 0 0 1 ${-rx} ${y1}Z`;
  const drum = (rx, ry, y0, y1, c, w) => body(cyl(rx, ry, y0, y1), c, `M${rx * 0.38} ${y0 - 40}V${y1 + 40}H${rx + 9}V${y0 - 40}Z`, `M${-rx * 0.86} ${y0 - 40}h${rx * 0.26}V${y1 + 40}h${-rx * 0.26}Z`, w);
  const disc = (rx, ry, y, c, w) => body(E(0, y, rx, ry), c, 0, `M${-rx} ${y}A${rx} ${ry} 0 0 1 ${rx} ${y}A${rx} ${ry * 0.8} 0 0 0 ${-rx} ${y}Z`, w);
  const onRing = (n, a0, a1, rx, ry, f) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
      f(Math.sin(a) * rx, Math.cos(a) * ry, i, a);
    }
  };
  const bolt = (x, y, r) => {
    F(E(x, y, r + 1.3), OUT);
    F(E(x - 0.4, y - 0.4, r), '#dfe4ea');
  };
  const bag = (x, y, r, k) =>
    at(
      x,
      y,
      () => {
        body('M-15 -6Q-17 -10 -11 -10Q0 -12 11 -10Q17 -10 15 0Q17 8 10 8Q0 10 -10 8Q-17 8 -15 0Z', k % 2 ? '#dcb878' : '#cfa765', 'M-20 2H20V14H-20Z', 'M-12 -9H8V-6H-12Z', 3);
        L('M-10 -5q3 5 0 10M10 -5q-3 5 0 10', 1.7, '#8a6636');
      },
      r
    );
  // fű és kő a talp tövében, tájanként: körvonal, világos, sötét, kő
  const SOD = {
    green: ['#2c3a12', '#79b52a', '#5f9a22', '#a5a1a6'],
    air: ['#2c3a12', '#85b53c', '#6fa032', '#a5a1a6'],
    sand: ['#5a3218', '#d9a64a', '#b98534', '#c98a5a'],
    ruin: ['#2c2434', '#8f9a5a', '#717c48', '#857d8e']
  };
  // ---- talp ----
  function foot(k, l) {
    const ac = pc(AC[k]),
      y0 = -HT[l],
      y1 = 10;
    G2.soft = 1;
    F(E(9, 15, 74, 26), '#1f1a30', 0.36);
    if (l === 1) {
      drum(RX, RY, y0 + 5, y1, '#b57a42');
      onRing(9, -1.4, 1.4, RX, RY, (x, y) => L(`M${x} ${y0 + 6 + y}V${y1 + y - 2}`, 2.4, '#6b4222'));
      L(`M${-RX} ${y0 + 15}A${RX} ${RY} 0 0 0 ${RX} ${y0 + 15}`, 8, OUT);
      L(`M${-RX + 1} ${y0 + 15}A${RX - 1} ${RY} 0 0 0 ${RX - 1} ${y0 + 15}`, 3.6, '#e3c58a');
      disc(RX + 2, RY + 1, y0 + 4, '#cf9654');
      L(`M-46 ${y0 - 3}L50 ${y0 + 2}M-54 ${y0 + 5}L54 ${y0 + 9}M-38 ${y0 + 15}L36 ${y0 + 17}`, 2.2, '#8f5e32');
      for (const [x, y, r, i] of [
        [-58, 12, 0.5, 0],
        [-38, 25, 0.24, 1],
        [58, 14, -0.45, 1],
        [-50, 0, 0.44, 1],
        [38, 27, -0.2, 0]
      ])
        bag(x, y, r, i);
    } else if (l === 2) {
      drum(RX + 3, RY + 1, y0 + 6, y1, '#a9a4a8');
      for (let r = 0; r < 3; r++)
        onRing(7, -1.45 + (r & 1) * 0.2, 1.3 + (r & 1) * 0.2, RX + 3, RY + 1, (x, y) => {
          const Y = y0 + 9 + r * 11 + y;
          L(`M${x} ${Y}v9`, 2.2, '#6a6470');
        });
      for (const q of [18, 29]) L(`M${-RX - 3} ${y0 + q}A${RX + 3} ${RY + 1} 0 0 0 ${RX + 3} ${y0 + q}`, 2.2, '#6a6470');
      drum(RX + 6, RY + 2, y0 - 3, y0 + 7, ac);
      disc(RX + 6, RY + 2, y0 - 3, lt(ac, 0.12));
      F(E(0, y0 - 1, RX - 6, RY - 5), dk(ac, 0.28));
      bag(-54, 17, 0.42, 0);
      bag(-33, 28, 0.2, 1);
      at(50, 20, () => {
        body('M-13 -14H13V6H-13Z', '#8a9a3c', 'M3 -16H15V8H3Z', 0, 3);
        L('M-13 -6H13', 2.2, OUT);
        F(RR(-4, -9, 7, 6, 1), '#ffc83a');
      });
    } else {
      const st = l === 3 ? '#7f8a9e' : '#565d78',
        gold = '#ffc83a';
      drum(RX + 5, RY + 2, y0 + 6, y1, st);
      // támpillérek
      onRing(4, -1.18, 1.18, RX + 5, RY + 2, (x, y, i) => {
        const Y = y - 2;
        body(`M${x - 8} ${y0 + 5 + Y}L${x + 8} ${y0 + 5 + Y}L${x + 11} ${y1 + Y + 4}H${x - 11}Z`, l === 3 ? '#98a4b8' : ac, `M${x + 2} ${y0 - 20 + Y}H${x + 16}V${y1 + 30}H${x + 2}Z`, 0, 3);
        bolt(x, y0 + 13 + Y, 1.8);
      });
      // elülső ajtó: 3. szint csíkos, 4. szint világító
      if (l === 3) {
        O(RR(-13, 5, 26, 25, 3), '#5d667c', { w: 3, flat: 1 });
        const g = G();
        g.save();
        g.clip(DR.P(RR(-11, 17, 22, 11, 1)));
        F('M-14 15H14V30H-14Z', gold);
        for (let i = -2; i < 4; i++) F(`M${i * 9} 30l7 -15h5l-7 15Z`, OUT);
        g.restore();
      } else {
        O('M-14 30V8Q0 -4 14 8V30Q0 33 -14 30Z', '#2f3350', { w: 3, flat: 1 });
        F('M-9 28V11Q0 3 9 11V28Q0 30 -9 28Z', '#6fe0ff');
        F('M-9 20V11Q-5 7 -2 6.500V29Q-6 29 -9 28Z', '#e2fbff');
        L('M0 5V30M-9 18H9', 2.4, '#2f3350');
      }
      drum(RX + 8, RY + 3, y0 - 4, y0 + 7, l === 3 ? ac : gold);
      disc(RX + 8, RY + 3, y0 - 4, l === 3 ? '#a9b4c6' : lt(ac, 0.1));
      F(E(0, y0 - 2, RX - 4, RY - 4), l === 3 ? '#5d667c' : '#3a3f5c');
      if (l === 3) onRing(9, -1.4, 1.4, RX + 8, RY + 3, (x, y) => bolt(x, y0 + 1.5 + y, 1.6));
      else onRing(8, -1.35, 1.35, RX + 8, RY + 3, (x, y, i) => F(E(x, y0 + 1.5 + y, 3), i % 2 ? '#fff3b8' : '#c8641e'));
    }
    // a talaj felkúszik a talpra
    const ld = DR.land || 'green',
      c4 = SOD[ld] || SOD.green;
    if (ld === 'snow') {
      // hóbuckák a talp körül
      const B = [];
      onRing(9, -1.5, 1.5, 66, 24, (x, y, i) => B.push([x, y + 9 + (i % 2) * 2, 13 + (i % 3) * 2.5, 6.5 + (i % 2)]));
      for (const [x, y, a, b] of B) F(E(x, y, a + 3, b + 3), '#34477c');
      for (const [x, y, a, b] of B) F(E(x, y, a, b), '#9bb8e2');
      for (const [x, y, a, b] of B) F(E(x - 1, y - 2, a - 0.5, b - 1.8), '#f4f9ff');
      return;
    }
    onRing(9, -1.5, 1.5, 68, 26, (x, y, i) => {
      if (i % 3 === 1 || (ld === 'ruin' && i % 3 === 0)) rock(x, y + 10, 8, c4[3], i, 2.4);
      else {
        sprig(x, y + 12, 16, 5, c4[0]);
        sprig(x, y + 10.5, 12.5, 5, i % 2 ? c4[1] : c4[2]);
      }
    });
  }
  // fekvő cső: körvonal, alap, világos csík felül, sötét alul
  const tube = (x0, x1, y, r, c) => {
    body(RR(x0, y - r, x1 - x0, r * 2, Math.min(3.5, r * 0.6)), c, `M${x0 - 2} ${y + r * 0.2}H${x1 + 2}V${y + r + 2}H${x0 - 2}Z`, `M${x0 - 2} ${y - r * 0.72}H${x1 + 2}V${y - r * 0.3}H${x0 - 2}Z`, 3.2);
  };
  const GUNNER = l => (l === 1 ? LOOK.gi : l === 2 ? LOOK.gi_1 : l === 3 ? LOOK.gi4 : { ...LOOK.gi4_1, helm: '#4a5170', camo: 0, star: 1, gog: '#7fe8ff' });
  // ---- GÉPÁGYÚ ----
  const gun = (l, a, k, sp, hot) => {
    G2.soft = 1;
    const ac = pc(AC.gun),
      st = '#6f7a90',
      R = k * 8;
    disc(36, 13, -4, '#5d667c', 3.2);
    // lövész: hát, váll, fej
    body('M-34 -4Q-38 -34 -22 -38H-2Q8 -34 6 -4Z', l < 3 ? '#8aa040' : l === 3 ? '#4e6470' : '#454c6c', 'M-6 -42Q0 -20 -4 0H12V-42Z', 0);
    if (l === 4) O('M-28 -38Q-10 -28 6 -38L4 -28Q-12 -20 -26 -29Z', C.or, { w: 2.8, x: 3, y: 2, h: 0 });
    head(GUNNER(l), -11, -53 + k * 1.4, 0.95);
    // fegyver
    at(
      9 - R * Math.cos(a),
      -25 - R * Math.sin(a),
      () => {
        const g = G();
        if (l === 1) {
          tube(14, 52, -1, 4.6, st);
          tube(46, 60, -1, 7, '#4a5166');
          L('M24 -9h14', 5, OUT);
          for (const x of [20, 27, 34]) F(E(x, -1, 1.6), OUT);
        } else if (l === 2) {
          tube(12, 56, -8, 4.6, st);
          tube(12, 56, 6, 4.6, st);
          tube(50, 63, -8, 6.6, '#4a5166');
          tube(50, 63, 6, 6.6, '#4a5166');
        } else {
          const r = l === 3 ? 4 : 5,
            H = l === 3 ? 9 : 11,
            len = l === 3 ? 62 : 70;
          F(RR(12, -H - r, len - 14, (H + r) * 2, 3), OUT);
          for (let i = 0; i < 3; i++) {
            const y = Math.sin(sp * 3 + i * 2.09 + 0.5) * H;
            tube(14, len, y, r, i === 1 ? lt(st, 0.2) : st);
          }
          for (const x of [30, len - 9]) tube(x, x + 9, 0, H + r + 2.6, l === 3 ? '#4a5166' : '#ffc83a');
          if (hot) F(E(len - 4, 0, 5, H + 3), '#ffb347');
        }
        // géptest
        const b = l < 3 ? 12 : 16;
        body(`M-20 ${-b + 3}L-14 ${-b - 2}H14Q18 ${-b - 2} 18 ${-b + 3}V${b - 2}Q18 ${b + 3} 13 ${b + 3}H-14L-20 ${b - 3}Z`, l === 4 ? '#454c6c' : l === 3 ? '#8590a6' : '#59627a', 'M-24 3H24V30H-24Z', `M-16 ${-b + 1}H15V${-b + 5}H-16Z`);
        O(RR(-9, -b * 0.5, 15, b * 0.75, 2), l > 2 ? ac : '#ffc83a', { w: 2.2, flat: 1 });
        if (l > 2) star(-1.5, -b * 0.12, 5.4, '#ffd23e');
        X(`M-8 ${-b - 2}v-8h15v8`, 3.4, '#3f465c', 4.4);
        // heveder
        for (let i = 0; i < 4; i++)
          at(2 - i * 4.4, b + 3 + Math.sin(i * 0.8) * 5 + i * 2.2, () => O(RR(-2.4, -6, 5, 12, 1.8), '#ffc83a', { w: 2, x: 1.4, y: 0, h: 0 }), 0.3 + i * 0.12);
      },
      a
    );
    // pajzs elöl
    body(l < 3 ? 'M-32 -28L-4 -26L6 -14L4 4Q-16 10 -34 2Z' : 'M-38 -34L-6 -30L8 -14L5 6Q-16 12 -40 2Z', ac, 'M-12 -40Q-2 -12 -10 14H14V-40Z', 'M-32 -28L-8 -26L-8 -22L-32 -24Z');
    bolt(-28, -4, 2);
    bolt(-1, -11, 2);
    if (l < 4) star(-17, -10, 8, '#fff1d0');
    else {
      // 4. szint: cápapofa
      F('M-36 -6L-30 4L-25 -5L-19 6L-13 -4L-7 6L-2 -3L5 5V9Q-16 13 -38 4Z', '#fff6e6');
      L('M-37 -7L-30 4L-25 -5L-19 6L-13 -4L-7 6L-2 -3L5 5', 2.4, OUT);
      O(E(-27, -19, 6, 5), '#ffe25a', { w: 2.6, flat: 1 });
      F(E(-25, -19, 2.2, 3.6), OUT);
    }
    // kéz a markolaton
    O(E((l < 4 ? -10 : -6) - R, l < 4 ? -20 : -24, 7, 6.4), l < 3 ? '#f2b684' : '#3b3846', { w: 3, x: 2, y: 2, h: 0 });
  };
  // ---- RAKÉTAVETŐ ----
  const rocket = (l, a, k, t, emp) => {
    G2.soft = 1;
    const ac = pc(AC.rocket),
      tl = -0.3 + a * 0.7,
      rows = [0, 1, 2, 2, 3][l],
      cols = l > 2 ? 2 : 1,
      r = [0, 13, 9.5, 9.5, 8.5][l],
      H = rows * (r * 2 + 3) + 7;
    disc(35, 13, -4, '#5d667c', 3.2);
    body('M-22 0L-14 -26H14L22 0Q0 9 -22 0Z', l === 1 ? '#8f5e32' : '#59627a', 'M4 -30H26V12H4Z', 0);
    F(E(0, -14, 7), OUT);
    F(E(-0.6, -14.6, 4.4), '#ffc83a');
    at(
      -3 - k * 9 * Math.cos(tl),
      -30 - H * 0.28 - k * 9 * Math.sin(tl),
      () => {
        const col = l === 1 ? '#a86f3a' : l === 2 ? '#8aa040' : l === 3 ? '#8590a6' : '#454c6c';
        // hátsó oszlop rakétái, aztán az elsők
        const tip = (x, y) => {
          tube(x, x + 24, y, r - 1.6, '#f3ecd8');
          F(`M${x + 11} ${y - r + 1.6}h5v${(r - 1.6) * 2}h-5Z`, ac);
          body(`M${x + 23} ${y - r + 0.6}Q${x + 23 + r * 1.9} ${y - r * 0.6} ${x + 25 + r * 2.1} ${y}Q${x + 23 + r * 1.9} ${y + r * 0.6} ${x + 23} ${y + r - 0.6}Z`, ac, `M${x + 20} ${y + 1.5}h60v30h-60Z`, `M${x + 24} ${y - r * 0.6}h${r}v${r * 0.3}h${-r}Z`, 3.2);
        };
        if (l === 1) {
          O(RR(-38, 9, 74, 9, 2), '#8f5e32', { w: 3, x: 0, y: 3, h: 0 });
          if (!emp) {
            O('M-30 -4L-46 -20L-24 -13Z', ac, { w: 3, x: 0, y: 3, h: 0 });
            O('M-30 4L-46 20L-24 13Z', dk(ac, 0.2), { w: 3, x: 0, y: 3, h: 0 });
            tube(-34, 14, 0, r, '#f3ecd8');
            F(`M-22 ${-r}h7v${r * 2}h-7Z`, ac);
            tip(8, 0);
          }
          X('M-22 14V-15M12 14V-15', 4, '#5a3c26', 4);
          return;
        }
        const Y = i => (i - (rows - 1) / 2) * (r * 2 + 3);
        for (let c = cols - 1; c >= 0; c--)
          for (let i = 0; i < rows; i++) {
            const x = 22 + (cols - 1 - c) * 0 + (c ? 7 : 0),
              y = Y(i) - (c ? 7 : 0);
            if (!emp) tip(x - 8, y);
          }
        // doboz
        const h = H / 2 + (cols > 1 ? 2 : 0);
        if (cols > 1) O(Q([-36, -h], [-28, -h - 9], [32, -h - 9], [27, -h]), lt(col, 0.25), { w: 3.4, flat: 1 });
        body(RR(-38, -h, 66, h * 2, 5), col, 'M-42 6H40V60H-42Z', `M-34 ${-h + 2}H24V${-h + 6}H-34Z`);
        for (let i = 0; i < rows; i++) {
          O(E(28, Y(i), 5, r), emp ? '#1f1c2b' : '#3a3048', { w: 2.8, flat: 1 });
          if (!emp) F(E(29, Y(i), 3.4, r - 2.4), '#f3ecd8');
        }
        F(`M-30 ${-h}h9v${h * 2}h-9Z`, ac);
        L(`M-30 ${-h}v${h * 2}M-21 ${-h}v${h * 2}`, 2.4, OUT);
        if (l === 4) {
          O(E(6, -h * 0.35, 8, 7), '#ffe25a', { w: 2.8, flat: 1 });
          F(E(9, -h * 0.35, 2.6, 4.6), OUT);
          L(`M-4 ${-h * 0.72}L15 ${-h * 0.42}`, 4, OUT);
          F(`M-14 ${h * 0.24}L26 ${h * 0.1}V${h * 0.62}Q4 ${h * 0.86} -14 ${h * 0.24}Z`, OUT);
          F(`M-10 ${h * 0.28}L25 ${h * 0.15}L20 ${h * 0.42}L15 ${h * 0.24}L10 ${h * 0.48}L4 ${h * 0.28}L-2 ${h * 0.46}Z`, '#fff6e6');
        } else star(2, 0, l === 3 ? 11 : 9, '#ffd23e');
      },
      tl
    );
    if (l > 2) {
      X('M-30 -4V-36', 2.6, '#59627a', 4);
      O(E(-30, -39, 4.6), '#ff5a3c', { w: 2.6, flat: 1 });
    }
  };
  // ---- TESLA ----
  const coil = l => ({ h: 34 + l * 9, r: 13 + l * 2 });
  const tesla = l => {
    G2.soft = 1;
    const { h, r } = coil(l),
      ac = pc(AC.tesla),
      cu = l < 4 ? '#d98a4a' : '#ffc83a';
    if (l > 2)
      for (const s of [-1, 1]) {
        X(`M${s * 38} 2V-18`, 6, '#59627a');
        for (let i = 0; i < 3; i++) O(RR(s * 38 - 8, -8 - i * 7, 16, 6, 3), cu, { w: 2.4, x: 4, y: 0, h: 0 });
        O(E(s * 38, -31, 7.6), '#8fe0ff', { w: 3, x: 2.4, y: 2.4, h: 0 });
        F(E(s * 38 - 2.4, -33.4, 2.4), '#ffffff');
      }
    disc(33, 12, -3, '#4a5166', 3.2);
    body(`M-24 -2L-10 ${-h}H10L24 -2Q0 9 -24 -2Z`, dk(ac, 0.2), `M4 ${-h - 4}L10 12H30V${-h - 4}Z`, 0);
    const n = 3 + l;
    for (let i = 0; i < n; i++) {
      const y = -8 - (i * (h - 14)) / (n - 1),
        w = 25 - (i * 11) / (n - 1);
      body(`M${-w} ${y}Q${-w - 4} ${y - 7} ${-w + 3} ${y - 7}H${w - 3}Q${w + 4} ${y - 7} ${w} ${y}Q0 ${y + 7} ${-w} ${y}Z`, cu, `M${w * 0.3} ${y - 12}h40v24h-40Z`, `M${-w * 0.8} ${y - 6}h${w * 0.5}v3h${-w * 0.5}Z`, 2.8);
    }
    body(`M-15 ${-h - 2}H15L12 ${-h + 7}Q0 ${-h + 11} -12 ${-h + 7}Z`, '#6f7a90', `M4 ${-h - 6}h20v20h-20Z`, 0, 3);
    if (l === 4)
      for (const s of [-1, 0.0001, 1]) if (Math.abs(s) > 0.5) O(`M${s * 11} ${-h + 2}Q${s * (r + 17)} ${-h - r * 0.6} ${s * (r * 0.72)} ${-h - r * 2.1}Q${s * (r + 5)} ${-h - r * 0.8} ${s * 5} ${-h - 2}Z`, '#ffc83a', { w: 3, x: 3, y: 0, h: 0 });
    const oy = -h - r * 0.86;
    O(E(0, oy, r), l < 4 ? '#7fc8ff' : '#b48cff', { w: 3.6, x: r * 0.3, y: r * 0.3, h: 0 });
    F(E(-r * 0.1, oy - r * 0.08, r * 0.62), l < 4 ? '#c4ecff' : '#e0ccff');
    F(E(-r * 0.3, oy - r * 0.34, r * 0.28), '#ffffff');
    // villámjel
    O('M3 -22L-9 -5H-1L-5 9L10 -10H2L7 -22Z', '#ffd23e', { w: 2.8, flat: 1 });
  };
  const tx = (l, a, k, t) => {
    // élő szikrák: olcsó, néhány vonal
    const { h, r } = coil(l),
      y = -h - r * 0.86,
      z = Math.floor(t * 14);
    if (k > 0.2) {
      G().save();
      G().globalAlpha = k * 0.4;
      F(E(0, y, r * 1.9), '#8fdcff');
      G().restore();
    }
    if (k > 0 || z % 5 < 2) {
      const s = z % 2 ? 1 : -1,
        q = (z % 3) * 9 - 9,
        d = `M${s * r * 0.8} ${y + q * 0.4}l${s * 8} ${q - 5}l${s * 3} 8l${s * 11} ${q * 0.5 - 4}`;
      L(d, 6.5, '#3a56b8');
      L(d, 2.8, '#e8fbff');
    }
  };
  // aknarakó: tartalék aknák és tábla a talp előtt
  const mines = l => {
    const m = (x, y, z) => at(x, y, () => DR.MISC.mine(0, l > 2 ? '#d8703a' : 0), 0, z);
    m(-66, 24, 0.85);
    if (l > 1) m(-66, 15, 0.85);
    if (l > 2) m(-47, 32, 0.85);
    at(64, 32, () => {
      X('M0 0V-18', 3, C.wood, 3.4);
      O('M0 -40l15 23h-30Z', '#ffc83a', { w: 3, x: 3, y: 2, h: 0 });
      F(E(0, -25, 3.2) + 'M-2.600 -21.500h5.200v2.400h-5.200Z', OUT);
    });
  };
  // ---- a többi felső rész: a meglévő rajz nagyobb méretben ----
  const BIG = { radar: 1.32, dock: 1.12, flame: 1.36, cryo: 1.32, rail: 1.28, sat: 1.2, mine: 1.3 };
  const NEW = { gun, rocket, tesla };
  // FLAT: ezek oldalnézetben billennek, nem fordulnak körbe (view.js drawTurret)
  DR.FLAT = { gun: 0.4, rocket: 0.4 };
  const on = () => G2.on;
  for (const k of Object.keys(AC)) {
    const b0 = TB[k],
      t0 = TT[k],
      p0 = TOP[k],
      x0 = TX[k];
    TB[k] = (l, p) => {
      if (!on()) return b0(l, p);
      foot(k, l);
      if (k === 'mine') mines(l);
    };
    TOP[k] = l => (on() ? -HT[l] - (l > 1 ? 3 : -3) : p0(l));
    TT[k] = (l, ...r) => {
      if (!on()) return t0(l, ...r);
      if (NEW[k]) return NEW[k](l, ...r);
      const g = G();
      g.save();
      g.scale(BIG[k], BIG[k]);
      t0(l, ...r);
      g.restore();
    };
    if (x0)
      TX[k] = (l, ...r) => {
        if (!on()) return x0(l, ...r);
        if (k === 'tesla') return tx(l, ...r);
        const g = G();
        g.save();
        g.scale(BIG[k], BIG[k]);
        x0(l, ...r);
        g.restore();
      };
  }
  // torkolat és kisülés helye pályaegységben: [x, magasság]
  DR.MUZ = (k, l, a) => {
    if (k === 'tesla') return [0, (-TOP.tesla(l) + coil(l).h + coil(l).r) / 100];
    const f = Math.cos(a) < 0 ? -1 : 1,
      t = DR.tilt(a),
      n = [0, 62, 66, 66, 74][l];
    return [(f * (9 + n * Math.cos(t))) / 100, (-TOP.gun(l) + 25 - n * Math.sin(t)) / 100];
  };
  // célszög -> billenés, 9 fok körüli lépésekben (kevesebb kép a tárban)
  DR.tilt = a => {
    const b = Math.atan2(Math.sin(a), Math.abs(Math.cos(a)));
    return Math.round(b * 0.4 * 8) / 8;
  };
  // laktanya, hangár, hátsó tábor: a rajz marad, csak közelebb lép
  for (const [k, z] of [
    ['bar', 1.08],
    ['tank', 1.08]
  ]) {
    const b0 = TB[k];
    TB[k] = (l, p) => {
      if (!on()) return b0(l, p);
      const g = G();
      g.save();
      g.scale(z, z);
      b0(l, p);
      g.restore();
    };
  }
})();
