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
  // ---- közös apróságok a lenti tornyokhoz ----
  // izzó pont: fényudvar, szín, fehér mag
  const glow = (x, y, r, c) => {
    F(E(x, y, r * 1.7), c, 0.28);
    O(E(x, y, r), c, { w: 2.4, flat: 1 });
    F(E(x - r * 0.2, y - r * 0.25, r * 0.45), '#ffffff');
  };
  // forgó állvány: tárcsa, két villaág, tengely (a cső ezen billen)
  const yoke = (l, c, h) => {
    disc(36, 13, -4, '#4a5166', 3.2);
    disc(27, 9, -8, '#6f7a90', 2.8);
    body(`M-19 -5L-13 ${-h}Q0 ${-h - 7} 13 ${-h}L19 -5Q0 5 -19 -5Z`, c, `M4 ${-h - 12}H26V8H7Z`, `M-14 -9L-10 ${-h + 1}H-5L-8 -8Z`, 3.2);
    if (l > 1) for (const x of [-11, 11]) bolt(x, -9, 1.7);
  };
  // a rajz kerete billentve: x előre, y lefelé, a tengely (px, py)
  const aim = (px, py, a, back, f) => at(px - back * Math.cos(a), py - back * Math.sin(a), f, a);
  // ---- LÁNGSZÓRÓ ---- gömbölyű üzemanyagtartály hátul, vastag cső, széles tölcsér; 3. szinttől sárkányfej
  const FLN = [0, 50, 56, 62, 66]; // a torkolat távolsága a tengelytől
  const flame = (l, a, k) => {
    G2.soft = 1;
    const ac = pc(AC.flame),
      metal = l === 4 ? '#454c6c' : l === 3 ? '#8590a6' : '#59627a',
      red = '#d8402c',
      brass = '#ffc83a',
      py = -30;
    yoke(l, l === 1 ? '#8f5e32' : metal, 26);
    // tartály: álló palack a cső mögött
    const tank = (x, y, w, h, c) => {
      body(`M${x - w} ${y}V${y - h}Q${x - w} ${y - h - w * 0.95} ${x} ${y - h - w * 0.95}Q${x + w} ${y - h - w * 0.95} ${x + w} ${y - h}V${y}Q${x} ${y + w * 0.7} ${x - w} ${y}Z`, c, `M${x + w * 0.3} ${y - h - 30}h40v${h + 60}h-40Z`, `M${x - w * 0.72} ${y - 4}V${y - h}q0 ${-w * 0.4} ${w * 0.36} ${-w * 0.5}V${y - 3}Z`, 3.4);
      const m = y - h * 0.52;
      F(`M${x - w + 1.7} ${m - 5}Q${x} ${m + w * 0.3 - 5} ${x + w - 1.7} ${m - 5}V${m + 4}Q${x} ${m + w * 0.3 + 4} ${x - w + 1.7} ${m + 4}Z`, brass);
      L(`M${x - w} ${m - 5}Q${x} ${m + w * 0.3 - 5} ${x + w} ${m - 5}M${x - w} ${m + 4}Q${x} ${m + w * 0.3 + 4} ${x + w} ${m + 4}`, 2, OUT);
      O(RR(x - 5, y - h - w * 0.95 - 7, 10, 8, 2), '#4a5166', { w: 2.6, flat: 1 });
      L(`M${x - 6} ${y - h - w * 0.95 - 8}h12`, 3.6, OUT);
    };
    if (l > 2) tank(-38, -8, 11, 28, dk(red, 0.18));
    tank(l > 2 ? -21 : -25, -5, l > 2 ? 13 : 15, l === 1 ? 24 : 30, red);
    // láng jel a tartályon
    const fx = l > 2 ? -21 : -25;
    F(`M${fx} -31Q${fx + 9} -22 ${fx + 5} -15Q${fx + 2} -10 ${fx - 3} -12Q${fx - 9} -16 ${fx - 4} -23Q${fx - 2} -25 ${fx} -31Z`, OUT);
    F(`M${fx} -26Q${fx + 5} -20 ${fx + 2.5} -16Q${fx} -13 ${fx - 3} -15Q${fx - 5} -18 ${fx - 2} -21Z`, '#fff1b8');
    // tömlő a tartálytól a csőig
    const hose = `M${fx + 8} -8Q${fx + 22} 2 ${fx + 30} -14`;
    L(hose, 9.5, OUT);
    L(hose, 5, '#3f465c');
    aim(4, py, a, k * 6, () => {
      const n = FLN[l];
      if (l < 3) {
        // cső hűtőlyukakkal, réz gyűrűvel
        tube(6, n - 12, 0, 8, metal);
        for (let x = 15; x < n - 16; x += 8) F(E(x, 0.5, 2.4, 3.2), OUT);
        // tölcsér
        body(`M${n - 15} -8L${n} -14V14L${n - 15} 8Z`, l === 1 ? '#a86f3a' : ac, `M${n - 18} 3H${n + 4}V18H${n - 18}Z`, `M${n - 13} -7L${n - 2} -11V-7L${n - 13} -4Z`, 3.2);
        O(E(n, 0, 5, 14), '#5a1a14', { w: 3, flat: 1 });
        F(E(n + 0.6, 0, 2.6, 9), '#ff8a2a');
        F(E(n + 1, 0, 1.3, 5), '#ffe58a');
        // gyújtóláng csöve
        X(`M12 11H${n - 5}`, 3, brass, 3.6);
      } else {
        // sárkányfej: tarajok, felső és alsó állkapocs, fogak, izzó torok
        const sk = l === 3 ? '#6f9a34' : '#b8303a',
          bl = l === 3 ? '#d8c25a' : brass;
        tube(4, 26, 0, 10, metal);
        for (let i = 0; i < 4; i++) O(`M${14 + i * 8} ${-13 - (i === 1 || i === 2 ? 3 : 0)}l-8 -11l13 5Z`, bl, { w: 2.6, x: 1, y: 2, h: 0 });
        if (l === 4) {
          // hátrahajló szarvak
          for (const [x, y] of [
            [22, -15],
            [30, -17]
          ])
            O(`M${x} ${y}Q${x - 6} ${y - 18} ${x - 25} ${y - 19}Q${x - 14} ${y - 9} ${x - 9} ${y + 3}Z`, '#fff3d8', { w: 2.8, x: 3, y: 3, h: 0 });
        }
        F(`M24 -4H${n}V12H24Z`, '#5a1a14');
        F(E(n - 16, 4, 15, 6), '#ff8a2a');
        F(E(n - 13, 4, 9, 3.4), '#ffe58a');
        body(`M14 6Q26 11 34 11L${n - 5} 10Q${n + 1} 15 ${n - 6} 20Q34 25 18 17Q10 12 14 6Z`, dk(sk, 0.12), `M10 17H${n + 4}V30H10Z`, 0, 3.2);
        body(`M10 -13Q22 -20 34 -17Q42 -17 48 -12Q${n - 6} -14 ${n + 3} -8Q${n + 6} -3 ${n + 1} 0L34 2Q26 12 12 11Q4 0 10 -13Z`, sk, `M8 3L34 -2L${n + 8} -4V14H8Z`, `M14 -12Q24 -17 34 -14L32 -10Q22 -12 13 -7Z`, 3.4);
        for (let i = 0; i < 4; i++) {
          const x = 36 + (i * (n - 40)) / 4;
          O(`M${x} 1l3 7l3.5 -7.500Z`, '#fff8ea', { w: 1.6, flat: 1 });
          O(`M${x + 2} 11.500l3 -6l3 6Z`, '#fff8ea', { w: 1.6, flat: 1 });
        }
        O(E(33, -8.5, 6.4, 5.4), '#ffe25a', { w: 2.6, flat: 1 });
        F(E(35, -8, 2, 4), OUT);
        L('M25 -16L41 -10.500', 3.8, OUT);
        F(E(n - 2, -6.5, 2.2, 1.6), OUT);
        for (const [x, y] of [
          [15, -3],
          [21, 3],
          [23, -6]
        ])
          L(`M${x} ${y}q3 3.500 6 0`, 2, dk(sk, 0.42));
      }
      // tengelycsap
      O(E(0, 0, 9), metal, { w: 3, x: 2, y: 2, h: 0 });
      F(E(0, 0, 4), brass);
    });
    if (l > 1 && l < 3) star(0, -14, 6.4, '#ffd23e');
  };
  // ---- AKNARAKÓ ---- zömök mozsárcső, elöl a kilövésre váró akna, oldalt tárazott aknák
  const MIN = [0, 40, 43, 46, 50];
  const mineP = (x, y, z, l) => at(x, y, () => DR.MISC.mine(0, l > 2 ? '#d8703a' : 0), 0, z);
  const mine = (l, a, k) => {
    G2.soft = 1;
    const ac = pc(AC.mine),
      col = l === 4 ? '#454c6c' : l === 3 ? '#8590a6' : l === 2 ? '#8aa040' : '#7f8f3c',
      brass = '#ffc83a',
      py = -31;
    yoke(l, l === 1 ? '#8f5e32' : '#59627a', 26);
    // tár: egymásra rakott aknák a cső mögött, tartókeretben
    const N = [0, 3, 3, 4, 5][l],
      hx = -31;
    body(RR(hx - 17, -11, 34, 11, 3), '#4a5166', `M${hx + 5} -14h20v20h-20Z`, 0, 3);
    for (let i = 0; i < N; i++) mineP(hx, -11 - i * 9, 0.92, l);
    for (const x of [hx - 17, hx + 17]) X(`M${x} -8V${-14 - N * 9}`, 3, l > 3 ? brass : '#8a93a6', 3.6);
    aim(5, py, a, k * 9, () => {
      const n = MIN[l],
        r = [0, 13, 14.5, 15.5, 17][l];
      // cső: hátul vastagabb, elöl perem
      body(`M-16 ${-r * 0.75}Q-19 0 -16 ${r * 0.75}Q-10 ${r + 2} 4 ${r + 1}L${n - 6} ${r - 1}V${-r + 1}L4 ${-r - 1}Q-10 ${-r - 2} -16 ${-r * 0.75}Z`, col, `M-22 ${r * 0.3}H${n + 4}V${r + 8}H-22Z`, `M-9 ${-r + 1}L${n - 8} ${-r + 3.5}V${-r + 7.5}L-10 ${-r + 6}Z`, 3.4);
      for (const x of l > 1 ? [6, 18] : [12]) {
        F(`M${x} ${-r - 0.6}h6.500v${r * 2 + 1.2}h-6.500Z`, l > 3 ? brass : ac);
        L(`M${x} ${-r - 1}v${r * 2 + 2}M${x + 6.5} ${-r - 1}v${r * 2 + 2}`, 2.4, OUT);
      }
      body(RR(n - 11, -r - 3.5, 11, r * 2 + 7, 3.5), l > 3 ? brass : lt(col, 0.18), `M${n - 13} ${r * 0.3}h16v30h-16Z`, `M${n - 9} ${-r - 1}h6v${r * 0.5}h-6Z`, 3.2);
      O(E(n, 0, 5.5, r + 1.5), '#1f1a2b', { w: 3, flat: 1 });
      // a kilövésre váró akna orra
      if (k < 0.3) {
        O(E(n + 1.5, 0, 4.2, r - 4), l > 2 ? '#d8703a' : '#8a9a4a', { w: 2.4, flat: 1 });
        F(E(n + 3, 0, 1.9, 4), '#ff4a34');
      }
      if (l > 2) {
        // figyelmeztető csíkok a farán
        const g = G();
        g.save();
        g.clip(DR.P(RR(-13, -r * 0.55, 15, r * 1.1, 2)));
        F(RR(-13, -r * 0.55, 15, r * 1.1, 2), brass);
        for (let i = -2; i < 4; i++) F(`M${-13 + i * 7} ${r}l9 ${-r * 2}h3.500l-9 ${r * 2}Z`, OUT);
        g.restore();
        L(RR(-13, -r * 0.55, 15, r * 1.1, 2), 2.2, OUT);
      }
    });
    // tengelycsap és célzókerék
    O(E(5, py, 9.5), '#6f7a90', { w: 3, x: 2, y: 2, h: 0 });
    L(`M5 ${py - 6}v12M-1 ${py}h12`, 2.2, OUT);
    F(E(5, py, 2.8), brass);
  };
  // ---- SÍNÁGYÚ ---- két hosszú sín, köztük izzó energiasáv, tekercsek; hátul áramfejlesztő
  const RLN = [0, 74, 80, 86, 92];
  const rail = (l, a, k) => {
    G2.soft = 1;
    const ac = pc(AC.rail),
      gl = l > 3 ? '#ffa23a' : '#5adcff',
      hull = l === 4 ? '#454c6c' : l === 3 ? '#8590a6' : ac,
      steel = l === 4 ? '#8a93b0' : '#aab4c4',
      brass = '#ffc83a',
      py = -34;
    yoke(l, l === 1 ? '#8f5e32' : '#59627a', 29);
    // áramfejlesztő hátul, kábellel
    body(RR(-49, -31, 25, 30, 4), '#59627a', 'M-33 -34h14v40h-14Z', 'M-46 -28h16v4h-16Z', 3.2);
    for (let i = 0; i < (l > 1 ? 3 : 2); i++) glow(-42 + i * 7.5 + (l > 1 ? 0 : 3), -11, 2.2, gl);
    L('M-45 -20H-28', 2.2, OUT);
    const cb = `M-31 -29Q-28 -46 -12 -40`;
    L(cb, 8, OUT);
    L(cb, 3.8, l > 3 ? brass : '#d8573a');
    aim(4, py, a, k * 12, () => {
      const n = RLN[l],
        h = 9 + l;
      // energiasáv a sínek között
      F(RR(8, -h + 2, n - 12, h * 2 - 4, 2), OUT);
      F(RR(12, -4.2, n - 18, 8.4, 3), gl, 0.55);
      F(RR(12, -2, n - 18, 4, 2), '#f4fdff');
      // a két sín, ferdén levágott orral
      for (const s of [-1, 1]) {
        const y0 = s * (h - 3.5),
          y1 = s * (h + 4.5);
        body(`M4 ${y0}H${n - 6}L${n + (s < 0 ? 6 : 1)} ${y0 + s * 1.5}L${n - 3} ${y1}H4Z`, steel, s > 0 ? `M0 ${y0 + 3}H${n + 9}V${y1 + 6}H0Z` : 0, s < 0 ? `M8 ${y1 + 1.5}H${n - 5}v2.600H8Z` : 0, 3);
      }
      // tekercsek
      const m = l < 3 ? 2 : 3;
      for (let i = 0; i < m; i++) {
        const x = 27 + (i * (n - 45)) / (m - 1);
        body(RR(x - 5, -h - 7.5, 10, h * 2 + 15, 3), l > 3 ? brass : '#4a5166', `M${x + 1} ${-h - 10}h8v${h * 2 + 20}h-8Z`, `M${x - 3.4} ${-h - 5}h2.600v${h * 2 + 9}h-2.600Z`, 3);
        glow(x, 0, 3.4, gl);
      }
      // géptest: szögletes páncéldoboz, kémlelőablak
      const b = 15 + l;
      body(`M-24 ${-b + 5}L-15 ${-b - 2}H9L17 ${-b + 6}V${b - 5}L10 ${b + 1}H-17L-24 ${b - 5}Z`, hull, `M-28 4H22V${b + 8}H-28Z`, `M-14 ${-b + 1.5}H8l3 4H-18Z`, 3.6);
      if (l > 2) O(`M-9 ${-b - 2}l-9 -11h13l6 11Z`, l > 3 ? brass : ac, { w: 2.8, x: 2, y: 2, h: 0 });
      glow(-4, -1, 6.4 + l * 0.4, gl);
      for (const [x, y] of [
        [-17, -b + 7],
        [11, -b + 7],
        [11, b - 6],
        [-17, b - 6]
      ])
        bolt(x, y, 1.6);
      // célzótávcső
      if (l > 1) {
        tube(-3, 18, -b - 9, 4, '#3f465c');
        O(E(18, -b - 9, 2.6, 4.6), gl, { w: 2.2, flat: 1 });
        X(`M6 ${-b - 5}v4`, 3, '#3f465c', 3.4);
      }
    });
  };
  // ---- TESLA ---- karcsú kúp rézgyűrűkkel, a tetején nagy, fénylő gömb gallérral
  const coil = l => ({ h: 41 + l * 5, r: 15 + l * 2 });
  const tesla = l => {
    G2.soft = 1;
    const { h, r } = coil(l),
      ac = pc(AC.tesla),
      cu = l === 4 ? '#ffc83a' : '#e08a3e',
      orb = l < 4 ? '#6cc4ff' : '#a878ff';
    // oldalsó szigetelőoszlopok kis gömbbel, kábellel
    if (l > 1)
      for (const s of l > 2 ? [-1, 1] : [1]) {
        const cbl = `M${s * 36} -22Q${s * 26} -30 ${s * 17} -20`;
        L(cbl, 7, OUT);
        L(cbl, 3, '#d8573a');
        X(`M${s * 39} 2V-14`, 6, '#59627a');
        for (let i = 0; i < 3; i++) body(RR(s * 39 - 9, -7 - i * 7.5, 18, 6.5, 3), '#f1e6d0', `M${s * 39 + 2} ${-9 - i * 7.5}h12v12h-12Z`, 0, 2.6);
        O(E(s * 39, -31, 8), orb, { w: 3, x: 2.4, y: 2.4, h: 0 });
        F(E(s * 39 - 2.6, -33.6, 2.6), '#ffffff');
      }
    disc(35, 13, -3, '#4a5166', 3.2);
    disc(27, 9.5, -8, dk(ac, 0.1), 2.8);
    // mag
    body(`M-19 -7L-9 ${-h}H9L19 -7Q0 4 -19 -7Z`, ac, `M3 ${-h - 4}L8 12H30V${-h - 4}Z`, `M-14 -9L-7 ${-h}H-4L-8 -8Z`, 3.2);
    // rézgyűrűk: elöl ívelt, felül fényes; fölfelé keskenyednek
    const n = 3 + l,
      Y0 = -13,
      Y1 = -h + 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        y = Y0 + (Y1 - Y0) * u,
        w = 23 - u * 10,
        q = 4.6 - u * 0.8;
      body(`M${-w} ${y - q}Q${-w - 4.5} ${y - q} ${-w - 4} ${y}Q${-w - 3} ${y + q * 0.6} ${-w + 2} ${y + q + 0.6}Q0 ${y + q + 5} ${w - 2} ${y + q + 0.6}Q${w + 3} ${y + q * 0.6} ${w + 4} ${y}Q${w + 4.5} ${y - q} ${w} ${y - q}Q0 ${y + 2.4} ${-w} ${y - q}Z`, cu, `M${w * 0.35} ${y - 14}h40v30h-40Z`, `M${-w * 0.86} ${y - q + 1.8}Q${-w * 0.5} ${y + 0.6} ${-w * 0.1} ${y + 0.8}V${y + 3.4}Q${-w * 0.6} ${y + 2.8} ${-w * 0.9} ${y + 1}Z`, 2.8);
    }
    // gallér a gömb alatt
    body(`M-17 ${-h - 4}Q0 ${-h + 2} 17 ${-h - 4}L13 ${-h + 6}Q0 ${-h + 11} -13 ${-h + 6}Z`, l === 4 ? '#ffc83a' : '#8a93a6', `M4 ${-h - 10}h20v24h-20Z`, 0, 3);
    const oy = -h - r * 0.86;
    // karmok a gömb körül
    if (l > 2)
      for (const s of [-1, 1])
        O(`M${s * 9} ${-h + 1}Q${s * (r + 15)} ${-h - r * 0.35} ${s * (r * 0.86)} ${-h - r * 1.95}Q${s * (r + 4)} ${-h - r * 0.7} ${s * 5} ${-h - 3}Z`, l === 4 ? '#ffc83a' : '#8a93a6', { w: 3, x: 3, y: 0, h: 0 });
    // gömb: fényudvar, két árnyalat, csillanás, benne villám
    F(E(0, oy, r * 1.36), orb, 0.4);
    body(E(0, oy, r), orb, `M${-r * 1.2} ${oy + r * 0.25}Q0 ${oy + r * 1.1} ${r * 1.2} ${oy - r * 0.3}V${oy + r * 1.4}H${-r * 1.2}Z`, 0, 3.6);
    F(E(-r * 0.06, oy - r * 0.06, r * 0.62), l < 4 ? '#bfeaff' : '#dcc8ff');
    L(`M${r * 0.12} ${oy - r * 0.62}L${-r * 0.24} ${oy - r * 0.02}L${r * 0.2} ${oy - r * 0.04}L${-r * 0.12} ${oy + r * 0.56}`, 3.4, '#ffffff');
    F(E(-r * 0.42, oy - r * 0.46, r * 0.22, r * 0.16), '#ffffff');
    // villámtábla elöl
    O('M0 -21L14 2H-14Z', '#ffd23e', { w: 3, x: 0, y: 3, h: 0 });
    F('M2 -14L-5 -5H-0.500L-3 1L5 -7.500H0.800L4 -14Z', OUT);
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
  // a billenő tornyok csővége a felső rész rajzában: [tengely x, tengely y, csőhossz, hátrarúgás]
  const TIP = { flame: l => [4, -30, FLN[l], 6], mine: l => [5, -31, MIN[l], 9], rail: l => [4, -34, RLN[l], 12] };
  DR.TIP = TIP;
  const tipAt = (k, l, a, kick) => {
    const [px, py, n, b] = TIP[k](l),
      f = Math.cos(a) < 0 ? -1 : 1,
      t = DR.tilt(a),
      q = n - b * (kick || 0);
    return [f * (px + q * Math.cos(t)), py + q * Math.sin(t)];
  };
  const NTX = {
    tesla: tx,
    // őrláng a tölcsér előtt, lövéskor nagyobb
    flame: (l, a, k, t, on) => {
      const [x, y] = tipAt('flame', l, a, 0);
      if (on) {
        F(E(x, y, 9 + Math.sin(t * 40) * 2), '#ff9a2e');
        F(E(x, y, 5), '#fff6c0');
      } else {
        const f = Math.cos(a) < 0 ? -1 : 1,
          h = 9 + Math.sin(t * 20) * 1.8;
        F(`M${x + f * 1} ${y + 5}Q${x + f * 9} ${y + 3} ${x + f * 5} ${y - h}Q${x - f * 1} ${y - 3} ${x + f * 1} ${y + 5}Z`, '#ff9a2e');
        F(`M${x + f * 2} ${y + 4}Q${x + f * 6} ${y + 2} ${x + f * 4} ${y - h * 0.45}Q${x + f * 1} ${y - 1} ${x + f * 2} ${y + 4}Z`, '#fff1a8');
      }
    },
    // töltés közben felfénylik a sínek vége
    rail: (l, a, k, t) => {
      const ch = Math.max(0, 1 - k * 1.3);
      if (ch < 0.05) return;
      const [x, y] = tipAt('rail', l, a, 0),
        g = G();
      g.save();
      g.globalAlpha *= ch * (0.55 + 0.3 * Math.sin(t * 9));
      F(E(x, y, 7 + ch * 4), l > 3 ? '#ffa23a' : '#5adcff');
      F(E(x, y, 3.6), '#ffffff');
      g.restore();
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
  const BIG = { radar: 1.32, dock: 1.12, cryo: 1.32, sat: 1.2 };
  const NEW = { gun, rocket, tesla, flame, mine, rail };
  // FLAT: ezek oldalnézetben billennek, nem fordulnak körbe (view.js drawTurret)
  DR.FLAT = { gun: 0.4, rocket: 0.4, flame: 0.4, mine: 0.4, rail: 0.4 };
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
        if (NTX[k]) return NTX[k](l, ...r);
        const g = G();
        g.save();
        g.scale(BIG[k], BIG[k]);
        x0(l, ...r);
        g.restore();
      };
  }
  // torkolat és kisülés helye pályaegységben: [x, magasság]
  DR.MUZ = (k, l, a) => {
    if (TIP[k]) {
      const [x, y] = tipAt(k, l, a, 0);
      return [x / 100, -(TOP[k](l) + y) / 100];
    }
    if (k === 'tesla') return [0, (-TOP.tesla(l) + coil(l).h + coil(l).r) / 100];
    const f = Math.cos(a) < 0 ? -1 : 1,
      t = DR.tilt(a),
      n = [0, 62, 66, 66, 74][l];
    return [(f * (9 + n * Math.cos(t))) / 100, (-TOP.gun(l) + 25 - n * Math.sin(t)) / 100];
  };
  // kis ikonok az új felső részekhez: [x, y, méret, szint]
  for (const [k, x, y, z, l] of [
    ['flame', -8, 26, 0.7, 2],
    ['rail', -12, 28, 0.62, 2],
    ['tesla', 0, 38, 0.64, 1]
  ]) {
    const i0 = DR.ICON[k];
    DR.ICON[k] = () => (on() ? at(x, y, () => TT[k](l, k === 'tesla' ? 0 : -0.16, 0, 0.1), 0, z) : i0());
  }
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
