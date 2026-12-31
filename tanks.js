// ===== HARCKOCSIK ===== részletes tankrajzok. A TANKS táblában egy sor egy tank: szín, méret, torony, kiegészítők.
(function () {
  'use strict';
  const { O, F, L, X, E, at, mix, dk, lt, RR, Q, C } = DR,
    OUT = '#2a1712',
    TAU = Math.PI * 2,
    P = d => new Path2D(d),
    G = () => DR.g;
  // W: félhossz, H: lánctalp magassága, hh: páncéltest magassága, tw/th: torony fél szélessége és magassága, bl: cső hossza, bw: vastagsága
  const TANKS = {
    t1: {
      c: '#7f9b35',
      c2: '#5d7426',
      W: 58,
      H: 27,
      hh: 15,
      tx: -4,
      tw: 30,
      th: 27,
      bl: 44,
      bw: 7.5,
      kind: 'round',
      wheels: 4,
      crew: 1,
      star: 1
    },
    t2: {
      c: '#7f9b35',
      c2: '#5d7426',
      W: 74,
      H: 31,
      hh: 17,
      tx: -6,
      tw: 38,
      th: 31,
      bl: 62,
      bw: 9,
      kind: 'round',
      wheels: 5,
      crew: 1,
      star: 1,
      skirt: 4,
      brake: 1,
      stow: 1,
      smoke: 1
    },
    t3: {
      c: '#6f8a30',
      c2: '#4f6622',
      W: 86,
      H: 35,
      hh: 19,
      tx: -8,
      tw: 48,
      th: 33,
      bl: 70,
      bw: 12,
      kind: 'ang',
      wheels: 6,
      crew: 1,
      star: 1,
      skirt: 5,
      brake: 1,
      stow: 1,
      smoke: 1,
      era: 1,
      mg: 1
    },
    t4: {
      c: '#5b7280',
      c2: '#38474f',
      W: 100,
      H: 41,
      hh: 22,
      tx: -10,
      tw: 58,
      th: 38,
      bl: 76,
      bw: 12,
      kind: 'ang',
      wheels: 7,
      crew: 1,
      star: 1,
      skirt: 6,
      brake: 1,
      stow: 1,
      smoke: 1,
      era: 1,
      mg: 1,
      twin: 1,
      trim: '#f07a1e',
      light: 1
    },
    foe: {
      c: '#c23a34',
      c2: '#7d2430',
      W: 84,
      H: 34,
      hh: 19,
      tx: -8,
      tw: 47,
      th: 38,
      bl: 62,
      bw: 11,
      kind: 'round',
      wheels: 6,
      crew: 2,
      shark: 1,
      skirt: 5,
      brake: 1,
      stow: 1,
      mg: 1,
      bad: 1
    },
    apc: {
      c: '#8f8a6a',
      c2: '#5f5c42',
      W: 80,
      H: 27,
      hh: 32,
      tx: -20,
      tw: 21,
      th: 19,
      bl: 34,
      bw: 5,
      kind: 'ang',
      wheels: 4,
      tires: 1,
      win: 1,
      crew: 0,
      bad: 1
    }
  };
  // lánctalp: futó tagok, meghajtó fogaskerék, futógörgők csavarokkal
  function track(W, H, a, n, far) {
    const e = H * 0.46,
      d = `M${-W + e} ${-H}H${W - e}Q${W} ${-H} ${W} ${-H * 0.62}Q${W - 1} ${-H * 0.36} ${W - e * 1.1} 0H${-W + e * 1.1}Q${-W + 1} ${-H * 0.36} ${-W} ${-H * 0.62}Q${-W} ${-H} ${-W + e} ${-H}Z`,
      g = G(),
      p = P(d);
    O(d, far ? '#2f282e' : '#4a4248', { x: 5, y: 6, w: 3.4, h: far ? 0 : 1.5 });
    if (far) return;
    g.save();
    g.clip(p);
    g.lineCap = 'butt';
    g.lineWidth = 13;
    g.strokeStyle = '#6d636b';
    g.stroke(p);
    g.setLineDash([7.5, 3.5]);
    g.lineDashOffset = -a * 3.5014;
    g.strokeStyle = '#9a8f97';
    g.stroke(p);
    g.lineWidth = 5;
    g.strokeStyle = '#5a5058';
    g.stroke(p);
    g.setLineDash([]);
    g.restore();
    g.save();
    g.setLineDash([3.5, 7.5]);
    g.lineDashOffset = -a * 3.5014 - 7.5;
    g.lineCap = 'butt';
    g.lineWidth = 5.5;
    g.strokeStyle = OUT;
    g.stroke(p);
    g.restore();
    const wh = (x, y, r, c, gear) => {
      if (gear) for (let i = 0; i < 9; i++) at(x, y, () => F(RR(-1.8, -r - 2.6, 3.6, 5, 1), OUT), a + (i * TAU) / 9);
      O(E(x, y, r), '#3b3438', { w: 2.2, x: 2, y: 2, h: 1 });
      O(E(x, y, r * 0.72), c, { w: 1.8, x: 2, y: 2.5, h: 1.2 });
      O(E(x, y, r * 0.3), dk(c, 0.2), { w: 1.4, x: 1, y: 1, h: 0.8 });
      for (let i = 0; i < 5; i++) {
        const q = a + (i * TAU) / 5;
        F(E(x + Math.cos(q) * r * 0.52, y + Math.sin(q) * r * 0.52, Math.max(0.9, r * 0.09)), OUT);
      }
    };
    const c = '#b0a596',
      r = Math.min(H * 0.33, ((W * 2 - H * 1.9) / n / 2) * 1.08);
    for (let i = 0; i < n - 1; i++) F(E(-W + H * 1.05 + (i * (W * 2 - H * 2.1)) / Math.max(1, n - 2), -H + 8, 3.2), OUT);
    for (let i = 0; i < n; i++) wh(-W + H * 0.98 + (i * (W * 2 - H * 1.96)) / (n - 1), -r - 4, r, c);
    wh(-W + H * 0.44, -H * 0.57, H * 0.3, '#8d98a3', 1);
    wh(W - H * 0.44, -H * 0.57, H * 0.3, '#8d98a3', 0);
  }
  // gumikerekek (csapatszállító): mintázott abroncs, felni csavarokkal
  function tires(W, H, a, n, far) {
    const r = H * 0.62;
    for (let i = 0; i < n; i++) {
      const x = -W + r + 6 + (i * (W * 2 - r * 2 - 12)) / (n - 1),
        y = -r + 1;
      O(E(x, y, r), far ? '#241e24' : '#3b3438', { w: 3, x: 3, y: 4, h: far ? 0 : 1.5 });
      if (far) continue;
      for (let j = 0; j < 12; j++) at(x, y, () => L(`M0 ${-r}v3.500`, 2.2, '#6a5f66'), a + (j * TAU) / 12);
      O(E(x, y, r * 0.6), '#b0a596', { w: 2.2, x: 2, y: 3, h: 1.3 });
      O(E(x, y, r * 0.26), '#7d7466', { w: 1.6, x: 1, y: 1, h: 0.8 });
      for (let j = 0; j < 6; j++) {
        const q = a + (j * TAU) / 6;
        F(E(x + Math.cos(q) * r * 0.43, y + Math.sin(q) * r * 0.43, 1.5), OUT);
      }
    }
  }
  function crew(o, t) {
    // parancsnok a búvónyílásban
    if (o.bad) {
      O(E(0, -5, 9, 8.5), C.skin, { w: 2.4, x: 2, y: 2 });
      O('M-8 -3Q0 1 9 -3Q9 5 0 5Q-8 4 -8 -3Z', '#3a2c34', { w: 1.8, x: 2, y: 2, h: 1 });
      O('M-12 9Q-13 0 -5 -1H6Q14 0 13 9Z', '#7d2430', { w: 2.4, x: 3, y: 2 });
      O('M-11 -6Q-11 -18 0 -18Q12 -18 12 -7Q0 -11 -11 -6Z', '#4a3a42', { w: 2.4, x: 3, y: 3 });
      L('M-4 -17Q-3 -12 -4 -8M4 -17Q5 -12 4 -8', 1.3, '#2a1f26');
      O(E(-9, -5, 3.4, 4), C.dk, { w: 1.6, x: 1, y: 1, h: 0.8 });
      O('M-2 -10H11V-5H0Z', C.dk, { w: 1.6, flat: 1 });
      F('M1 -9h4v2.500h-4ZM7 -9h3v2.500h-3Z', '#ffb02e');
      return;
    }
    O('M-11 6Q-12 -2 -4 -3H6Q13 -2 12 6Z', '#6f8a30', { w: 2.4, x: 3, y: 2 });
    O(E(1, -9, 9, 8.5), C.skin, { w: 2.4, x: 2, y: 2 });
    if (t % 3.1 > 2.97) L('M3 -8h3M8 -8h3', 1.6, OUT);
    else F(E(4.5, -8.5, 1.7, 2.2) + E(9, -8.5, 1.5, 2.1), OUT);
    L('M4 -4q3 1.500 5 -.5', 1.5, OUT);
    O('M-10 -9Q-11 -21 1 -21Q13 -21 12 -10Q1 -14 -10 -9Z', '#8a6a3a', { w: 2.4, x: 3, y: 3 });
    L('M-4 -20Q-3 -15 -4 -11M2 -21Q3 -16 2 -13M8 -20Q8 -15 7 -13', 1.3, '#5a4222');
    O('M-7 -17H11Q13 -11 8 -11H-3Q-8 -12 -7 -17Z', C.dk, { w: 1.6, flat: 1 });
    F(E(-1, -14, 3, 1.9) + E(7, -14, 3, 1.9), '#8fdcf4');
    O(E(-8, -8, 3.4, 4), C.dk, { w: 1.6, x: 1, y: 1, h: 0.8 });
    L('M-7 -4Q-2 0 4 -2.500', 1.5, OUT);
  }
  const bolts = (a, c) => {
    for (const [x, y] of a) {
      F(E(x, y, 1.9), dk(c, 0.55));
      F(E(x - 0.5, y - 0.5, 0.8), lt(c, 0.5));
    }
  };
  function tankDraw(o, p) {
    const g = G(),
      a = p.w || 0,
      t = p.t || 0,
      b = Math.sin(a) * 1.1,
      A = p.a ? Math.max(0, 1 - p.a * 2.5) : 0,
      { W, H, hh, c, c2, tx, tw, th, bl, bw } = o,
      y0 = -H,
      yt = y0 - hh,
      top = 11,
      tr = o.trim;
    at(9, -9, () => (o.tires ? tires : track)(W * 0.97, H * 0.9, a, o.wheels, 1));
    at(-A * 4, b, () => {
      // alsó páncéltest a két lánctalp között
      O(`M${-W + 6} ${y0 * 0.3}L${-W - 2} ${y0}H${W + 4}L${W - 8} ${y0 * 0.3}Z`, dk(c2, 0.35), { w: 3, flat: 1 });
    });
    (o.tires ? tires : track)(W, H, a, o.wheels);
    at(-A * 4, b, () => {
      // kipufogó, hátsó láda, kanna
      X(`M${-W - 3} ${y0 - 3}h-9`, 6, '#6a5a50', 5);
      F(E(-W - 12, y0 - 3, 2, 3), OUT);
      const pf = (t * 0.7) % 1;
      for (let i = 0; i < 2; i++) {
        const k = (pf + i * 0.5) % 1;
        F(E(-W - 16 - k * 13, y0 - 5 - k * 9, 3 + k * 5), '#8a8078', (1 - k) * 0.4);
      }
      // test: oldal, felső lap, ferde homlokpáncél
      const s1 = W * 0.52,
        s2 = W * 0.57 + 8,
        back = `M${-W + 4} ${yt}L${-W + 15} ${yt - top}H${s2}L${s1} ${yt}Z`,
        side = `M${-W - 6} ${y0 + 3}L${-W + 4} ${yt}H${s1}L${W + 7} ${y0 - 3}L${W + 3} ${y0 + 5}H${-W - 2}Z`,
        front = `M${s1} ${yt}L${s2} ${yt - top}L${W + 16} ${y0 - 12}L${W + 7} ${y0 - 3}Z`;
      O(back, lt(c, 0.24), { w: 3, x: 4, y: 3, s: 0.16 });
      O(front, lt(c, 0.1), { w: 3, x: 3, y: 4 });
      O(side, c, { w: 3, x: 5, y: 6 });
      g.save();
      g.clip(P(side));
      F(`M${-W} ${y0 + 6}q8 -14 20 -9t18 5q12 -13 26 -5t24 4q14 -10 26 -4t30 5v14h${-W * 2}Z`, '#8a5f34', 0.55);
      F(`M${-W * 0.5} ${yt - 2}l16 0l-7 14l-14 5l-5 -9ZM${W * 0.1} ${yt}l20 0l8 10l-15 6l-10 -7Z`, c2, 0.55);
      g.restore();
      // motorrács, felső lap részletei
      for (let i = 0; i < 4; i++) {
        L(`M${-W + 15 + i * 6} ${yt - 2}l7 -7`, 2.6, OUT);
        L(`M${-W + 16 + i * 6} ${yt - 3}l5 -5`, 1, lt(c, 0.5));
      }
      L(`M${-W + 44} ${yt - 1}l8 -9`, 1.5, dk(c, 0.4));
      L(`M${s1 - 13} ${yt - 1}l9 -9`, 1.5, dk(c, 0.4));
      if (!o.trim) O(E(s1 - 10 + 12, yt - 6, 6, 2.8), dk(c, 0.1), { w: 1.8, x: 1, y: 1, h: 0.8 });
      if (o.win) {
        for (let i = 0; i < 4; i++) {
          const x = -W + 16 + i * 24,
            y = yt + 6;
          O(RR(x, y, 17, 11, 2.5), i === 1 ? '#ffb02e' : '#2f2a2a', { w: 2.2, flat: 1 });
          if (i !== 1) {
            F(E(x + 8, y + 6.5, 4.6), C.skin);
            F(`M${x + 3} ${y + 4}q5 -6 10 0v1h-10Z`, '#c23a34');
            L(`M${x + 5} ${y + 5.5}l3 1M${x + 12} ${y + 5.5}l-3 1`, 1.3, OUT);
          }
          L(`M${x + 1} ${y - 3}h15`, 2, lt(c, 0.3));
        }
        const x = W * 0.18;
        O(RR(x, yt + 5, 19, 23, 2), dk(c, 0.12), { w: 2.2, x: 2, y: 3, h: 1.2 });
        L(`M${x + 4} ${yt + 16}h4`, 2, OUT);
        F(`M${x + 10} ${yt + 8}l1.600 3.500h3.700l-3 2.200l1.100 3.700l-3.400 -2.200l-3.400 2.200l1.100 -3.700l-3 -2.200h3.700Z`, C.red);
        O(`M${s1 - 6} ${yt + 4}h8l12 13h-20Z`, '#8fdcf4', { w: 2.2, x: 2, y: 3 });
        L(`M${s1 - 2} ${yt + 7}l5 6`, 1.5, '#fff');
      }
      // homlokpáncél: tartalék lánctagok, lámpa ráccsal, vonóhorog
      const fx = (s1 + s2) / 2 + 10,
        fy = yt + 2;
      for (let i = 0; i < (o.W > 70 ? 3 : 2); i++)
        O(`M${fx + i * 8} ${fy + i * 4.5 - 6}l6 3l-5 6l-6 -3Z`, '#6d636b', { w: 1.8, x: 1, y: 1, h: 0.8 });
      const lx = W + 6,
        ly = y0 - 15;
      O(RR(lx - 5, ly - 7, 11, 11, 3), C.dk, { w: 2.2, x: 2, y: 2 });
      O(E(lx + 2, ly - 1.5, 4.2, 4.8), '#fff3b0', { w: 1.6, flat: 1 });
      L(`M${lx - 6} ${ly + 5}v-14h13`, 1.7, OUT);
      O(E(W + 5, y0 + 4, 4, 4), 'transparent', { w: 0, flat: 1 });
      L(E(W + 6, y0 + 5, 3.6, 4.4), 4.6, OUT);
      L(E(W + 6, y0 + 5, 3.6, 4.4), 2, C.st);
      // sárvédő, vontatókötél, ásó
      O(`M${-W - 9} ${y0 + 1}L${-W - 5} ${y0 - 5}H${W + 5}L${W + 11} ${y0 + 2}L${W + 7} ${y0 + 5}H${-W - 7}Z`, dk(c, 0.1), {
        w: 2.6,
        x: 2,
        y: 3,
        h: 1.5
      });
      if (tr) L(`M${-W - 4} ${y0 - 1}H${W + 4}`, 2, tr);
      const cx = -W * 0.55,
        cw = W * 0.75;
      if (!o.win) L(`M${cx} ${yt + 6}q${cw * 0.5} 9 ${cw} 1`, 4.4, OUT);
      if (!o.win) L(`M${cx} ${yt + 6}q${cw * 0.5} 9 ${cw} 1`, 2, '#b9b0a0');
      if (!o.win) for (const x of [cx, cx + cw]) L(E(x, yt + (x === cx ? 6 : 7), 2.6), 2, OUT);
      if (W > 60 && !o.win) {
        X(`M${W * 0.28} ${yt + 13}h${W * 0.26}`, 2.4, C.wood, 3);
        O(`M${W * 0.54} ${yt + 9}h9q3 4 0 8h-9Z`, C.st, { w: 1.8, x: 1, y: 2, h: 0.8 });
      }
      bolts(
        [
          [-W + 9, yt + 5],
          [-W + 6, yt + 12],
          [s1 - 5, yt + 5],
          [s1 + 9, yt + 10],
          [W - 8, y0 - 8],
          [-W * 0.3, yt + 4],
          [W * 0.15, yt + 4]
        ],
        c
      );
      L(`M${-W + 7} ${yt + 1.5}H${s1 - 3}`, 1.6, lt(c, 0.5));
      // kötényezés: külön lemezek, csavarokkal, sárral
      if (o.skirt) {
        const n = o.skirt,
          w = (W * 2 - 14) / n,
          h = H * 0.4;
        for (let i = 0; i < n; i++) {
          const x = -W + 7 + i * w,
            q = i % 3 === 1 ? 0.1 : 0,
            sk = `M${x} ${y0 + 5}h${w - 1.5}l${i === n - 1 ? -5 : 0} ${h}h${-(w - 1.5) + (i === 0 ? 5 : 0) + (i === n - 1 ? 5 : 0)}Z`;
          O(sk, q ? dk(c, q) : i % 3 ? c : lt(c, 0.06), { w: 2.4, x: 2, y: 3, h: 1.4 });
          bolts(
            [
              [x + 4, y0 + 9],
              [x + w - 6, y0 + 9]
            ],
            c
          );
          g.save();
          g.clip(P(sk));
          F(`M${x - 2} ${y0 + 5 + h}v-4q${w * 0.25} -6 ${w * 0.5} -2t${w * 0.6} -2v9Z`, '#8a5f34', 0.6);
          g.restore();
        }
        if (!o.bad) {
          const k = 1,
            x = -W + 7 + k * w;
          G().save();
          G().font = '700 9px Barlow, sans-serif';
          G().fillStyle = '#f3ecd8';
          G().textAlign = 'center';
          G().fillText({ t2: '07', t3: '12', t4: '01' }[o.id] || '', x + w * 0.5, y0 + 5 + h * 0.72);
          G().restore();
        }
      }
      // ---- torony ----
      const ty = yt - 5;
      F(E(tx + 3, ty + 1, tw * 0.92, 8), OUT, 0.35);
      O(E(tx, ty, tw * 0.74, 7.5), C.dk, { w: 2.6, x: 0, y: -2, h: 0 });
      const bx0 = tx + tw * 0.72,
        by = ty - th * 0.46,
        up = -0.075,
        rec = A * 11;
      // tárolókosár hátul: ponyva, láda
      if (o.stow) {
        const x = tx - tw - 13,
          y = ty - th * 0.55;
        O(RR(x + 1, y - 11, 18, 9, 4), '#a08a5a', { w: 2.2, x: 2, y: 3 });
        L(`M${x + 6} ${y - 11}v9M${x + 13} ${y - 11}v9`, 1.5, '#5a4628');
        O(RR(x + 2, y - 4, 15, 12, 2), '#6b5230', { w: 2.2, x: 2, y: 2 });
        L(`M${x - 1} ${y - 6}v16h20M${x - 1} ${y + 2}h20`, 1.9, OUT);
      }
      // cső: köpeny, füstelszívó, csőszájfék; ikercső a 4. fokozaton
      const gun = dy =>
        at(
          bx0,
          by + dy,
          () => {
            const x1 = bl - rec;
            X(`M${-4 - rec * 0.4} 0H${x1}`, bw, dk(c, 0.06) === c ? C.st : mix(C.st, c, 0.25), 6.4);
            L(`M2 ${-bw * 0.24}H${x1 - 2}`, bw * 0.2, '#ffffff', 0);
            L(`M4 ${-bw * 0.26}H${x1 - 3}`, Math.max(1.4, bw * 0.2), lt(C.st, 0.55));
            O(RR(bl * 0.36 - rec, -bw * 0.82, bl * 0.2, bw * 1.64, 3), c, { w: 2.4, x: 1, y: 3, h: 1.3 });
            L(`M${bl * 0.2 - rec} ${-bw * 0.5}v${bw}`, 1.6, OUT);
            if (o.brake) {
              O(RR(x1 - 6, -bw * 0.92, 15, bw * 1.84, 2.5), C.std, { w: 2.6, x: 2, y: 3, h: 1.4 });
              L(`M${x1 - 1} ${-bw * 0.5}v${bw}M${x1 + 4} ${-bw * 0.5}v${bw}`, 1.9, OUT);
              if (tr) L(`M${x1 - 9} ${-bw * 0.6}v${bw * 1.2}`, 3, tr);
            } else {
              O(RR(x1 - 3, -bw * 0.72, 7, bw * 1.44, 2), C.std, { w: 2.2, x: 1, y: 2, h: 1 });
            }
          },
          up
        );
      if (o.twin) gun(-bw * 1.15);
      // toronytest
      const R = tw,
        body =
          o.kind === 'round'
            ? `M${tx - R} ${ty}Q${tx - R - 3} ${ty - th * 0.72} ${tx - R * 0.52} ${ty - th * 0.9}H${tx + R * 0.42}Q${tx + R * 0.98} ${ty - th * 0.72} ${tx + R} ${ty}Q${tx} ${ty + 6} ${tx - R} ${ty}Z`
            : `M${tx - R - 2} ${ty - 3}L${tx - R * 0.92} ${ty - th * 0.82}L${tx - R * 0.55} ${ty - th * 0.94}H${tx + R * 0.45}L${tx + R * 1.08} ${ty - th * 0.42}L${tx + R * 0.86} ${ty + 1}Q${tx} ${ty + 6} ${tx - R - 2} ${ty - 3}Z`,
        roof = `M${tx - R * 0.6} ${ty - th * 0.86}Q${tx - R * 0.5} ${ty - th * 1.14} ${tx - R * 0.05} ${ty - th * 1.14}Q${tx + R * 0.46} ${ty - th * 1.14} ${tx + R * 0.5} ${ty - th * 0.86}Q${tx} ${ty - th * 0.74} ${tx - R * 0.6} ${ty - th * 0.86}Z`,
        tc = lt(c, 0.07);
      O(body, tc, { w: 3.4, x: 8, y: 6, h: 3 });
      g.save();
      g.clip(P(body));
      if (!o.shark)
        F(
          `M${tx - R * 0.9} ${ty - th * 0.3}l${R * 0.5} ${-th * 0.3}l${R * 0.2} ${th * 0.35}l${-R * 0.4} ${th * 0.35}ZM${tx + R * 0.1} ${ty - th}l${R * 0.5} 0l${R * 0.1} ${th * 0.4}l${-R * 0.5} ${th * 0.1}Z`,
          c2,
          0.5
        );
      F(`M${tx - R} ${ty + 2}q${R * 0.5} -8 ${R} -3t${R} -2v8h${-R * 2}Z`, OUT, 0.16);
      g.restore();
      O(roof, lt(c, 0.3), { w: 2.6, x: 3, y: 3, s: 0.16 });
      O(RR(bx0 - 8, by - bw * (o.twin ? 1.95 : 1.08), 14, bw * (o.twin ? 3 : 2.16), 4), dk(c, 0.08), { w: 2.8, x: 3, y: 4 });
      bolts(
        [
          [bx0 - 3, by - bw * 0.6],
          [bx0 - 3, by + bw * 0.6]
        ],
        c
      );
      gun(0);
      L(`M${tx - R * 0.72} ${ty - th * 0.62}Q${tx - R * 0.5} ${ty - th * 0.8} ${tx - R * 0.2} ${ty - th * 0.8}`, 2.2, lt(c, 0.6));
      L(`M${tx - R * 0.1} ${ty - th * 0.84}L${tx - R * 0.06} ${ty - th * 0.3}`, 1.5, dk(c, 0.35));
      bolts(
        [
          [tx - R * 0.84, ty - th * 0.2],
          [tx - R * 0.8, ty - th * 0.5],
          [tx - R * 0.3, ty - 3],
          [tx + R * 0.5, ty - 2],
          [tx + R * 0.5, ty - th * 0.74],
          [tx - R * 0.42, ty - th * 0.8]
        ],
        c
      );
      if (tr) L(`M${tx - R * 0.92} ${ty - 5}Q${tx} ${ty + 1} ${tx + R * 0.84} ${ty - 5}`, 3, tr);
      if (o.era)
        for (let i = 0; i < 3; i++)
          O(
            `M${tx + R * (0.2 + i * 0.2)} ${ty - th * (0.36 - i * 0.02)}h${R * 0.17}v${th * 0.24}h${-R * 0.17}Z`,
            dk(c, i % 2 ? 0.02 : 0.1),
            { w: 1.9, x: 1.5, y: 2, h: 1 }
          ); // rátétpáncél
      if (o.smoke)
        for (let i = 0; i < 3; i++)
          at(
            tx + R * 0.28 + i * 7,
            ty - th * 0.64 + i * 1.5,
            () => {
              O(RR(-2.5, -7, 5.5, 10, 1.5), C.std, { w: 1.7, x: 1, y: 1, h: 0.8 });
              F(E(0.3, -7, 2, 1.2), OUT);
            },
            0.5
          );
      if (o.star) {
        const r = R * 0.27,
          x = tx - R * 0.42,
          y = ty - th * 0.36;
        let d = '';
        for (let i = 0; i < 10; i++) {
          const q = -Math.PI / 2 + (i * Math.PI) / 5,
            m = i % 2 ? r * 0.44 : r;
          d += (i ? 'L' : 'M') + (x + Math.cos(q) * m).toFixed(1) + ' ' + (y + Math.sin(q) * m).toFixed(1);
        }
        F(E(x, y, r * 1.2), c2, 0.7);
        O(d + 'Z', o.trim ? C.ye : C.wh, { w: 1.6, x: 1, y: 1.5, h: 1 });
      }
      if (o.shark) {
        const x = tx + 3,
          y = ty - th * 0.42;
        F(`M${x - 16} ${y - 2}Q${x - 6} ${y - 14} ${x + 6} ${y - 9}L${x + 3} ${y + 1}Q${x - 8} ${y + 5} ${x - 16} ${y - 2}Z`, C.wh);
        F(E(x - 2, y - 4, 3.2), OUT);
        L(`M${x - 15} ${y - 12}L${x + 8} ${y - 9}`, 4, OUT);
        O(
          `M${x - 28} ${ty - 9}Q${x} ${ty - 2} ${x + 32} ${ty - 13}Q${x + 30} ${ty - 1} ${x} ${ty + 2}Q${x - 26} ${ty} ${x - 28} ${ty - 9}Z`,
          '#5a1a22',
          { w: 2, flat: 1 }
        );
        for (let i = 0; i < 6; i++) {
          const q = i / 5;
          F(`M${x - 24 + q * 46} ${ty - 7 + Math.sin(q * 3.1) * 3.5 - q * 2}l4.500 7l4.500 -7.500Z`, C.wh);
        }
      }
      // búvónyílás, periszkóp, parancsnok, tetőgéppuska, antenna
      const hx = tx - R * 0.16,
        hy = ty - th * 1.02;
      O(E(hx, hy, 12.5, 5), dk(c, 0.05), { w: 2.4, x: 2, y: 2, h: 1.2 });
      O(E(hx, hy - 0.5, 9, 3.4), '#241a1e', { w: 1.5, flat: 1 });
      O(`M${hx - 12} ${hy - 2}Q${hx - 21} ${hy - 7} ${hx - 19} ${hy - 17}Q${hx - 12} ${hy - 13} ${hx - 9} ${hy - 4}Z`, c, {
        w: 2.2,
        x: 2,
        y: 2,
        h: 1.2
      });
      O(RR(tx + R * 0.22, ty - th * 1.23, 9, 7, 2), C.dk, { w: 1.9, x: 1, y: 1.5, h: 0.9 });
      F(RR(tx + R * 0.22 + 3, ty - th * 1.23 + 1.5, 5, 2.6, 1), '#8fdcf4');
      at(hx, hy + 1, () => {
        g.save();
        g.beginPath();
        g.rect(-24, -50, 48, 50.5);
        g.clip();
        if (o.crew) at(-1, -6, () => crew(o, t), Math.sin(t * 2) * 0.04, W > 95 ? 1.3 : 1.15);
        g.restore();
      });
      if (o.mg)
        at(hx + 21, hy - 3, () => {
          X('M0 8V0', 3, C.std, 3.4);
          X('M-8 0H20', 4, C.dk, 4);
          X('M20 -.5h8', 2.4, C.st, 3);
          O(RR(-3, 1, 9, 8, 1.5), '#6b5230', { w: 1.8, x: 1, y: 1.5, h: 0.9 });
          L('M-7 -1.600H18', 1.2, '#8a96a2');
        });
      const ax = tx - R * 0.74,
        ay = ty - th * 0.84,
        sw = Math.sin(t * 9) * 3,
        ah = 34 + W * 0.1;
      X(`M${ax} ${ay}Q${ax - 3} ${ay - ah * 0.5} ${ax - 6 - sw * 0.3} ${ay - ah}`, 1.9, C.dk, 3.2);
      O(E(ax, ay, 3.2, 2.4), C.std, { w: 1.6, h: 0.8, x: 1, y: 1 });
      O(
        `M${ax - 6 - sw * 0.3} ${ay - ah}L${ax - 25} ${ay - ah + 4 + sw}L${ax - 20} ${ay - ah + 9 + sw}L${ax - 26} ${ay - ah + 15 + sw}L${ax - 4.5} ${ay - ah + 12}Z`,
        o.bad ? C.red : tr || C.bl,
        { w: 2.2, x: 2, y: 2, h: 1.2 }
      );
      if (o.light) {
        const x = tx + R * 0.62,
          y = ty - th * 1.05;
        O(RR(x - 7, y - 9, 14, 14, 4), C.std, { w: 2.2, x: 2, y: 2 });
        O(E(x + 4, y - 2, 5, 6), '#fff6c0', { w: 1.8, flat: 1 });
        F(E(x + 3, y - 4, 1.8), '#fff');
      }
    });
  }
  for (const k in TANKS) TANKS[k].id = k;
  DR.TANKS = TANKS;
  DR.tankDraw = tankDraw;
  DR.track = track;
  DR.UNIT.tank = p => tankDraw(TANKS.foe, p);
  DR.UNIT.apc = p => tankDraw(TANKS.apc, p);
  for (const k of ['t1', 't2', 't3', 't4']) DR.UNIT['my' + k] = p => tankDraw(TANKS[k], p);
})();
