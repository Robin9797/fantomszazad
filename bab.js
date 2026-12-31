// ===== FIGURÁK: zömök, nagy fejű katonák vastag kontúrral =====
// A kinézetet továbbra is a DR.LOOK írja le (szín, fejfedő, fegyver…), itt csak a rajzolás új.
'use strict';
(() => {
  const { O, F, L, X, E, Q, RR, at, dk, lt, mix, OUT, C, LOOK, UNIT } = DR,
    G = () => DR.g,
    old = DR.man;
  const oval = (x, y, a, b) => E(x, y, a, b);
  // forma belül két árnyalattal: sh a sötét oldal, hi a világos folt (mindkettő útvonal)
  function body(d, col, sh, hi, w) {
    const g = G();
    O(d, col, { w: w || 3.6, flat: 1 });
    g.save();
    g.clip(DR.P(d));
    if (sh) F(sh, dk(col, 0.3));
    if (hi) F(hi, lt(col, 0.36));
    g.restore();
  }
  const star = (x, y, r, col) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -1.57 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.46 : r;
      d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    O(d + 'Z', col, { w: 2, flat: 1 });
  };
  const spots = (d, cols, cx, cy, k) => {
    const g = G();
    g.save();
    g.clip(DR.P(d));
    [
      [-11, -5, 8, 5],
      [8, 5, 9, 5],
      [-4, 11, 7, 4],
      [13, -8, 7, 5],
      [1, -12, 8, 4]
    ].forEach(([x, y, a, b], i) => F(`M${cx + (x - a) * k} ${cy + y * k}Q${cx + (x - a * 0.6) * k} ${cy + (y - b * 1.3) * k} ${cx + x * k} ${cy + (y - b * 0.6) * k}T${cx + (x + a) * k} ${cy + y * k}Q${cx + (x + a * 0.5) * k} ${cy + (y + b * 1.3) * k} ${cx + x * k} ${cy + (y + b * 0.7) * k}T${cx + (x - a) * k} ${cy + y * k}Z`, cols[i % cols.length], 0.75));
    g.restore();
  };
  // ---- fej ----
  function face(o, p, hit) {
    if (o.vip) return VIP.head(o, p, hit);
    const s = o.skin,
      T = p.t || 0,
      dead = p.d !== undefined,
      U = p.u || 0,
      hat = !o.bald || o.helm;
    // áll és arc
    body(
      'M-15 -69Q-18 -48 -9 -43Q4 -38 16 -43Q24 -48 23 -69Z',
      s,
      'M14 -70Q17 -52 6 -46Q-6 -42 -14 -48L-10 -36H28V-70Z',
      0
    );
    if (!o.bald) F('M-18 -71H26V-60.500Q4 -66 -17 -59.500Z', dk(s, 0.42), 0.75); // a sisak árnyéka
    // fül
    if (!o.visor) {
      O(oval(-14, -54, 4.6, 5.6), s, { w: 2.6, flat: 1 });
      F(oval(-13.4, -53.5, 2, 3), dk(s, 0.38));
    }
    if (o.paint) F('M1 -48l8 -2v2.600l-8 2ZM14 -49l6 1v2.400l-6 -1Z', dk(o.paint, 0.2));
    if (o.stub) F('M-10 -50Q4 -42 22 -50Q21 -41 6 -40Q-8 -41 -10 -50Z', dk(s, 0.42), 0.5);
    if (o.beard) {
      body('M-15 -56Q-9 -49 0 -51Q8 -54 15 -50Q21 -50 23 -56Q26 -36 6 -34Q-14 -36 -15 -56Z', o.beard, 'M12 -58Q16 -42 0 -34H28V-58Z', 0, 2.8);
      L('M6 -45h9', 2.4, dk(o.beard, 0.55));
    }
    if (o.mask) {
      body('M-16 -56Q4 -49 24 -55Q24 -39 5 -38Q-15 -39 -16 -56Z', o.mask, 'M14 -58Q16 -44 4 -38H28V-58Z', 0, 2.8);
      L('M5 -47q8 1 14 -1M4 -43q7 1 13 -1', 1.6, lt(o.mask, 0.25));
    }
    // orr
    if (!o.mask && !o.visor) O('M10 -55Q17 -55 17 -50Q14 -47 9 -49Z', s, { w: 0, x: 2, y: 2, h: 0 });
    if (o.gog) {
      // védőszemüveg
      O('M-15 -62Q4 -66 24 -62L25 -53Q18 -48 11 -52Q4 -48 -3 -52L-15 -56Z', '#2b2e3e', { w: 2.8, flat: 1 });
      F('M-3 -61Q4 -63 10 -61L9 -54Q3 -51 -2 -54ZM13 -61Q19 -62 23 -60L22 -54Q17 -51 13 -54Z', o.gog);
      F('M-2 -61h5l-4 6h-1ZM14 -61h4l-4 5Z', '#ffffff', 0.85);
    } else if (o.visor) {
      O('M-9 -63Q8 -67 25 -62V-52Q8 -47 -9 -51Z', '#1f1c2b', { w: 2.8, flat: 1 });
      F('M-5 -60Q8 -63 22 -59V-55Q8 -52 -5 -55Z', '#ff9a2e');
      F('M-3 -60h9l-4 5h-5Z', '#ffe9a8');
    } else {
      const eye = (x, w, l) => {
        if (dead) return L(`M${x - w * 0.6} -58l${w * 1.2} 5M${x + w * 0.6} -58l${-w * 1.2} 5`, 2.4, OUT);
        if (o.glass) O(E(x, -55.5, w + 1.5), '#dff4ff', { w: 2.2, flat: 1 });
        else if (o.bad) F(`M${x - w} ${l ? -59 : -57}L${x + w} ${l ? -57 : -59.5}L${x + w * 0.8} -52.500Q${x} -50.500 ${x - w * 0.8} -52.500Z`, '#fff8ea');
        else F(`M${x - w} -59.500Q${x} -61.500 ${x + w} -59.500L${x + w * 0.85} -52.500Q${x} -50.500 ${x - w * 0.85} -52.500Z`, '#fff8ea');
        F(E(x + 1, -55.3, 1.9, 2.5), OUT);
      };
      eye(3, 5, 1);
      if (o.patch) {
        L('M-15 -66L24 -50', 2.6, OUT);
        O('M10 -61h11v7q-5 5 -10 0Z', '#2b2536', { w: 2, flat: 1 });
      } else eye(15.5, 4.4, 0);
      if (o.glass) L('M8 -56h3', 2, OUT);
      if (o.lash) L('M-2 -59l-4 -2.500M20 -59l3.500 -2.500', 2.2, OUT);
      // szemöldök: rosszfiúé befelé lejt
      const br = o.stache || dk(o.hair || o.tash || o.beard || s, o.hair ? 0.25 : 0.65);
      if (o.bad) L('M-3 -63L8 -59.500M11.500 -59.500L21 -63', 3.4, OUT);
      else L(hit > 0.3 || U ? 'M-2 -62L8 -60.500M11 -60.500L20 -62' : 'M-2 -62.500Q3 -64.500 8 -62M12 -62Q17 -64.500 20 -62.500', 3, br);
    }
    if (o.scar) L('M18 -65L20 -48', 2, '#b8443a');
    if (o.lash) L('M7 -46Q12 -43 17 -47', 3, '#c02a44');
    else if (!o.mask && !o.beard && !o.stache && !o.tash)
      L(dead ? 'M7 -45q4 -3 8 0' : U || hit > 0.3 ? 'M6 -46h11' : o.bad ? 'M6 -45Q12 -48.500 17 -45.500' : 'M6 -46.500Q12 -43 17 -47', 2.6, dk(s, 0.72));
    if (o.tash) O('M3 -49Q11 -55 21 -49Q21 -44 12 -47Q4 -43 3 -49Z', o.tash, { w: 1.8, flat: 1 });
    if (o.stache) O('M-2 -49Q6 -57 12 -52Q18 -57 26 -49Q20 -42 12 -47Q4 -42 -2 -49Z', o.stache, { w: 2.6, x: 3, y: 3, h: 0 });
    if (o.cigar) {
      X('M15 -45L29 -43', 4.6, '#7a4a2c', 4);
      F(E(30, -43, 3), '#ff7a2e');
      L(`M31 -48q-4 -5 0 -9t0 -9`, 2.2, '#ffffff88');
    }
    hatOf(o, T, hat, p);
  }
  // ---- fejfedő ----
  function hatOf(o, T, hat, p) {
    // halálkor a sisak lerepül
    const g = G(),
      dd = p.d;
    g.save();
    g.translate(0, -4);
    if (dd !== undefined && !o.band && !o.bald) {
      const f = Math.min(1, dd * 1.5);
      // csupasz fej a lerepülő sisak alatt
      O('M-15 -62Q-16 -80 4 -80Q24 -80 23 -62Z', dk(o.hair || o.tash || o.skin, o.hair || o.tash ? 0 : 0.62), { w: 3, x: 5, y: 3, h: 0 });
      g.translate(4 + Math.sin(f * 3.14) * 16, -70 - f * 27);
      g.rotate(f * 0.55);
      g.translate(-4, 70);
    }
    if (o.bald) {
      F('M-15 -66Q-14 -84 5 -84Q23 -84 23 -66Z', o.skin);
      L('M-15 -66Q-16 -86 5 -86Q25 -86 23 -66', 3.6, OUT);
      F(E(-2, -78, 6, 3), lt(o.skin, 0.5), 0.8);
    }
    if (o.cow) {
      body('M-14 -64Q-19 -88 -4 -90Q4 -84 12 -90Q28 -88 23 -65Q4 -72 -14 -64Z', o.cow, 'M12 -96Q16 -78 8 -60H32V-96Z', 0);
      O('M-34 -66Q-16 -59 4 -69Q24 -61 42 -70Q36 -53 18 -57Q4 -62 -12 -54Q-28 -53 -34 -66Z', o.cow, { x: 3, y: 5, h: 0 });
      L('M-14 -67Q4 -75 23 -68', 4.4, dk(o.cow, 0.55));
    } else if (o.cap) {
      body('M-18 -59Q-20 -85 4 -86Q26 -85 25 -62Q4 -68 -18 -59Z', o.cap, 'M12 -90Q16 -74 10 -56H32V-90Z', 'M-14 -66Q-14 -80 0 -82Q-6 -74 -7 -66Z');
      O('M12 -68Q32 -71 41 -61Q29 -57 13 -61Z', dk(o.cap, 0.15), { w: 3.2, x: 2, y: 3, h: 0 });
    } else if (o.cap2) {
      body('M-22 -68Q-27 -92 4 -94Q36 -92 31 -68Q4 -78 -22 -68Z', o.cap2, 'M16 -98Q22 -82 14 -62H40V-98Z', 'M-18 -72Q-20 -86 -4 -89Q-12 -80 -11 -73Z');
      O('M-21 -69Q4 -79 30 -69L29 -61Q4 -70 -20 -60Z', dk(o.cap2, 0.4), { w: 2.8, flat: 1 });
      O('M4 -66Q28 -68 38 -56Q22 -53 6 -60Z', '#2a2230', { w: 3, flat: 1 });
      L('M12 -63.500Q24 -64 31 -58.500', 2, '#8a86a0');
      star(5, -82, 8.5, '#ffd23e');
    } else if (o.beret) {
      if (o.hair) O('M-16 -64Q-26 -52 -20 -40L-10 -47L-10 -64Z', o.hair, { w: 2.8, x: 3, y: 3, h: 0 });
      body('M-19 -60Q-33 -76 -14 -86Q8 -94 25 -80Q29 -70 24 -62Q4 -70 -19 -60Z', o.beret, 'M6 -94Q20 -78 8 -58H34V-94Z', 'M-22 -70Q-20 -82 -6 -85Q-14 -76 -14 -68Z');
      O('M-19 -61Q4 -71 24 -63L23.500 -57Q4 -65 -18 -55Z', dk(o.beret, 0.45), { w: 2.4, flat: 1 });
      O(E(14, -73, 5.4), o.badge || C.ye, { w: 2.2, flat: 1 });
    } else if (!o.bald || o.helm) {
      const h = o.helm || '#5a6a38',
        d = 'M-20 -57Q-24 -89 4 -90Q31 -89 29 -58Q5 -68 -20 -57Z';
      if (!o.bald) {
        body(d, h, 'M14 -94Q24 -76 14 -54H36V-94Z', 'M-16 -68Q-15 -82 1 -85Q-8 -77 -9 -67Z');
        if (o.camo) spots(d, o.camo, 4, -75, 1.15);
        // karima
        O('M-22 -59Q5 -70 31 -60L31 -54Q5 -64 -22 -53Z', dk(h, 0.22), { w: 2.8, flat: 1 });
        L('M-20 -57.500Q4 -67 20 -62', 1.8, lt(h, 0.4));
        if (o.band3) L('M-20 -65Q5 -76 29 -66', 4.4, dk(h, 0.5));
        if (o.net) L('M-14 -82Q-6 -74 -9 -65M2 -89Q6 -78 3 -67M17 -86Q19 -76 17 -66M-20 -72Q4 -84 28 -73', 1.8, dk(h, 0.42));
        if (o.leaf)
          for (const [x, y, r] of [
            [-14, -80, -0.8],
            [-2, -89, -0.2],
            [14, -88, 0.5]
          ])
            at(x, y, () => O('M0 4Q-9 -3 0 -15Q9 -3 0 4Z', '#6fbf2e', { w: 2.4, x: 2, y: 1, h: 1.5 }), r);
        if (o.visor) L('M4 -90V-66', 4, dk(h, 0.35));
        if (o.cross) {
          O('M1 -87h8v6h6v8h-6v6h-8v-6h-6v-8h6Z', '#e0402c', { w: 2, flat: 1 });
        }
        if (o.star) star(6, -77, 9.5, '#ffd23e');
        if (o.tac) {
          O(RR(-3, -97, 15, 9, 2.5), C.dk, { w: 2.6, x: 2, y: 2 });
          F(E(12, -92, 3), '#5fe06a');
        }
        if (!o.mask && !o.visor && !o.beard && p.d === undefined) {
          L('M-13 -56Q-11 -44 0 -39.500', 4, OUT);
          L('M-13 -56Q-11 -44 0 -39.500', 1.7, '#b98a55');
        }
      }
      if (o.gog2) {
        O('M-17 -76H26Q30 -63 18 -64Q5 -68 -8 -64Q-20 -64 -17 -76Z', '#2b2e3e', { w: 2.8, flat: 1 });
        F(E(-3, -70, 6.6, 4.4) + E(15, -70, 6.6, 4.4), o.gog2);
        F('M-7 -73l5 0l-4 5ZM11 -73l5 0l-4 5Z', '#ffffff', 0.85);
      }
    }
    if (o.band || o.band2) {
      const f = Math.sin(T * 9) * 3,
        b = o.band || o.band2;
      O(`M-17 -68Q-30 ${-76 + f} -42 ${-72 + f}L-36 ${-65 + f}L-41 ${-56 + f}Q-28 ${-57 + f} -16 -60Z`, b, { w: 3, x: 2, y: 4, h: 0 });
      O('M-20 -69Q4 -80 28 -69L27 -60Q4 -70 -19 -59Z', b, { w: 3, x: 5, y: 2, h: 0 });
    }
    g.restore();
  }
  // ---- egész figura ----
  function fig(k, p) {
    const o = LOOK[k];
    if (!o || o.onlyGun || o.onlyBody || o.onlyHead) return old(k, p);
    G2.soft = 1;
    const g = G(),
      w = p.w,
      wk = w !== null && w !== undefined,
      sw = wk ? Math.sin(w) : 0,
      cw = wk ? Math.cos(w) : 0,
      T = p.t || 0,
      br = wk ? 0 : Math.sin(T * 3),
      A = p.a === null || p.a === undefined ? 0 : p.a,
      hit = DR.recoil(A, p.m),
      U = p.u || 0,
      s = (o.big || 1) * 0.98,
      th = o.thin ? 0.9 : 1,
      glove = o.glove || (o.mask || o.gog || o.visor ? '#3b3846' : o.skin),
      bob = wk ? Math.abs(cw) * 6 : 0;
    g.save();
    g.scale(s, s);
    if (p.d !== undefined) {
      const [x, y, r, q] = DR.fall(p.d);
      g.translate(x, y);
      g.scale(1, q);
      g.rotate(r);
      g.translate(0, Math.min(1, p.d * 2.2) * -6);
    }
    // lábak
    const leg = (x, sx, up, c, back) => {
      const fx = x + sx,
        fy = -up,
        ft = wk ? (up > 1 ? up * 0.035 : sx > 8 ? -0.24 : sx < -8 ? 0.2 : 0) : 0;
      X(`M${x} -24L${x + sx * 0.6 + up * 0.4} ${-10 - up * 0.7}`, 11.5, c);
      at(
        fx,
        fy,
        () => {
          body('M-9 0Q-10 -14 -2 -14Q6 -14 6 -9Q14 -9 14 -2Q14 1 11 1H-7Q-9 1 -9 0Z', back ? '#2a2733' : '#383444', 'M-12 -4H18V4H-12Z', 0, 3.4);
          if (!back) L('M-4 -10.500l6 1', 2, '#8a8398');
        },
        ft
      );
    };
    const bx = wk ? 4 : 8 + U * 4;
    leg(bx, sw * 15, Math.max(0, cw) * 10, dk(o.pants, 0.3), 1);
    leg(-bx, -sw * 15, Math.max(0, -cw) * 10, o.pants);
    // felsőtest: ruganyos, lépésenként összenyomódik
    const sq = wk ? 1 + (Math.abs(cw) - 0.5) * 0.07 : 1 + br * 0.018;
    g.translate((p.m ? hit * 11 : -hit * 5) - U * 6, -bob - 3 + U * 4);
    g.translate(0, -18);
    g.scale(th * (2 - sq), sq);
    g.rotate((wk ? 0.08 + sw * cw * 0.05 : 0) + (p.m ? hit * 0.24 : -hit * 0.12) - U * 0.18);
    g.translate(0, 18);
    const fl = (a, m) => Math.sin(T * a) * m + (wk ? 7 : 0);
    if (o.vip) VIP.back(T, wk, hit, U);
    if (o.scarf) {
      const f = fl(9, 4);
      O(`M-6 -46Q-26 ${-50 - f} -47 ${-38 - f}L-40 ${-29 - f * 0.6}L-50 ${-17 - f}Q-26 ${-22 + f * 0.3} -6 -34Z`, o.scarf, { x: 2, y: 6, h: 0 });
    }
    if (o.coat) {
      const f = fl(7, 3);
      O(`M-17 -28L${-31 - f} ${2 - f * 0.5}L${-18 - f * 0.5} -2L${-10 - f * 0.3} 5L3 -2L6 -16Z`, dk(o.body, 0.1), { x: 3, y: 5, h: 0 });
    }
    if (o.hair && !o.beret) {
      const f = fl(8, 4);
      O(`M-10 -72Q-30 -72 -34 ${-56 - f * 0.4}Q-36 ${-40 - f * 0.5} -47 ${-30 - f}Q-34 ${-25 - f * 0.7} -26 ${-36 - f * 0.4}Q-18 -46 -10 -52Z`, o.hair, { x: 5, y: 5, h: 2 });
      O(E(-31, -50 - f * 0.4, 4.4), C.ye, { w: 2.4, h: 0 });
    }
    if (o.pack) {
      body('M-34 -48Q-34 -53 -28 -53H-14V-16H-30Q-35 -16 -35 -21Z', o.pack, 'M-36 -28H-10V-12H-36Z', 0);
      if (o.cross) O('M-29 -47h6v5h5v6h-5v5h-6v-5h-5v-6h5Z', '#e0402c', { w: 1.8, flat: 1 });
      else {
        L('M-34 -36H-15', 2.6, OUT);
        F(RR(-28, -39, 6, 7, 1.5), C.ye);
      }
      if (o.roll) O(RR(-38, -62, 26, 12, 6), '#cdb56a', { w: 3, x: 3, y: 4, h: 0 });
    } else if (o.roll) O(RR(-32, -46, 20, 12, 6), '#cdb56a', { w: 3, x: 3, y: 4, h: 0 });
    if (o.radio) {
      X(`M-19 -44L${-25 - fl(8, 1) * 0.5} -84`, 2, '#4a4658', 4);
      F(E(-25 - fl(8, 1) * 0.5, -86, 3.6), OUT);
      F(E(-25 - fl(8, 1) * 0.5, -86, 2.2), '#ff5a3c');
    }
    // fegyver helyzete (ugyanaz a képlet, mint a régi figurán: a kezek és a fegyver együtt mozog)
    const gr = p.m ? -0.9 + 1.5 * Math.min(1, A * 2.6) : U ? -1.5 * U : wk ? 0.16 + sw * 0.08 : -0.04 + br * 0.03 - hit * 0.13,
      WS = o.gunS || (/longsn|sniper|mini|storm|cann/.test(o.gun || '') ? 1.12 : 1.3),
      gx = 7 - (p.m ? 0 : hit * 9) - U * 6,
      gy = -29 - U * 8,
      H = (x, y) => [gx + (x * Math.cos(gr) - y * Math.sin(gr)) * WS, gy + (x * Math.sin(gr) + y * Math.cos(gr)) * WS],
      vh = o.vip ? VIP.hand(p, wk, sw, br, hit) : 0, // Vipera egy kézzel vív, a másik a csípőjén
      h1 = vh || H(17, 1),
      h2 = vh ? [-19, -17 + (wk ? sw * 1.5 : 0)] : H(-5, 5);
    const arm = (x, y, h, c, bx, by) => X(`M${x} ${y}Q${(x + h[0]) / 2 + bx} ${(y + h[1]) / 2 + by} ${h[0]} ${h[1]}`, 10, c, 6.6);
    const fist = (h, c) => {
      O(E(h[0], h[1], 6.8, 6.4), c, { w: 3, x: 2.4, y: 2.4, h: 0 });
      L(`M${h[0] - 1} ${h[1] - 3.4}q3.400 .6 4.600 3.400`, 1.7, dk(c, 0.5));
    };
    if (!o.shield || p.m) arm(12, -40, h1, dk(o.body, 0.28), 4, 7);
    // törzs
    const td = 'M-20 -44Q-22 -48 -13 -49H13Q22 -48 20 -43L15 -15Q0 -9 -15 -15Z';
    body(td, o.body, 'M9 -54Q15 -30 5 -8H28V-54Z', 0);
    if (o.camo) spots(td, o.camo, 0, -31, 1.1);
    if (o.vest) {
      body('M-13 -49H13L15 -21Q0 -16 -14 -21Z', o.vest, 'M8 -52Q12 -34 6 -14H24V-52Z', 0, 2.8);
      for (const x of [-10, 1]) O(RR(x, -33, 9, 10, 2), lt(o.vest, 0.2), { w: 2, x: 2, y: 3, h: 0 });
    } else L('M2 -47V-18', 2.2, dk(o.body, 0.5));
    if (o.stub || o.vest) O('M-11 -50Q3 -42 16 -50L13 -43Q3 -37 -9 -43Z', lt(o.body, 0.16), { w: 2.4, flat: 1 });
    if (o.bando || o.bando2) {
      L('M-15 -46L13 -20', 9, OUT);
      L('M-15 -46L13 -20', 4.6, o.bando2 ? '#4a2a30' : '#7a5232');
      for (let i = 0; i < 4; i++) at(-10 + i * 6, -41 + i * 5.6, () => F(RR(-1.6, -4, 3.4, 8, 1.4), '#ffc83a'), -0.72);
    }
    if (o.vip) VIP.torso();
    if (o.cant) O(E(-15, -17, 6.5, 7), '#8a7a4a', { w: 2.6, x: 2, y: 2, h: 0 });
    if (o.gren) {
      O(E(11, -37, 4.4, 5), '#6f8a2c', { w: 2.2, x: 2, y: 2, h: 0 });
      L('M11 -42v-2.500h4', 2, OUT);
    }
    if (o.medal)
      for (const [x, c] of [
        [4, '#e0402c'],
        [11, '#4fb4e8']
      ]) {
        F(`M${x - 2} -42h5v5h-5Z`, c);
        O(E(x + 0.5, -34, 3.2), '#ffd23e', { w: 1.8, flat: 1 });
      }
    if (o.exo) {
      X('M-17 -46L-14 -16M17 -45L14 -16', 3.4, '#b8c2cc', 3.4);
      O(E(0, -32, 6), '#4fe0f0', { w: 2.6, flat: 1 });
      F(E(-1.5, -33.5, 2), '#ffffff');
    }
    if (o.cross2) O('M3 -42h5v4h4v5h-4v4h-5v-4h-4v-5h4Z', '#e0402c', { w: 1.8, flat: 1 });
    if (o.bomb) {
      for (const x of [-10, -1, 8]) {
        O(RR(x, -38, 8, 18, 2.5), '#e0402c', { w: 2.4, x: 2.4, y: 2, h: 0 });
        L(`M${x + 4} -38v-5`, 2, OUT);
      }
      O(RR(-7, -33, 16, 8, 2), '#33304e', { w: 2, flat: 1 });
      F(RR(-4, -31, 10, 4, 1), '#ff5a3c');
    }
    // öv
    O('M-16 -20Q0 -14 16 -20L15 -12Q0 -6 -15 -12Z', '#5a3c26', { w: 2.8, flat: 1 });
    O(RR(-3, -18, 9, 8, 1.6), '#ffc83a', { w: 2, flat: 1 });
    if (o.holst) O('M-20 -18h9l1 13q-5 3 -10 0Z', '#4a3226', { w: 2.4, x: 2, y: 2, h: 0 });
    // fej
    at(
      0,
      -45,
      () => {
        g.translate(0, 45 - (o.vip ? 6 : 0) + (wk ? Math.abs(sw) * 1.6 : -br * 0.8));
        face(o, p, hit);
      },
      (wk ? -0.05 * sw : br * 0.012) + (p.m ? hit * 0.08 : -hit * 0.04) + U * 0.08
    );
    if (o.scarf) O('M-14 -47Q4 -36 21 -47L18 -37Q4 -28 -12 -37Z', o.scarf, { w: 3, x: 4, y: 3, h: 0 });
    // fegyver: a régi rajzokból, nagyobb méretben
    if (o.vip) {
      if (p.m) VIP.slash(A);
      at(vh[0], vh[1], VIP.saber, vh[2], 1.02);
    } else if ((o.gun !== 'none' || o.gunf) && (!o.shield || p.m)) {
      const id = '__w',
        was = LOOK[id];
      LOOK[id] = { ...o, onlyGun: 1, big: 1, thin: 0, shield: 0 };
      g.save();
      g.translate(gx, gy);
      if (wk && !p.m) g.rotate(gr + 0.04);
      g.scale(WS, WS);
      g.translate(-6, 26);
      try {
        old(id, { t: T, a: p.a, m: p.m, u: U ? U : undefined });
      } finally {
        LOOK[id] = was;
      }
      g.restore();
    }
    if (o.shield) {
      at(
        26 + hit * 10,
        -32,
        () => {
          const d = 'M-13 -36Q3 -42 17 -35Q22 4 16 33Q2 39 -13 33Q-18 0 -13 -36Z';
          body(d, '#8591a3', 'M6 -44Q12 0 4 42H26V-44Z', 'M-11 -34Q-6 -37 -1 -38L-5 34L-11 32Z', 3.8);
          O('M-8 -27Q3 -31 14 -27V-15Q3 -18 -8 -15Z', '#8fd6e8', { w: 2.8, flat: 1 });
          F('M-6 -27h7l-5 10h-2Z', '#ffffff', 0.8);
          G().save();
          G().clip(DR.P(d));
          F('M-20 4L24 -5V6L-20 15ZM-20 21L24 12V23L-20 32Z', '#ffc83a');
          G().restore();
          L(d, 0.1, OUT);
          for (const [x, y] of [
            [-9, -32],
            [12, -32],
            [-9, 29],
            [11, 29]
          ])
            F(E(x, y, 2), OUT);
        },
        wk ? sw * 0.04 : -U * 0.1
      );
    } else if (o.gun !== 'mug') fist(h1, glove);
    // közelebbi kar, vállvédő, karjelvény
    arm(-14, -40, h2, o.body, vh ? -17 : -7, vh ? 0 : 6);
    fist(h2, glove);
    const pd = o.pad || (o.spike ? '#6d6676' : 0);
    if (o.vip) VIP.pad();
    else if (pd) {
      body('M-26 -35Q-27 -52 -13 -52Q-2 -51 -4 -36Q-14 -31 -26 -35Z', pd, 'M-10 -56Q-7 -42 -14 -30H2V-56Z', 'M-23 -40Q-22 -48 -15 -49Q-20 -44 -19 -39Z', 3);
      if (o.spike) O('M-21 -49l1 -11l8 8Z', '#e8e2ea', { w: 2.2, flat: 1 });
    }
    if (o.badge && !o.vip) O('M-20 -44h10v7l-5 5l-5 -5Z', o.badge, { w: 2.2, x: 2, y: 2, h: 0 });
    g.restore();
  }
  // fej és segédformák a tornyokhoz: a fej közepe a (0,0)
  window.BAB = {
    body,
    star,
    fig,
    head: (o, x, y, k, p) =>
      at(
        x,
        y,
        () => {
          G().translate(-4, 61);
          face(o, p || { t: 1 }, 0);
        },
        0,
        k || 1
      )
  };
  // ---- bekötés: a régi grafikánál minden marad ----
  DR.man = (k, p) => (G2.on ? fig(k, p) : old(k, p));
  for (const k of Object.keys(LOOK)) {
    const u = UNIT[k];
    if (!u) continue;
    if (/^(ski|yeti|buldo2|smed|roham)$/.test(k)) continue; // ezek a DR.man-en át rajzolnak
    UNIT[k] = p => (G2.on ? fig(k, p) : u(p));
  }
})();
// a képgenerátoros sprite-ok helyett mindenhol a rajzolt figurák és tornyok látszanak
Object.defineProperty(AI, 'on', { get: () => 0, set() {} });
