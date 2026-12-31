// ===== TANK, HÁTSÓ TÁBOR, AKNARAKÓ ===== a három legújabb torony rajzai
(function () {
  'use strict';
  const { O, F, L, X, E, at, dk, lt, RR, C, TB, TT, TOP, ICON, MISC, UNIT, LOOK, cyl, box3, ground, foot, pc, headSpr, lamp } = DR,
    OUT = '#2a1712',
    G = () => DR.g;
  const star = (x, y, r, c) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
    }
    O(d + 'Z', c || C.ye, { w: 2, x: 1.5, y: 1.5, h: 1 });
  };
  const flag = (x, y, h, c, t) => {
    const f = Math.sin(t * 4) * 4;
    X(`M${x} ${y}V${y - h}`, 3.2, C.wood, 5);
    O(
      `M${x + 2} ${y - h + 2}Q${x + 14} ${y - h - 5 + f} ${x + 32} ${y - h + 3 + f}L${x + 25} ${y - h + 12 + f}L${x + 33} ${y - h + 22 + f}Q${x + 14} ${y - h + 14 + f} ${x + 2} ${y - h + 21}Z`,
      c,
      { w: 2.8, x: 4, y: 4 }
    );
  };
  const mineT = (x, y, s, c) => at(x, y, () => MISC.mine(0, c), 0, s || 0.8),
    tire = (x, y, r) => {
      O(E(x, y, r), '#3b3438', { w: 2.4, x: 2, y: 2, h: 1 });
      O(E(x, y, r * 0.45), '#a89c90', { w: 1.6, flat: 1 });
    },
    drum = (x, y, c) =>
      at(x, y, () => {
        O('M-9 -24V-2Q0 4 9 -2V-24Z', c, { w: 2.6, x: 5, y: 0, h: 1.5 });
        O(E(0, -24, 9, 3.5), lt(c, 0.25), { w: 2.2, h: 0 });
        L('M-9 -15Q0 -11 9 -15', 1.7, dk(c, 0.45));
      });
  MISC.mine = (z, c) => {
    F(E(2, 3, 19, 8), OUT, 0.3);
    O('M-17 -3V2Q0 12 17 2V-3Z', dk(c || '#6b7a3a', 0.2), { w: 2.8, x: 5, y: 0 });
    O(E(0, -3, 17, 7.5), c || '#8a9a4a', { w: 2.4, x: -2, y: -2, h: 1 });
    L(E(0, -3, 11, 4.5), 1.5, dk(c || '#8a9a4a', 0.4));
    for (const x of [-9, 0, 9]) X(`M${x} ${x ? -5 : -7}v-4`, 1.8, C.std, 2.6);
    O(E(0, -5, 4.5, 2.8), z ? '#ff5a3a' : '#7d2430', { w: 1.7, flat: 1 });
    if (z) F(E(0, -5, 9, 5), '#ff5a3a', 0.35);
  };
  // ---- TANK: javítóhangár ----
  TOP.tank = () => 0;
  TT.tank = () => {};
  TB.tank = (l, p) => {
    const t = (p && p.t) || 0,
      H = 46 + l * 7,
      w = 68,
      c = pc(['', '#b98a4e', '#8a9a5a', C.con, '#6d8290'][l]),
      r = DR.dk(pc(['', '#7f9b35', '#5d7426', '#7d5a34', '#38474f'][l]), 0.05);
    ground();
    F(E(8, 10, 88, 28), OUT, 0.28);
    O(`M${-w} 13L${-w + 4} ${-H}H${w - 4}L${w} 13Q0 29 ${-w} 13Z`, c, { x: 18, y: 4, h: 3 });
    for (const [x, y] of [
      [-62, -H + 12],
      [-60, -14],
      [50, -H + 16],
      [52, -8]
    ])
      L(`M${x} ${y}h9v6h-9Z`, 1.7, dk(c, 0.42));
    if (l === 1) for (let y = -H + 12; y < 8; y += 12) L(`M${-w + 3} ${y}H-47M47 ${y}H${w - 3}`, 1.7, dk(c, 0.4));
    O(`M-45 22V${-H + 18}H45V22Q0 27 -45 22Z`, '#2b2126', { w: 3, flat: 1 });
    F(`M-45 22L-26 ${-H + 20}H26L45 22Q0 27 -45 22Z`, '#ffb85a', 0.2);
    for (const x of [-34, 22]) L(`M${x} ${-H + 32}h14M${x} ${-H + 42}h14`, 2, '#6b5230');
    O(E(0, 14, 18, 5), '#1c1418', { w: 0, flat: 1 });
    F(E(-4, 13, 7, 2), '#5a4a78', 0.6);
    X(`M0 ${-H + 18}V${-H + 34}`, 2, C.std, 2.6);
    O(`M-6 ${-H + 34}h12q-1 10 -6 11q-3 0 -3 -4`, C.ye, { w: 2, flat: 1 });
    O(RR(-49, -H + 10, 98, 13, 2), C.st, { w: 2.8, x: 3, y: 4 });
    for (let i = 0; i < 7; i++) F(`M${-44 + i * 14} ${-H + 21}l6 -9h6l-6 9Z`, OUT, 0.8);
    O(
      `M${-w - 7} ${-H + 4}L${-w + 6} ${-H - 24}Q0 ${-H - 38} ${w - 6} ${-H - 24}L${w + 7} ${-H + 4}Q0 ${-H + 14} ${-w - 7} ${-H + 4}Z`,
      r,
      { x: 12, y: 7, h: 3 }
    );
    for (let i = -3; i < 4; i++) L(`M${i * 17} ${-H - 32 + Math.abs(i) * 2}L${i * 20} ${-H + 9 - Math.abs(i)}`, 2, dk(r, 0.38));
    L(`M-50 ${-H - 22}Q-20 ${-H - 32} 14 ${-H - 32}`, 2.4, lt(r, 0.5));
    at(0, -H - 10, () => {
      O(RR(-25, -13, 50, 23, 4), '#fff3d8', { w: 2.6, x: 4, y: 3 });
      F('M-16 5q-4 -4 0 -7h27q5 3 1 7ZM-9 -3l2 -5h11l3 5ZM5 -7l13 -2v2.500l-13 2Z', OUT);
    });
    if (l > 1) {
      lamp(-54, -H + 22, 11, C.ye);
      lamp(54, -H + 22, 11, C.ye);
    }
    tire(-74, 20, 11);
    tire(-62, 26, 10);
    if (l > 1) tire(-70, 5, 10);
    drum(72, 26, C.red);
    if (l > 1) drum(86, 20, '#4f7f9a');
    if (l > 2) {
      X(`M-46 ${-H - 22}V${-H - 58}`, 3, C.std, 4);
      O(E(-46, -H - 60, 5), (t * 2) % 1.571 > 0.8 ? '#ff6a4a' : C.red, { w: 2.4, h: 1 });
      O(RR(20, -H - 46, 24, 16, 3), C.std, { w: 2.6, x: 4, y: 3 });
      L(`M25 ${-H - 41}h14M25 ${-H - 36}h14`, 1.7, OUT);
    }
    if (l > 3) {
      L(`M${-w - 6} ${-H + 5}Q0 ${-H + 15} ${w + 6} ${-H + 5}`, 4, C.or);
      for (const x of [-58, 58]) O(`M${x - 8} 18V-8L${x} -16L${x + 8} -8V18Q${x} 22 ${x - 8} 18Z`, C.st, { w: 2.6, x: 4, y: 2 });
    }
    flag(40, -H - 26, 42, C.bl, t);
  };
  // ---- HÁTSÓ TÁBOR: sátrak, tábortűz, sorban álló önkéntesek ----
  TOP.rear = () => 0;
  TT.rear = () => {};
  const tent = (x, y, s, c, mk) =>
    at(
      x,
      y,
      () => {
        F(E(6, 4, 50, 13), OUT, 0.26);
        O('M-44 4L-8 -48L34 -54L52 -2Q14 12 -44 4Z', dk(c, 0.1), { flat: 1, w: 3 });
        O('M-8 -48L34 -54L52 -2L14 9Z', lt(c, 0.1), { w: 3, x: 8, y: 6 });
        O('M-44 4L-8 -48L14 9Q-14 11 -44 4Z', c, { w: 3, x: 6, y: 5 });
        O('M-24 7L-9 -32L2 9Q-10 11 -24 7Z', '#2f2620', { w: 2.2, flat: 1 });
        O('M-9 -32L2 9L8 9L-5 -38Z', lt(c, 0.3), { w: 1.9, flat: 1 });
        L('M-44 4l-9 5M52 -2l10 4M-8 -48l-2 -6', 2.2, OUT);
        L('M8 -49L26 -1M20 -51L38 -3', 1.6, dk(c, 0.35));
        if (mk === 'cross') {
          O(E(26, -26, 10), '#fff3d8', { w: 1.9, x: 2, y: 2, h: 1 });
          F('M23.500 -33h5v4.500h4.500v5h-4.500v4.500h-5v-4.500h-4.500v-5h4.500Z', C.red);
        } else if (mk) star(26, -26, 9, '#fff3d8');
      },
      0,
      s
    );
  TB.rear = (l, p) => {
    const t = (p && p.t) || 0,
      c = pc(['', '#8f9a58', '#7f9b35', '#6f8a30', '#5b7280'][l]);
    ground();
    F(E(6, 8, 84, 26), OUT, 0.2);
    if (l > 1) tent(40, -10, 0.86, lt(c, 0.1), l > 2 ? 'cross' : 0);
    flag(l > 1 ? 14 : 46, l > 1 ? -20 : -14, 72 + l * 5, l > 3 ? C.or : C.bl, t);
    tent(l > 1 ? -28 : -4, l > 1 ? -2 : 2, l > 3 ? 1.26 : l > 1 ? 1.05 : 1.15, c, 1);
    if (l > 3) {
      X('M-76 -4V-62', 2.6, C.std, 3.6);
      O(E(-76, -64, 5), C.red, { w: 2.4, h: 1 });
      L('M-76 -50h9M-76 -42h12', 2.2, C.st);
    }
    at(-70, 24, () => {
      O(RR(-13, -15, 26, 16, 2), '#a86f36', { w: 2.6, x: 4, y: 3 });
      L('M-11 -10H11M-9 -13L9 -1', 1.7, dk('#a86f36', 0.45));
    });
    at(46, 28, () => {
      for (const x of [-11, 11]) O(E(x, 0, 5, 3.5), '#a9aba0', { w: 1.7, h: 0.8 });
      X('M-9 1L8 -5M9 1L-8 -5', 4, C.wood, 3);
      const f = Math.sin(t * 4) * 2;
      O(`M-7 -3Q-9 -12 ${-2 + f} -15Q${1 - f} -22 4 -26Q9 -14 7 -3Z`, '#ff7a2e', { w: 2, x: 2, y: 1 });
      F(`M-3 -3Q-4 -10 ${1 + f * 0.4} -14Q5 -8 3 -3Z`, '#ffe25a');
    });
    const Q = [
      [-34, 30],
      [-12, 33],
      [10, 31]
    ];
    for (let i = 0; i < Math.min(3, l); i++) {
      const k = ['gi', 'gi_1', 'gi_2'][i];
      G().save();
      G().translate(Q[i][0], Q[i][1]);
      G().scale(0.46, 0.46);
      DR.man(l > 3 ? k.replace('gi', 'gi4') : k, { t: 1 + t * 0.5 + i });
      G().restore();
    }
  };
  // ---- AKNARAKÓ ----
  TOP.mine = l => -26 - l * 3;
  TB.mine = l => {
    DR.towerBase(l, '#8a7a4a');
    at(-76, 34, () => {
      O(RR(-17, -19, 34, 20, 2), '#7a5a34', { w: 2.6, x: 4, y: 3 });
      L('M-15 -12H15M-15 -5H15', 1.7, dk('#7a5a34', 0.45));
    });
    mineT(-82, 14, 0.7);
    mineT(-69, 13, 0.7);
    if (l > 1) {
      mineT(74, 33, 0.85);
      mineT(82, 26, 0.85);
    }
    if (l > 2) mineT(78, 24, 0.85);
    at(56, 39, () => {
      X('M0 0V-18', 2.6, C.wood, 3);
      O('M0 -34l12 17h-24Z', C.ye, { w: 2, x: 2, y: 2, h: 1 });
      F(E(0, -23, 2.6) + 'M-2 -20h4v2h-4Z', OUT);
    });
  };
  TT.mine = (l, a, k, t) => {
    const g = G(),
      s0 = pc(l > 3 ? '#5b7280' : '#8a9a4a'),
      n = [0, 1, 2, 2, 3][l];
    cyl(20, 8, 4, 10, C.dk);
    g.translate(0, -17);
    g.scale(1.1, 1.1);
    const S = Math.sin(a),
      q = 0.55,
      tubes = pr => {
        for (let i = 0; i < n; i++) {
          const y = (i - (n - 1) / 2) * 13,
            p = pr(8, y, 2),
            e = pr(34 - k * 7, y, 2);
          L(`M${p}L${e}`, 17, OUT);
          L(`M${p}L${e}`, 11, C.std);
          const m = pr(29 - k * 7, y, 2);
          L(`M${m}L${e}`, 19, OUT);
          L(`M${m}L${e}`, 12, l > 2 ? C.or : C.st);
          O(E(e[0], e[1], 5), '#1c1418', { w: 1, flat: 1 });
        }
      };
    const hd = () =>
      at(-Math.cos(a) * 25, -S * 12 - 9, () => {
        g.save();
        g.beginPath();
        g.rect(-30, -60, 60, 62);
        g.clip();
        O('M-13 6Q-13 -7 -5 -8H6Q14 -7 13 6Z', '#c8782a', { w: 2.4, x: 3, y: 2 });
        g.scale(Math.cos(a) < 0 ? -0.54 : 0.54, 0.54);
        g.drawImage(headSpr('mineg'), -46, -66, 100, 100);
        g.restore();
      });
    if (S >= -0.05) hd();
    const pr0 = (x, y, z) => {
      const X1 = x * Math.cos(q) - z * Math.sin(q),
        Z1 = x * Math.sin(q) + z * Math.cos(q);
      return [X1 * Math.cos(a) - y * S, (X1 * S + y * Math.cos(a)) * 0.6 - Z1 * 0.8];
    };
    if (S < -0.05) tubes(pr0);
    const pr = box3(a, q, [-20, 14, -10 - n * 5, 10 + n * 5, -11, 11], s0);
    if (S >= -0.05) tubes(pr);
    const m = pr(3, 0, 13);
    mineT(m[0], m[1], 0.8, l > 2 ? '#d8703a' : 0);
    if (l > 1) mineT(m[0], m[1] - 7, 0.8, l > 2 ? '#d8703a' : 0);
    if (S < -0.05) hd();
  };
  LOOK.mineg = { body: '#e08a2a', pants: '#5a4630', helm: '#ffc928', gun: 'none', skin: '#8a5a34', gog2: C.cy, tash: '#2f2018' };
  LOOK.smed = { ...LOOK.medic, body: '#8aa040', pants: C.old, helm: '#efe6d2', bad: 0, glass: 1, vest: '#efe6d2' };
  LOOK.roham = { ...LOOK.gi4, big: 1.12, gun: 'shotgun', helm: '#3f525e', visor: 0, bando: 1, pad: C.or, camo: ['#2f3c44', '#7f97a4'] };
  for (const k of ['smed', 'roham']) UNIT[k] = p => DR.man(k, p);
  ICON.tank = () => at(-4, 20, () => DR.tankDraw(DR.TANKS.t2, { w: 0, t: 1 }), 0, 0.4);
  ICON.rear = () => at(-2, 20, () => tent(0, 0, 1, '#7f9b35', 1), 0, 0.74);
  ICON.mine = () => at(0, 8, () => MISC.mine(1), 0, 1.7);
})();
