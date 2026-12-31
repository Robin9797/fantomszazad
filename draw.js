// ===== RAJZOK: figurák, járművek, tornyok =====
// 100 rajz-egység = 1 pályaegység. Minden figura jobbra néz, a talppontja a (0,0).
(function (root) {
  'use strict';
  let g;
  const OUT = '#2a1712',
    TAU = Math.PI * 2; // OUT: a körvonal színe
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    mix = (a, b, t) => {
      a = hx(a);
      b = hx(b);
      return (
        '#' +
        a
          .map((v, i) =>
            Math.round(v + (b[i] - v) * t)
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
      );
    };
  const dk = (c, t) => mix(c, '#2b1440', t === undefined ? 0.3 : t),
    lt = (c, t) => mix(c, '#fff6c0', t === undefined ? 0.4 : t),
    PC = new Map(),
    P = d => {
      if (typeof d !== 'string') return d;
      let p = PC.get(d);
      if (!p) {
        p = new Path2D(d);
        if (PC.size < 4000) PC.set(d, p);
      }
      return p;
    };
  const r1 = v => Math.round(v * 10) / 10,
    E = (x, y, a, b) => {
      b = b === undefined ? a : b;
      return `M${r1(x - a)} ${r1(y)}A${a} ${b} 0 1 0 ${r1(x + a)} ${r1(y)}A${a} ${b} 0 1 0 ${r1(x - a)} ${r1(y)}Z`;
    },
    Q = (...p) => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L') + 'Z',
    RR = (x, y, w, h, r) =>
      `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
  const INV = d => {
      const i = new Path2D('M-600 -600H600V600H-600Z');
      i.addPath(P(d));
      return i;
    },
    IC = new Map(),
    inv = d => {
      let p = IC.get(d);
      if (!p) {
        p = INV(d);
        if (IC.size < 3000) IC.set(d, p);
      }
      return p;
    };
  const F = (d, c, a) => {
    if (a !== undefined) {
      g.save();
      g.globalAlpha *= a;
    }
    g.fillStyle = c;
    g.fill(P(d));
    if (a !== undefined) g.restore();
  };
  const L = (d, w, c) => {
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke(P(d));
  };
  // Alap forma: körvonal, alapszín, sarló árnyék jobbra lent, fényes él balra fent
  function O(d, c, o) {
    o = o || {};
    const w = o.w === undefined ? 3.4 : o.w,
      p = P(d);
    g.save();
    if (w) {
      g.lineJoin = 'round';
      g.lineWidth = w * 2;
      g.strokeStyle = o.oc || OUT;
      g.stroke(p);
    }
    g.fillStyle = c;
    g.fill(p);
    if (!o.flat) {
      g.clip(p);
      const x = o.x === undefined ? 5 : o.x,
        y = o.y === undefined ? 4 : o.y,
        i = inv(d);
      g.translate(-x, -y);
      g.fillStyle = dk(c, o.s);
      g.fill(i, 'evenodd');
      g.translate(x, y);
      if (o.h !== 0) {
        g.translate(o.h || 2.4, o.h || 2.4);
        g.fillStyle = lt(c);
        g.fill(i, 'evenodd');
      }
    }
    g.restore();
  }
  const X = (d, w, c, o) => {
      L(d, w + (o === undefined ? 6.8 : o), OUT);
      L(d, w, c);
    },
    at = (x, y, f, r, s, t) => {
      g.save();
      g.translate(x, y);
      if (r) g.rotate(r);
      if (s) g.scale(s, t || s);
      f();
      g.restore();
    };
  const C = {
    ol: '#7f9b35',
    old: '#5d7426',
    oll: '#a5bd4c',
    st: '#8d98a3',
    std: '#5a6472',
    dk: '#39404b',
    blk: '#2b2b33',
    tan: '#d8b26a',
    wood: '#a86f36',
    woodd: '#7a4b22',
    or: '#f07a1e',
    ye: '#ffc928',
    red: '#d23a2a',
    redd: '#8f2230',
    cy: '#4fe0f0',
    skin: '#f2b684',
    skind: '#c98650',
    wh: '#f3ecd8',
    con: '#b7b2a4',
    cond: '#8d887c',
    bl: '#3f7fa8'
  };
  // ---------------------------------------------------------------- EMBEREK
  // Kinézet: itt lehet átöltöztetni a figurákat. A „gi” és a „merc” több változatban is létezik (gi_1, gi_2…).
  const LOOK = {
    gi: {
      camo: ['#5d7426', '#c2ab62'],
      gren: 1,
      roll: 1,
      cant: 1,
      band3: 1,
      body: C.ol,
      pants: C.old,
      helm: C.oll,
      vest: '#5d7426',
      gun: 'rifle',
      skin: C.skin,
      net: 1,
      leaf: 1,
      badge: C.bl
    },
    gi_1: {
      camo: ['#5d7426', '#c2ab62'],
      gren: 1,
      roll: 1,
      cant: 1,
      body: C.ol,
      pants: C.old,
      helm: '#94ad42',
      vest: '#5d7426',
      gun: 'rifle',
      skin: C.skind,
      pack: '#6b5230',
      tash: '#3a2418',
      badge: C.bl
    },
    gi_2: {
      camo: ['#5d7426', '#c2ab62'],
      cant: 1,
      band3: 1,
      paint: '#5d7426',
      body: '#8aa040',
      pants: C.old,
      helm: C.oll,
      vest: '#6b5230',
      gun: 'rifle',
      skin: '#8a5a34',
      net: 1,
      glass: 1,
      badge: C.bl
    },
    gi4: {
      camo: ['#38474f', '#8096a2'],
      gren: 1,
      holst: 1,
      body: '#4e6470',
      pants: '#38474f',
      helm: '#6d8794',
      vest: '#2f3c44',
      gun: 'smg',
      skin: C.skin,
      gog: C.cy,
      pad: '#2f3c44',
      badge: C.cy,
      radio: 1
    },
    gi4_1: {
      camo: ['#38474f', '#8096a2'],
      holst: 1,
      roll: 1,
      body: '#4e6470',
      pants: '#38474f',
      helm: '#6d8794',
      vest: '#2f3c44',
      gun: 'smg',
      skin: C.skind,
      gog: '#ffc928',
      pad: '#2f3c44',
      badge: C.cy,
      pack: '#38474f'
    },
    gi4_2: {
      camo: ['#3f525e', '#8ea4b0'],
      gren: 1,
      holst: 1,
      body: '#586f7c',
      pants: '#38474f',
      helm: '#7d97a4',
      vest: '#2f3c44',
      gun: 'smg',
      skin: '#8a5a34',
      gog: C.cy,
      pad: '#2f3c44',
      badge: C.cy,
      radio: 1
    },
    squad: {
      camo: ['#5d7426', '#c2ab62'],
      roll: 1,
      gren: 1,
      paint: '#5d7426',
      body: '#8aa040',
      pants: C.old,
      helm: '#b9883f',
      vest: '#6b5230',
      gun: 'rifle',
      skin: C.skind,
      beret: '#c8402c',
      pack: '#6b5230',
      badge: C.or,
      stub: 1
    },
    hero: {
      body: '#4b7f96',
      pants: '#34424c',
      helm: C.ol,
      vest: '#35505c',
      gun: 'sniper',
      skin: C.skind,
      scarf: C.or,
      gog: C.cy,
      big: 1.22,
      star: 1,
      pad: '#5f7a35',
      badge: C.ye,
      stub: 1,
      bando: 1,
      glove: '#4a3527'
    },
    viper: {
      vip: 1, // az új grafikán egyedi fej, hajfonat, vállvért, kard: viper.js
      camo: ['#54407c', '#9c86c4'],
      holst: 1,
      body: '#775fa3',
      pants: '#4f4868',
      helm: '#5b3590',
      vest: '#3a4433',
      gun: 'saber',
      skin: '#e2a878',
      beret: '#5b3590',
      hair: '#b23a52',
      patch: 1,
      big: 1.19,
      pad: '#76809a',
      badge: '#7be04a',
      scar: 1,
      coat: 1,
      bad: 1,
      glove: '#3b3846'
    },
    merc: {
      camo: ['#5a1a26', '#b8584a'],
      bando2: 1,
      spike: 1,
      body: C.redd,
      pants: '#4a3038',
      helm: C.red,
      vest: '#5a2230',
      gun: 'rifle',
      skin: C.skin,
      band: C.red,
      bad: 1,
      mask: '#3a2c34'
    },
    merc_1: {
      camo: ['#5a2418', '#b0694a'],
      gren: 1,
      spike: 1,
      body: '#8a3a2c',
      pants: '#4a3038',
      helm: '#5a4a5e',
      vest: '#4a2a20',
      gun: 'rifle',
      skin: C.skind,
      bad: 1,
      beard: '#4a2c1c',
      pad: '#5a4a5e'
    },
    merc_2: {
      camo: ['#5a1a26', '#b8584a'],
      bando2: 1,
      holst: 1,
      body: C.redd,
      pants: '#3a3040',
      helm: C.red,
      vest: '#5a2230',
      gun: 'smg',
      skin: C.skin,
      band: '#ffc928',
      bad: 1,
      patch: 1,
      stub: 1,
      pack: '#4a3038'
    },
    runner: {
      body: '#e0862a',
      pants: '#5a3a2a',
      helm: '#e0862a',
      gun: 'knife',
      skin: C.skin,
      cap: '#5a3a2a',
      bad: 1,
      pack: '#7a4b22',
      thin: 1
    },
    runner_1: {
      body: '#c8782a',
      pants: '#4a3a3a',
      helm: '#e0862a',
      gun: 'knife',
      skin: C.skind,
      cap: '#8f2230',
      bad: 1,
      pack: '#5a4a5e',
      thin: 1,
      glass: 1
    },
    shield: {
      holst: 1,
      body: '#5a4a5e',
      pants: '#3a3040',
      helm: '#6d6676',
      vest: '#3f3546',
      gun: 'club',
      skin: C.skin,
      bad: 1,
      visor: 1,
      shield: 1,
      big: 1.2,
      pad: '#6d6676'
    },
    medic: {
      body: '#efe6d2',
      pants: '#8a4a48',
      helm: '#efe6d2',
      vest: '#d8ccb0',
      gun: 'syringe',
      skin: C.skin,
      cross: 1,
      bad: 1,
      pack: '#efe6d2',
      glass: 1
    },
    mortar: {
      camo: ['#7a5426', '#d0a864'],
      cant: 1,
      body: '#a8783a',
      pants: '#5a4630',
      helm: '#8a6a3a',
      vest: '#5a4630',
      gun: 'tube',
      skin: C.skind,
      bad: 1,
      beard: '#2f2018',
      pack: '#6b5230',
      pad: '#8a6a3a'
    },
    bika: {
      camo: ['#5a4028', '#a8845a'],
      gren: 1,
      body: '#7a5a3a',
      pants: '#4a3a2c',
      helm: '#5a6a38',
      vest: '#3f4a2c',
      gun: 'mini',
      skin: '#d8946a',
      big: 1.42,
      pad: '#5a6a38',
      badge: C.red,
      stub: 1,
      bando: 1,
      glove: '#3a2c24',
      tash: '#5a3418',
      bald: 1,
      band2: C.red
    },
    szikra: {
      body: '#e08a2a',
      pants: '#3f5a78',
      helm: '#ffc928',
      vest: '#3f5a78',
      gun: 'taser',
      skin: '#f2b684',
      big: 1.16,
      hair: '#c8402c',
      gog2: C.cy,
      badge: C.cy,
      lash: 1,
      glove: '#4a3527',
      pack: '#5a6472',
      radio: 1
    },
    bomber: { body: '#c8402c', pants: '#3a3040', helm: '#ffc928', gun: 'none', skin: C.skin, bad: 1, bomb: 1, thin: 1, band: '#ffc928' },
    sniper: {
      camo: ['#3f4a2c', '#93a068'],
      cant: 1,
      body: '#6a7a4a',
      pants: '#4a5230',
      helm: '#6a7a4a',
      vest: '#4a5230',
      gun: 'longsn',
      skin: C.skind,
      bad: 1,
      mask: '#3f4a2c',
      leaf: 1,
      net: 1
    },
    buldo: {
      body: '#7d2430',
      pants: '#3a3040',
      helm: '#5a2230',
      gun: 'mug',
      skin: '#e8a070',
      cap2: '#5a2230',
      beard: '#6a4a34',
      big: 1.35,
      medal: 1,
      pad: C.ye,
      badge: C.ye,
      bad: 1,
      cigar: 1,
      stub: 1
    },
    cmdr: {
      body: '#5f7a35',
      pants: '#3f4f28',
      helm: '#4c6230',
      gun: 'mug',
      skin: C.skin,
      cap2: '#4c6230',
      stache: '#e8e2d4',
      big: 1.25,
      medal: 1,
      pad: '#c79a3e',
      badge: C.red
    }
  };
  const wob = (w, k) => Math.sin(w + k);
  // terepszín: szabálytalan foltok a megadott alakon belül
  const BL = [
    [-10, -4, 7, 4, 0.4],
    [6, 5, 8, 4.5, -0.5],
    [-3, 10, 6, 3.5, 0.2],
    [12, -7, 6, 4, 0.8],
    [0, -11, 7, 3.5, -0.2],
    [-14, 7, 5, 3.5, 1],
    [15, 9, 5, 3, 0.3]
  ];
  function camo(d, cx, cy, k, cols, sk) {
    g.save();
    g.clip(P(d));
    BL.forEach(
      ([x, y, a, b, q], i) =>
        i !== sk &&
        at(
          cx + x * k,
          cy + y * k,
          () =>
            F(
              `M${-a * k} 0Q${-a * k * 0.8} ${-b * k * 1.3} ${-a * k * 0.1} ${-b * k * 0.7}Q${a * k * 0.5} ${-b * k * 1.5} ${a * k} ${-b * k * 0.1}Q${a * k * 0.7} ${b * k * 1.2} 0 ${b * k * 0.8}Q${-a * k * 0.7} ${b * k * 1.3} ${-a * k} 0Z`,
              cols[i % cols.length],
              0.8
            ),
          q
        )
    );
    g.restore();
  }
  // p: { w: járás fázisa vagy null, a: támadás 0..1 vagy null, m: közelharc, d: halál 0..1, t: idő, u: felkészülés a nagy ütésre 0..1 }
  // lövés: hirtelen hátrarúg, aztán lágyan visszaáll; ütés: előbb hátralendül, utána csap (A: 0..1)
  const recoil = (A, m) => {
    if (!A || A >= 1) return 0;
    if (m) return A < 0.22 ? -0.45 * Math.sin((A / 0.22) * (Math.PI / 2)) : A < 0.45 ? -0.45 + (1.45 * (A - 0.22)) / 0.23 : (1 - (A - 0.45) / 0.55) ** 2;
    return A < 0.1 ? A / 0.1 : (1 - (A - 0.1) / 0.9) ** 2.2;
  };
  // elesés: meglökődik, átfordul, koppan és egyet pattan [x, y, dőlés, nyúlás]
  const fall = d => {
    const f = Math.min(1, d * 2.2),
      q = f * f * (3 - 2 * f),
      b = d > 0.46 && d < 0.74 ? Math.sin(((d - 0.46) / 0.28) * Math.PI) : 0;
    return [-q * 20, -Math.sin(f * Math.PI) * 17 - b * 5, -q * 1.45 - b * 0.07, d > 0.4 && d < 0.52 ? 0.88 : 1];
  };
  function man(k, p) {
    const o = LOOK[k],
      w = p.w,
      wk = w !== null && w !== undefined,
      sw = wk ? Math.sin(w) : 0,
      cw = wk ? Math.cos(w) : 0,
      T = p.t || 0,
      br = wk ? 0 : Math.sin(T * 3), // légzés
      bob = wk ? Math.abs(cw) * 4.5 : br * 1.1,
      A = p.a === null || p.a === undefined ? 0 : p.a,
      hit = recoil(A, p.m),
      U = p.u || 0,
      s = o.big || 1,
      th = o.thin ? 0.88 : 1,
      glove = o.glove || (o.mask || o.gog || o.visor ? C.dk : o.skin);
    g.save();
    g.scale(s, s);
    if (p.d !== undefined) {
      const [x, y, r, k] = fall(p.d);
      g.translate(x, y);
      g.scale(1, k);
      g.rotate(r);
      g.translate(0, Math.min(1, p.d * 2.2) * -6);
    }
    const B0 = !o.onlyGun && !o.onlyHead,
      up0 = B0 && !o.onlyBody ? 4 : 0; // ennyivel magasabban van a derék, hogy látsszon a lépés
    if (B0) {
      // onlyGun/onlyBody/onlyHead: csak egy részlet, a felszerelésképekhez
      // lábak: nadrág, térdvédő, bakancs talppal
      const bx = wk ? 2.5 : 6 + U * 4,
        leg = (x, sx, up, c) => {
          const kx = x + sx * 0.5 + up * 0.55,
            ky = -13 - up * 0.7,
            ft = wk ? (up > 0.5 ? up * 0.05 : sx < -7 ? 0.22 : sx > 9 ? -0.2 : 0) : 0; // lábfej: elrugaszkodik, a sarkára érkezik
          X(`M${x} ${-19 - up0}L${kx} ${ky}L${x + sx * 0.85} ${-6 - up}`, 8.5, c);
          O(E(kx + 2, ky, 4.2, 3.8), dk(c, 0.35), { w: 1.8, x: 1.5, y: 2, h: 1 });
          g.save();
          g.translate(x + sx, -up);
          g.rotate(ft);
          g.translate(-x - sx, up);
          O(`M${x + sx - 7} ${-up}q-1 -10 6 -10q7 0 7 4q6 0 6 5q0 2 -2 2Z`, C.blk, { h: 1.4, w: 3 });
          L(`M${x + sx - 6} ${-up - 1}h16`, 2, '#6a5a50');
          L(`M${x + sx - 5} ${-up - 7}h8`, 1.4, '#5a5a66');
          L(`M${x + sx * 0.85 - 1} ${-up - 9}l5 1.500M${x + sx * 0.85} ${-up - 6}l5 1.200`, 1.1, '#c8b898');
          g.restore();
          L(`M${x - 3} ${-18 - up0}l5 2M${kx - 2} ${ky - 4.5}l4 -1`, 1.2, dk(c, 0.45));
        };
      leg(bx, sw * 14, Math.max(0, cw) * 8, dk(o.pants, 0.25));
      leg(-bx, -sw * 14, Math.max(0, -cw) * 8, o.pants);
    }
    g.translate((p.m ? hit * 9 : -hit * 4) - U * 5, -bob - up0 + U * 4 + (p.m ? 0 : hit * 1.2));
    g.rotate((wk ? 0.07 + sw * cw * 0.05 : 0) + (p.m ? hit * 0.2 : -hit * 0.09) - U * 0.16);
    g.scale(th, 1);
    const flut = (sp, a) => Math.sin(T * sp) * a + (wk ? 6 : 0);
    if (B0) {
      if (o.scarf) {
        const f = flut(9, 4);
        O(`M-6 -42Q-24 ${-42 - f} -40 ${-32 - f}L-36 ${-24 - f * 0.6}L-44 ${-15 - f}Q-24 ${-22 + f * 0.3} -8 -32Z`, o.scarf, {
          x: 2,
          y: 4
        });
        L(`M-12 -38Q-24 ${-37 - f} -35 ${-29 - f}M-13 -33Q-26 ${-29 - f} -36 ${-21 - f}`, 1.8, dk(o.scarf, 0.4));
      }
      if (o.coat) {
        const f = flut(7, 3);
        O(`M-14 -26L${-26 - f} ${2 - f * 0.5}L${-15 - f * 0.5} -1L${-9 - f * 0.3} 5L2 -1L4 -14Z`, o.body, { x: 3, y: 5 });
        L(`M-10 -20L${-17 - f * 0.6} -2`, 1.8, dk(o.body, 0.4));
      }
      if (o.hair) {
        const f = flut(8, 4);
        O(
          `M-10 -66Q-26 -66 -30 ${-52 - f * 0.4}Q-33 ${-38 - f * 0.5} -42 ${-28 - f}Q-32 ${-25 - f * 0.7} -25 ${-34 - f * 0.4}Q-18 -44 -10 -50Z`,
          o.hair,
          { x: 4, y: 4 }
        );
        L(`M-15 -61Q-25 -56 -27 ${-46 - f * 0.4}`, 1.8, dk(o.hair, 0.4));
        O(E(-28, -47 - f * 0.4, 3.5), C.ye, { w: 2, h: 1 });
      }
      if (o.pack) {
        O(RR(-27, -45, 17, 28, 5), o.pack, { x: 4, y: 3 });
        O(RR(-29, -31, 11, 11, 3), lt(o.pack, 0.15), { w: 2.2, x: 2, y: 2, h: 1.2 });
        if (o.cross) F('M-22 -42h5v4h4v5h-4v3h-5v-3h-3v-5h3Z', C.red);
        else {
          O(RR(-28, -51, 17, 8, 4), dk(o.pack, 0.18), { w: 2.4, x: 2, y: 3 });
          L('M-22 -51v8M-16 -51v8', 1.8, OUT);
          if (o.roll) {
            O(RR(-31, -57, 21, 9, 4.5), '#c2ab62', { w: 2.2, x: 2, y: 3, h: 1.2 });
            F(E(-28, -52.5, 2, 3), '#8a7638');
            L('M-24 -57v9M-15 -57v9', 1.6, '#5a4628');
          }
        }
        L('M-25 -34h6M-25 -30h5', 1.2, dk(o.pack, 0.45));
      } else if (o.roll) {
        O(RR(-24, -47, 14, 9, 4.5), '#c2ab62', { w: 2.2, x: 2, y: 3, h: 1.2 });
        L('M-19 -47v9', 1.6, '#5a4628');
        O(RR(-23, -38, 12, 17, 4), '#6b5230', { w: 2.4, x: 3, y: 3, h: 1.2 });
        L('M-20 -30h7M-17 -38v17', 1.3, OUT);
      }
      if (o.radio) {
        X(`M-15 -42L${-20 - bob * 0.4} -76`, 1.8, C.std, 3.4);
        F(E(-20 - bob * 0.4, -77, 2.4), C.red);
      }
    }
    // kéz- és fegyverhelyzet
    const gr = p.m ? -0.9 + 1.5 * Math.min(1, A * 2.6) : U ? -1.5 * U : wk ? 0.2 + sw * 0.08 : -0.04 + br * 0.03 - hit * 0.13,
      kick = p.m ? 0 : -hit * 8,
      gx = 6 + kick - U * 6,
      gy = -26 - U * 8,
      H = (x, y) => [gx + x * Math.cos(gr) - y * Math.sin(gr), gy + x * Math.sin(gr) + y * Math.cos(gr)],
      h1 = H(16, 1),
      h2 = H(-6, 5);
    const arm = (x, y, h, c, bx, by) => {
      X(`M${x} ${y}Q${(x + h[0]) / 2 + bx} ${(y + h[1]) / 2 + by} ${h[0]} ${h[1]}`, 7.5, c, 6);
      const q = 0.74,
        mx = (x + h[0]) / 2 + bx,
        my = (y + h[1]) / 2 + by,
        bz = (a, b, d, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * d,
        px = bz(x, mx, h[0], q),
        py = bz(y, my, h[1], q),
        ex = bz(x, mx, h[0], 0.4),
        ey = bz(y, my, h[1], 0.4),
        L2 = Math.hypot(h[0] - mx, h[1] - my) || 1,
        nx = -(h[1] - my) / L2,
        ny = (h[0] - mx) / L2;
      L(`M${r1(px + nx * 4)} ${r1(py + ny * 4)}L${r1(px - nx * 4)} ${r1(py - ny * 4)}`, 3, dk(c, 0.3));
      L(`M${r1(px + nx * 3.5)} ${r1(py + ny * 3.5)}L${r1(px - nx * 3.5)} ${r1(py - ny * 3.5)}`, 1.2, lt(c, 0.35));
      O(E(r1(ex), r1(ey), 3, 2.6), dk(c, 0.16), { w: 1.1, flat: 1 });
    };
    if (B0 && (!o.shield || p.m)) arm(10, -35, h1, dk(o.body, 0.22), 3, 6);
    if (B0) {
      // törzs: zubbony, mellény, zsebek, öv
      O('M-15 -38Q-20 -16 -15 -11Q0 -5 16 -11Q20 -18 15 -38Q0 -43 -15 -38Z', o.body);
      if (o.camo) camo('M-14 -37Q-18 -16 -14 -12Q0 -7 15 -12Q18 -18 14 -37Q0 -41 -14 -37Z', 0, -24, 0.95, o.camo);
      L('M-15 -20q4 2 7 1M13 -22q-3 3 -7 3', 1.3, dk(o.body, 0.4));
      if (o.vest) {
        O('M-9 -39Q-13 -20 -9 -16Q3 -12 14 -17Q16 -28 12 -39Z', o.vest, { w: 2, x: 4, y: 3, h: 1.5 });
        L('M-10 -30Q2 -27 14 -31', 1.5, dk(o.vest, 0.4));
        for (const x of [-7, 0, 7]) {
          O(RR(x - 0.5, -28, 6, 7.5, 1.5), lt(o.vest, 0.14), { w: 1.5, x: 1.5, y: 1.5, h: 0.8 });
          L(`M${x - 0.2} -25.500h5.400`, 1, dk(o.vest, 0.4));
          F(E(x + 2.5, -24, 0.7), C.ye);
        }
        if (o.gren) {
          O(E(10, -33.5, 3, 3.4), '#5d7426', { w: 1.3, x: 1, y: 1, h: 0.8 });
          L('M10 -37v-2h3', 1.3, OUT);
        }
        if (o.vest) {
          L('M-7 -39l1 9M8 -39l0 9', 2, dk(o.vest, 0.3));
          F(E(-6.5, -33, 1) + E(8, -33, 1), C.st);
        }
      } else {
        L('M1 -39V-14', 1.8, dk(o.body, 0.4));
        O(RR(4, -33, 8, 8, 2), lt(o.body, 0.1), { w: 1.6, x: 1.5, y: 2, h: 0.8 });
      }
      if (o.bando) {
        X('M-13 -37L13 -17', 4, C.woodd, 3.6);
        for (let i = 0; i < 5; i++) O(RR(-10.5 + i * 5, -37.5 + i * 4, 3, 6, 1), C.ye, { w: 1.2, flat: 1 });
      }
      L('M-16 -14Q0 -8 17 -14', 5, '#4a2e1c');
      L('M-15 -15.500Q0 -9.500 16 -15.500', 1.3, '#8a6238');
      O(RR(0, -14.5, 6.5, 6, 1.5), C.ye, { w: 1.6, x: 1, y: 1.5, h: 1 });
      O(RR(-14, -15, 7, 8, 2), '#6b4a2c', { w: 1.8, x: 2, y: 2, h: 1 });
      if (o.cant) {
        O(E(-13, -10, 5, 5.5), '#8a7a4a', { w: 1.9, x: 2, y: 2, h: 1 });
        L('M-13 -15.500v-2.500M-17 -11h8', 1.5, OUT);
      }
      if (o.holst) {
        O('M8 -11h8l1 9q-4 3 -8 0Z', '#4a2e1c', { w: 1.9, x: 2, y: 2, h: 1 });
        L('M9 -7.500h7', 1.3, '#8a6238');
      }
      if (o.bando2) {
        X('M13 -38L-12 -17', 3.6, '#5a3a20', 3);
        for (let i = 0; i < 5; i++) O(RR(9 - i * 4.9, -38.5 + i * 4, 2.6, 5.5, 1), C.ye, { w: 1.1, flat: 1 });
      }
      if (o.medal)
        for (let i = 0; i < 4; i++) {
          F(`M${-1 + i * 4.5} -34h3v4h-3Z`, i % 2 ? C.red : C.bl);
          O(E(0.5 + i * 4.5, -28 + i * 0.4, 2.2), i % 2 ? C.wh : C.ye, { w: 1.2, h: 0.8, x: 1, y: 1 });
        }
      if (o.stub || o.vest) O('M-11 -41Q2 -34 14 -41L12 -36Q2 -31 -9 -36Z', lt(o.body, 0.12), { w: 1.8, x: 2, y: 1.5, h: 1 });
      if (o.scarf) O('M-13 -44Q2 -33 17 -43L14 -35Q2 -28 -12 -35Z', o.scarf, { w: 2.6, x: 3, y: 3 });
      if (o.exo) {
        L('M-15 -36Q-22 -24 -15 -12M15 -36Q22 -24 16 -12', 5.5, OUT);
        L('M-15 -36Q-22 -24 -15 -12M15 -36Q22 -24 16 -12', 2.6, '#dfe8ec');
        O(E(3, -27, 5), C.cy, { w: 2, x: 1.5, y: 1.5, h: 1 });
        F(E(3, -27, 2.2), '#fff');
      }
      if (o.cross2) {
        O(RR(-24, -24, 12, 11, 2), '#fff3d8', { w: 2, x: 2, y: 2, h: 1 });
        F('M-19.500 -22.500h3v3h3v3h-3v3h-3v-3h-3v-3h3Z', C.red);
      }
      if (o.bomb) {
        for (const x of [-9, -1, 7]) {
          O(RR(x, -34, 7, 17, 2.5), C.red, { w: 2, x: 2, y: 2, h: 1 });
          L(`M${x + 3.5} -34q1 -5 4 -5`, 1.6, OUT);
        }
        L('M-10 -26H15', 3, '#4a3a30');
        const f = Math.sin(T * 30);
        F(E(11, -40, 3 + f), '#ffe25a');
        F(E(11, -40, 1.5), '#fff');
      }
    }
    // fej
    const hy = -55,
      bl = T % 3.1 > 2.97;
    if (!o.onlyGun && !o.onlyBody)
      at(
        2,
        0,
        () => {
          O(`M-17 ${hy}Q-18 -72 1 -73Q20 -73 19 ${hy + 1}Q18 -39 2 -39Q-16 -39 -17 ${hy}Z`, o.skin, { x: 5, y: 4 });
          F(E(11, -49.5, 3.6, 2.2) + E(-2, -49, 3.6, 2.2), '#e0603a', 0.28);
          O(E(-10, -53, 3.6, 4.6), o.skin, { w: 2, x: 1.5, y: 1.5, h: 1 });
          L('M-10.500 -54.500q-2 1.500 0 3', 1.2, dk(o.skin, 0.4));
          g.save();
          g.clip(P('M-16 -55Q-17 -71 1 -72Q19 -72 18 -54Q17 -40 2 -40Q-15 -40 -16 -55Z'));
          F('M-20 -70H24V-59Q2 -67 -20 -57Z', OUT, 0.22);
          F(E(-3, -44, 6, 2.2), lt(o.skin, 0.55), 0.45);
          if (o.paint)
            F(
              'M-6 -53l8 1.500v2.200l-8 -1.500ZM-6 -49.500l7 1.500v2l-7 -1.500ZM15 -51.500l6 -1v2.200l-6 1ZM15 -48l5 -1v2l-5 1Z',
              o.paint,
              0.85
            );
          g.restore();
          L('M10 -53.500q3.200 1.600 .4 3', 1.6, dk(o.skin, 0.45));
          F(E(10.5, -52.5, 1), lt(o.skin, 0.7));
          if (o.stub) F('M-6 -46Q4 -41 16 -47Q15 -39.500 4 -39.500Q-5 -40 -6 -46Z', dk(o.skin, 0.4), 0.4);
          if (o.beard)
            O('M-13 -52Q-8 -47 0 -49Q8 -52 13 -48Q17 -48 18 -52Q19 -36 3 -35Q-12 -36 -13 -52Z', o.beard, { w: 2, x: 4, y: 3, h: 1.2 });
          if (o.mask) {
            O('M-16 -53Q2 -46 19 -52Q17 -38 2 -38Q-14 -38 -16 -53Z', o.mask, { w: 2, x: 4, y: 3, h: 1.2 });
            L('M4 -46h9M5 -43h7', 1.2, lt(o.mask, 0.25));
          }
          if (p.d !== undefined && p.d > 0.1) L('M3 -59l5 5m0 -5l-5 5M12 -59l5 5m0 -5l-5 5', 2.4, OUT);
          else if (o.visor) {
            O('M-6 -63H20V-50H-4Z', C.dk, { w: 2.4, flat: 1 });
            F('M-1 -60h8v5h-8ZM10 -60h8v5h-8Z', '#ffb02e');
            F('M-1 -60h8v1.600h-8ZM10 -60h8v1.600h-8Z', '#fff2b0');
          } else if (o.gog) {
            O('M-10 -63H21Q23 -51 16 -51H-4Q-12 -52 -10 -63Z', C.dk, { w: 2.4, flat: 1 });
            F(E(3, -57, 5.4, 4) + E(14, -57, 4.9, 4), o.gog);
            F(E(4, -55.5, 4, 2.2) + E(15, -55.5, 3.6, 2.2), dk(o.gog, 0.25), 0.6);
            F(E(1.2, -58.8, 1.7) + E(12.2, -58.8, 1.7), '#fff');
            L('M-10 -58L-17 -60', 3, C.dk);
          } else {
            const e2 = o.patch;
            if (bl) L('M2 -56h5M12 -56h4', 2, OUT);
            else {
              F(E(5, -56, 3.4, 4) + (e2 ? '' : E(13.8, -56, 3, 4)), '#fff');
              F(E(5.8, -55.8, 2.2, o.bad ? 2.6 : 3.2) + (e2 ? '' : E(14.3, -55.8, 2, o.bad ? 2.6 : 3.2)), OUT);
              F(E(5.2, -57.2, 0.9) + (e2 ? '' : E(13.7, -57.2, 0.9)), '#fff');
            }
            if (e2) {
              O(E(14, -56, 4.2, 4.5), C.blk, { w: 1.2, flat: 1 });
              L('M17 -59L20 -63M10 -58L-14 -64', 1.8, OUT);
            }
            if (o.bad) {
              F('M0 -62L9 -59L9 -61L1 -65Z' + (e2 ? '' : 'M19 -62L11 -59L11 -61L18 -65Z'), OUT);
              L('M0 -63L8.500 -59.800' + (e2 ? '' : 'M19 -63L11.500 -59.800'), 2.6, OUT);
            } else L('M1 -61.500q4 -2.500 8 -.5M11.500 -62q3 -1.800 6 0', 2.2, dk(o.skin, 0.7));
            if (o.lash) L('M1 -58l-3 -2M18 -57l3 -2M2 -56l-3 0', 1.7, OUT);
            if (o.glass) {
              L(E(5, -56, 5) + E(14, -56, 4.6), 1.8, '#4a3a30');
              F(E(5, -56, 4) + E(14, -56, 3.8), '#bfeef0', 0.4);
            }
          }
          if (o.scar) L('M15 -63L17 -50', 1.6, '#b8443a');
          if (o.lash) L('M6 -46.500Q10 -43.500 14 -47', 2.6, '#b8203a');
          else if (!o.mask && !o.stache && !o.beard)
            L(U ? 'M5 -46h9' : o.bad ? 'M5 -45.500Q10 -48.500 14 -45.500' : hit ? 'M6 -46h7' : 'M5 -46.500Q9 -43.500 14 -46.500', 2, OUT);
          if (o.tash) O('M3 -47.500Q9 -53 16 -47.500Q9 -46 3 -47.500Z', o.tash, { w: 1.2, flat: 1 });
          if (o.stache) {
            O('M0 -49Q5 -55 9 -51Q14 -55 19 -49Q14 -45 9 -48Q5 -45 0 -49Z', o.stache, { w: 2, x: 2, y: 2 });
          }
          if (o.cigar) {
            X('M13 -45L24 -43', 3.6, '#7a4b22', 3);
            F(E(25, -43, 2.2), '#ff7a2e');
            L('M27 -47q4 -4 0 -8q-3 -4 2 -8', 2, '#ffffff88');
          }
          // fejfedő
          if (o.cow) {
            O('M-16 -62Q-20 -84 -6 -86Q2 -80 10 -86Q24 -84 20 -63Q2 -70 -16 -62Z', o.cow, { x: 6, y: 5 });
            O('M-34 -64Q-16 -58 2 -67Q22 -60 38 -68Q32 -52 16 -56Q2 -60 -12 -53Q-28 -52 -34 -64Z', o.cow, { x: 3, y: 4 });
            L('M-16 -65Q2 -73 20 -66', 4, dk(o.cow, 0.5));
            F(E(4, -70, 2.4), C.ye);
          } else if (o.bald) {
            L('M-12 -68Q-4 -74 6 -73', 2.6, '#ffffff66');
            O('M-19 -64Q0 -74 21 -64L20 -58Q0 -67 -18 -57Z', o.band2 || C.red, { w: 2.4, x: 2, y: 2, h: 1 });
            O('M-19 -62l-12 -4l3 6l-6 5l15 -1Z', o.band2 || C.red, { w: 2.2, x: 2, y: 2, h: 1 });
            if (o.helm !== '#5a6a38' && o.helm) O('M-20 -64Q-22 -83 2 -84Q25 -84 23 -65Q2 -73 -20 -64Z', o.helm, { x: 6, y: 5 });
          } else if (o.cap) {
            O('M-18 -60Q-18 -79 2 -79Q19 -79 19 -62Q0 -68 -18 -60Z', o.cap);
            L('M0 -79Q-4 -72 -3 -66M10 -77Q12 -71 11 -65', 1.5, dk(o.cap, 0.4));
            O('M10 -66Q26 -68 33 -61Q24 -58 12 -61Z', o.cap, { w: 2.8, x: 2, y: 2 });
            F(E(1, -79, 2), dk(o.cap, 0.4));
          } else if (o.cap2) {
            O('M-22 -66Q-24 -84 4 -86Q28 -84 25 -66Q2 -74 -22 -66Z', o.cap2);
            O('M-19 -68Q3 -76 24 -67L23 -63Q3 -71 -18 -63Z', '#2f3a20', { w: 2, x: 2, y: 2, h: 1 });
            O('M-14 -65Q8 -72 29 -61Q20 -57 8 -61Q-4 -64 -14 -65Z', C.blk, { w: 2.4, x: 2, y: 2 });
            L('M-12 -65.500Q8 -70 24 -62.500', 1.2, '#8a8a98');
            F('M4 -83l2.500 5h5l-4 3.500l1.500 5l-5 -3l-5 3l1.500 -5l-4 -3.500h5Z', C.ye);
          } else if (o.beret) {
            O('M-19 -62Q-28 -82 -4 -84Q24 -84 20 -65Q0 -72 -19 -62Z', o.beret);
            O('M-19 -62Q0 -72 20 -65L20 -61.500Q0 -68 -18 -58.500Z', dk(o.beret, 0.35), { w: 1.8, flat: 1 });
            L('M-17 -72Q-8 -79 6 -78', 2, lt(o.beret, 0.35));
            O(E(11, -74, 3.8), o.badge || C.ye, { w: 1.6, x: 1, y: 1, h: 1 });
            if (o.hair) O('M15 -64Q22 -60 20 -50Q24 -58 22 -65Z', o.hair, { w: 1.8, flat: 1 });
          } else {
            O('M-20 -58Q-22 -83 2 -84Q25 -84 23 -59Q2 -68 -20 -58Z', o.helm, { x: 6, y: 5 });
            if (o.camo) camo('M-18 -61Q-20 -81 2 -82Q23 -82 21 -62Q2 -70 -18 -61Z', 1, -73, 1.05, o.camo, 4);
            if (o.band3) {
              L('M-18.500 -65Q2 -75 21.500 -66', 4, dk(o.helm, 0.45));
              L('M-18.500 -65Q2 -75 21.500 -66', 1.3, lt(o.helm, 0.15));
              O(RR(6, -74.5, 7, 6.5, 1), '#fff3d8', { w: 1.3, x: 1, y: 1, h: 0.7 });
              F('M8.700 -73.500l.8 1.700h1.800l-1.500 1.100l.6 1.800l-1.700 -1.100l-1.700 1.100l.6 -1.800l-1.500 -1.100h1.800Z', C.red);
            }
            L('M-19 -61.500Q2 -71.500 22 -62.500', 1.7, dk(o.helm, 0.42));
            F(E(-8, -76, 5.5, 2.6), '#fff', 0.3);
            for (const [x, y] of [
              [-14, -65],
              [17, -66]
            ])
              F(E(x, y, 1.3), dk(o.helm, 0.55));
            if (o.net) L('M-10 -78Q-4 -72 -6 -66M3 -83Q5 -75 3 -68M14 -80Q14 -73 13 -67M-17 -70Q2 -79 21 -71', 1.3, dk(o.helm, 0.35));
            if (o.leaf)
              for (const [x, y, r] of [
                [-9, -83, -0.5],
                [-3, -86, 0.2],
                [12, -84, 0.7]
              ])
                at(x, y, () => O('M0 3Q-6 -3 0 -10Q6 -3 0 3Z', '#5fae2a', { w: 1.8, x: 1.5, y: 1.5, h: 1 }), r);
            if (o.tac) {
              O(RR(-4, -90, 13, 8, 2), C.dk, { w: 2.2, x: 2, y: 2 });
              F(E(9, -86, 2.2), '#5fe06a');
              O(RR(-21, -62, 8, 12, 3), C.dk, { w: 2.2, x: 2, y: 2 });
              L('M-14 -52Q-4 -42 8 -43', 2, OUT);
            }
            if (o.gog2) {
              O('M-13 -74H20Q23 -64 14 -64H-7Q-15 -66 -13 -74Z', C.dk, { w: 2.2, flat: 1 });
              F(E(-1, -69, 5, 3.6) + E(12, -69, 5, 3.6), o.gog2);
              F(E(-2.5, -70.5, 1.5) + E(10.5, -70.5, 1.5), '#fff');
            }
            if (o.star)
              O('M2 -83l2.600 5.200h5.500l-4.400 3.700l1.600 5.500l-5.300 -3.200l-5.300 3.200l1.600 -5.500l-4.400 -3.700h5.500Z', C.ye, {
                w: 1.6,
                x: 1,
                y: 1.5,
                h: 1
              });
            if (o.cross) F('M0 -80h5v4h4v5h-4v3h-5v-3h-4v-5h4Z', C.red);
            if (o.visor) {
              L('M-18 -66Q2 -74 21 -66', 3, dk(o.helm, 0.4));
              L('M2 -84V-70', 3, dk(o.helm, 0.25));
            }
            if (!o.mask && !o.visor && !o.beard) {
              L('M-14 -59Q-12 -45 -3 -40.500', 2.2, OUT);
              L('M-14 -59Q-12 -45 -3 -40.500', 1.1, '#a8784a');
              O(E(-4.5, -41.5, 1.8), C.ye, { w: 1, flat: 1 });
            }
          }
          if (o.band) {
            const f = Math.sin(T * 9) * 3;
            O(`M-19 -66L-34 ${-71 + f}L-31 ${-64 + f * 0.5}L-37 ${-57 + f}L-19 -60Z`, o.band, { w: 2.6, x: 2, y: 2 });
            O('M-20 -65Q2 -75 23 -65L23 -60Q2 -69 -20 -59Z', o.band, { w: 2, x: 2, y: 2, h: 1 });
          }
        },
        (wk ? -0.04 * sw : 0) + (p.m ? hit * 0.05 : 0) + U * 0.08
      );
    // fegyver és kezek
    if (!o.onlyBody && !o.onlyHead)
      at(
        gx,
        gy,
        () => {
          if (p.m && A < 0.8 && A > 0.05) {
            g.save();
            g.globalAlpha = 0.75 * (1 - A);
            L('M10 -44A46 46 0 0 1 46 6', o.gun === 'saber' ? 13 : 9, o.gun === 'saber' ? '#d8ffb0' : '#ffffff');
            g.restore();
          }
          if (o.gunf) o.gunf(A, T);
          else if (o.gun === 'rifle') {
            X('M-8 1L34 -2', 5, C.std);
            O('M-14 -2h16l2 7h-12l-5 5h-6Z', C.wood, { w: 2.6, x: 2, y: 2, h: 1.2 });
            O('M8 2h7l2 10h-6Z', C.dk, { w: 2.2, x: 2, y: 2, h: 1 });
            X('M20 -.5H27', 6, C.woodd, 3);
            L('M29 -5v-3M-2 -4h8', 2.2, OUT);
            L('M-6 -.5L30 -3', 1.3, '#9aa6b2');
          } else if (o.gun === 'smg') {
            X('M-6 0H26', 7, C.dk);
            O('M5 4h7l3 11h-7Z', C.std, { w: 2.4, x: 2, y: 2, h: 1 });
            X('M-6 0h-7', 4, C.std, 5);
            O(RR(2, -9, 10, 5, 1.5), C.std, { w: 2, h: 1, x: 1, y: 1 });
            L('M-3 -1.500H24', 1.3, '#7a8694');
            F(E(24, 0, 1.6), '#ff5a3a');
          } else if (o.gun === 'sniper') {
            X('M-10 1L52 -4', 5, C.std);
            L('M4 -1.500L48 -5', 1.3, '#9aa6b2');
            O('M-20 -3h22l2 8h-14l-6 6h-8Z', C.wood, { w: 2.6, x: 2, y: 2, h: 1.2 });
            O('M6 2h7l1 9h-6Z', C.dk, { w: 2.2, x: 2, y: 2, h: 1 });
            X('M0 -9L22 -10.500', 6, C.dk, 5);
            O(E(23, -10.5, 3.8), C.std, { w: 2, flat: 1 });
            F(E(23.5, -10.5, 2.5), C.cy);
            X('M46 -4h8', 7, C.dk, 5);
            L('M30 1l-3 8M32 1l4 8', 2, OUT);
            L('M24 -1l0 6M27 -1.300l0 6', 2.2, C.or);
          } else if (o.gun === 'carb') {
            X('M-6 0H36', 6, C.dk);
            O('M-18 -4h16l2 8h-10l-4 4h-7Z', C.ol, { w: 2.6, x: 2, y: 2, h: 1.2 });
            O('M6 3h7l3 13h-7Z', C.std, { w: 2.4, x: 2, y: 2, h: 1 });
            X('M4 -8h11', 5, C.dk, 4);
            F(E(17, -8, 2.2), C.or);
            X('M18 3v6', 4, C.dk, 4);
            L('M32 0h7', 3.4, C.st);
            L('M-2 -1.500H32', 1.3, '#7a8694');
          } else if (o.gun === 'longsn') {
            X('M-10 1L70 -7', 5, C.dk);
            L('M4 -1.500L66 -8', 1.3, '#9aa6b2');
            O('M-22 -3h24l2 8h-15l-6 6h-9Z', '#4a5a38', { w: 2.6, x: 2, y: 2, h: 1.2 });
            O('M6 2h8l1 10h-7Z', C.dk, { w: 2.2, x: 2, y: 2, h: 1 });
            X('M-3 -10L26 -13', 8, C.dk, 5);
            O(E(28, -13, 5), C.std, { w: 2, flat: 1 });
            F(E(28.5, -13, 3.4), C.red);
            X('M64 -6.500h10', 9, C.dk, 5);
            L('M42 -1l-6 14M44 -1l7 13', 3.4, OUT);
          } else if (o.gun === 'xbow') {
            X('M-14 2L34 -4', 6, C.woodd);
            O('M-20 -2h16l2 8h-10l-5 5h-6Z', C.wood, { w: 2.6, x: 2, y: 2, h: 1.2 });
            L('M30 -4Q34 -22 22 -30M30 -4Q38 12 28 22', 8, OUT);
            L('M30 -4Q34 -22 22 -30M30 -4Q38 12 28 22', 4, C.ye);
            L('M22 -30L6 -1L28 22', 1.5, '#fff3d8');
            X('M8 -4L42 -8', 3, C.st, 3);
            O(E(44, -8.5, 6), C.red, { w: 2.4, x: 2, y: 2, h: 1.2 });
            F(E(44, -8.5, 2.2), C.ye);
          } else if (o.gun === 'mini') {
            const w = A ? T * 50 : 0;
            O(RR(-16, -10, 26, 20, 5), C.std, { w: 2.8, x: 4, y: 4 });
            for (let i = 0; i < 3; i++) {
              const y = Math.sin(w + i * 2.09) * 6;
              X(`M8 ${y}H44`, 3.6, i === 1 ? C.st : C.dk, 3.4);
            }
            O(RR(24, -9, 6, 18, 2), C.dk, { w: 2, x: 1, y: 2 });
            O(RR(40, -9, 6, 18, 2), C.dk, { w: 2, x: 1, y: 2 });
            O(E(-6, 12, 9, 8), C.ol, { w: 2.6, x: 3, y: 3 });
            L('M2 10Q10 14 8 4', 4, OUT);
            L('M2 10Q10 14 8 4', 2, C.ye);
            X('M-6 -12Q0 -18 8 -12', 3.4, C.dk, 3.4);
            if (A) F(E(50, 0, 5), '#ffb02e');
          } else if (o.gun === 'shotgun') {
            X('M-4 -3H30M-4 4H30', 5.5, C.std);
            O('M-20 -5h20l1 12h-12l-5 4h-6Z', C.wood, { w: 2.6, x: 2, y: 3, h: 1.2 });
            O(RR(12, 3, 14, 8, 3), C.woodd, { w: 2.4, x: 2, y: 2, h: 1 });
            F(E(31, -3, 2) + E(31, 4, 2), OUT);
          } else if (o.gun === 'flameg') {
            X('M-4 0H30', 8, C.dk);
            O('M26 -8L42 -6V6L26 8Z', C.or, { w: 2.6, x: 2, y: 3 });
            O(RR(0, 5, 16, 9, 4), C.red, { w: 2.6, x: 3, y: 2 });
            L('M-6 4Q-20 14 -26 -4', 5.5, OUT);
            L('M-6 4Q-20 14 -26 -4', 2.6, C.ye);
            F(E(45, 0, 3 + Math.sin(T * 30) * 1), '#4fb8f0');
            if (A) {
              F('M44 -7Q66 -14 84 -4Q72 4 84 8Q62 14 44 7Z', '#ff8a2e');
              F('M44 -4Q58 -8 70 -2Q60 4 44 4Z', '#ffe25a');
            }
          } else if (o.gun === 'taser') {
            O('M-6 -7H22L26 -2V5H4L2 15H-7Z', C.ye, { w: 2.8, x: 3, y: 3 });
            O(RR(2, -4, 12, 6, 2), C.dk, { w: 1.6, flat: 1 });
            F(E(8, -1, 1.8), C.cy);
            X('M26 -3h7M26 4h7', 2.4, C.st, 3);
            if (A || Math.sin(T * 14) > 0.7) L('M34 -3l3 3l-3 2l4 3', 2, '#4fe0f0');
          } else if (o.gun === 'nail') {
            O('M-6 -9H18V5H6L4 17H-6Z', C.or, { w: 2.8, x: 3, y: 3 });
            O(RR(16, -6, 14, 8, 2), C.std, { w: 2.4, x: 2, y: 2 });
            O('M8 4L26 10L24 17L6 11Z', C.dk, { w: 2.2, x: 2, y: 2 });
            L('M30 -2h6', 2.4, C.st);
            L('M-2 -5H12', 1.6, '#ffd0a0');
          } else if (o.gun === 'glove') {
            at(16, 0, () => {
              O('M-12 -8H4Q14 -8 15 0Q14 9 4 9H-12Z', C.std, { w: 2.8, x: 3, y: 4 });
              L('M4 -8V-13M9 -7L13 -12M13 -3L19 -5', 5, OUT);
              L('M4 -8V-13M9 -7L13 -12M13 -3L19 -5', 2.4, C.st);
              O(E(0, 0, 4.5), C.cy, { w: 1.8, h: 1, x: 1, y: 1 });
              const z = Math.floor(T * 16) % 3;
              L(`M14 -11l${3 + z} -4l-1 5l6 ${z - 3}`, 2, '#bff4ff');
            });
            X('M4 1H-2', 7, C.std, 5);
          } else if (o.gun === 'tube') {
            at(
              4,
              -10,
              () => {
                O('M-34 -9L30 -16Q36 -10 32 2L-32 10Q-38 0 -34 -9Z', C.std, { x: 2, y: 6 });
                O(E(31, -7, 5, 9.5), '#1c1418', { w: 2.6, flat: 1 });
                L('M-20 -10v18M4 -13v19', 3, dk(C.std, 0.4));
                O('M30 -14L44 -13Q52 -8 44 -2L31 0Z', C.red, { w: 2.6, x: 2, y: 3 });
              },
              -0.35
            );
          } else if (o.gun === 'saber') {
            at(14, 0, () => {
              O('M4 -3Q24 -8 44 -17Q36 -1 6 4Z', '#dfe8ec', { w: 2.8, x: 1, y: 4, h: 1.5 });
              L('M10 -1Q26 -5 38 -12', 1.3, '#8fa0ac');
              F('M30 -8L44 -17L36 -5Z', '#7be04a', 0.8);
              X('M2 -8Q7 0 3 8', 3.5, C.ye, 4);
              X('M-7 1h6', 5, C.woodd, 4);
            });
          } else if (o.gun === 'knife') {
            at(12, -2, () => {
              O('M0 -3L24 -5Q29 -1 22 3L0 3Z', '#d8e0e4', { w: 2.8, x: 2, y: 3, h: 1.5 });
              L('M4 0L20 -1.500', 1.2, '#8fa0ac');
              X('M-6 0h5', 6, C.woodd, 5);
              X('M0 -5v9', 2.4, C.ye, 3);
            });
          } else if (o.gun === 'club') {
            if (!o.shield || p.m) {
              X('M-4 0L34 -8', 7, C.blk);
              L('M2 -2L32 -8.500', 1.5, '#6a6a78');
            }
          } else if (o.gun === 'syringe') {
            at(8, -1, () => {
              O(RR(-4, -5, 24, 10, 3), '#e8fff0', { w: 2.8, x: 2, y: 3 });
              F(RR(-2, -3, 13, 6, 2), '#5fe06a');
              L('M4 -4v3M9 -4v3M14 -4v3', 1.2, OUT);
              X('M20 0h10', 2, '#d8e0e4', 4);
              X('M-10 0h5M-10 -5v10', 3, C.std, 4);
            });
          } else if (o.gun === 'mug' && !o.cigar) {
            at(16, -2, () => {
              O('M-6 -9h13v14q0 3 -3 3h-7q-3 0 -3 -3Z', C.wh, { w: 2.8, x: 3, y: 2 });
              F(E(0.5, -9, 5, 1.6), '#5a3418');
              X('M8 -5q6 0 6 4q0 4 -6 4', 2.4, C.wh, 4);
              F('M-2 -3l1.800 1.800l1.800 -1.800l1.800 1.800l-3.600 3.800l-3.600 -3.800Z', C.red);
              L(`M-2 -14q-3 -4 0 -7q3 -4 0 -8M4 -14q-3 -4 0 -7`, 2, '#ffffff99');
            });
          }
          if (!o.onlyGun && o.gun !== 'mug' && o.gun !== 'glove') {
            O(E(16, 1, 5), glove, { w: 2.8, x: 2, y: 2, h: 1.2 });
            L('M14 -2.500l1 4M17 -3l1 4', 1.2, dk(glove, 0.45));
          }
        },
        gr
      );
    if (o.shield)
      at(
        24 + hit * 8,
        -30,
        () => {
          O('M-10 -27Q2 -32 13 -27Q17 4 13 28Q2 33 -10 28Q-14 2 -10 -27Z', '#77808c', { x: 5, y: 5 });
          L('M-7 -24Q2 -28 10 -24Q13 4 10 25Q2 29 -7 25Q-10 2 -7 -24Z', 1.5, '#a9b4c0');
          O('M-5 -20h13v8h-13Z', '#a9d8e0', { w: 2.2, flat: 1 });
          F('M-4 -19h5l-4 6h-1Z', '#fff', 0.7);
          F('M-7 0L10 -3V4L-7 7ZM-7 13L10 10V16L-7 19Z', C.ye);
          F('M-6 -23l2 3M8 22l-3 2', OUT);
          for (const [x, y] of [
            [-6, -23],
            [9, -23],
            [-6, 24],
            [9, 24]
          ])
            F(E(x, y, 1.5), OUT);
          L('M2 -8l5 5M-3 -6l3 8', 1.3, '#5a6472');
        },
        wk ? sw * 0.03 : 0
      );
    if (B0) {
      // közelebbi kar, vállvédő, karjelvény
      arm(-11, -34, h2, o.body, -5, 5);
      O(E(h2[0], h2[1], 5.4), glove, { w: 2.8, x: 2, y: 2, h: 1.2 });
      if (o.pad) {
        O('M-19 -32Q-19 -43 -9 -42Q-1 -41 -3 -31Q-11 -27 -19 -32Z', o.pad, { w: 2.6, x: 3, y: 3, h: 1.5 });
        L('M-16 -32Q-10 -30 -5 -32.500', 1.4, dk(o.pad, 0.45));
        F(E(-14, -37, 0.9) + E(-7.5, -38, 0.9), dk(o.pad, 0.6));
      } else if (o.spike) {
        O('M-18 -32Q-19 -41 -10 -41Q-3 -40 -4 -31Q-11 -28 -18 -32Z', '#6d6676', { w: 2.3, x: 3, y: 3, h: 1.3 });
        O('M-15 -39l1 -7l5 6Z', '#c8c4cc', { w: 1.5, x: 1, y: 1, h: 0.7 });
      }
      if (o.badge) O('M-15 -33h7v5l-3.500 3l-3.500 -3Z', o.badge, { w: 1.5, x: 1, y: 1, h: 0.8 });
    }
    g.restore();
  }
  // ---------------------------------------------------------------- JÁRMŰVEK (oldalról, enyhén felülről)
  const wheel = (x, y, r, a, c) => {
    O(E(x, y, r), '#3b3438', { x: 3, y: 4, h: 1.5 });
    O(E(x, y, r * 0.5), c || '#b9b0a0', { w: 2, x: 2, y: 2, h: 1.2 });
    at(x, y, () => L(`M0 ${-r * 0.38}V${r * 0.38}M${-r * 0.38} 0H${r * 0.38}`, 2.4, OUT), a);
    L(E(x, y, r * 0.8), 1.5, '#57505a');
  };
  function bike(p) {
    const a = p.w || 0,
      b = Math.abs(Math.sin(a)) * 2.5;
    at(
      0,
      0,
      () => {
        wheel(-30, -16, 16, a);
        wheel(34, -16, 16, a);
        at(0, -b, () => {
          X('M34 -18L24 -50', 5, C.st);
          O('M-34 -34Q-30 -46 -12 -42L4 -48Q22 -50 24 -40L16 -22Q0 -14 -14 -20Z', C.red, { x: 6, y: 6 });
          O(E(-2, -24, 11, 9), C.std, { x: 3, y: 3 });
          X('M-14 -18h-24', 5, C.st);
          O('M-34 -42h22v7h-20Z', C.blk, { w: 2.6 });
          F('M-2 -42L12 -45L8 -36L-4 -34Z', C.ye);
          L('M-8 -28H5M-9 -24H6M-8 -20H4', 1.6, OUT);
          L('M-28 -38Q-20 -42 -12 -39', 2, lt(C.red, 0.5));
          X('M-36 -17l-6 -2', 6, '#8d98a3', 4);
          O(RR(-42, -58, 16, 14, 3), '#7a4b22', { w: 2.4, x: 3, y: 3 });
          L('M-42 -52h16M-35 -58v14', 1.6, OUT);
          O(E(29, -44, 6, 6), '#fff0a0', { w: 2.8, flat: 1 });
          at(-8, -30, () => {
            g.save();
            rider(p);
            g.restore();
          });
          X('M10 -56l14 -2', 4, C.dk, 5);
        });
      },
      p.air ? -0.1 : 0
    );
  }
  function rider(p) {
    O('M-14 -34Q-20 -10 -10 -4Q6 0 12 -10Q18 -22 10 -36Q-2 -40 -14 -34Z', '#4a3038');
    O('M-4 -8Q12 -10 20 2L12 8Q2 2 -8 2Z', '#3a2c34', { w: 2.8 });
    X('M4 -26L20 -24', 7, '#4a3038');
    O(E(23, -25, 5), C.blk, { w: 2.6 });
    O(E(3, -48, 16, 15), C.red, { x: 5, y: 5 });
    O('M4 -54H20Q21 -44 16 -42H6Z', C.dk, { w: 2.4, flat: 1 });
    F('M8 -51l8 0l-3 4l-5 0Z', '#ffb02e');
    const f = Math.sin((p.t || 0) * 14) * 4;
    O(`M-10 -38L-34 ${-42 + f}L-30 ${-35 + f * 0.4}L-36 ${-28 + f}L-10 -30Z`, C.or, { w: 2.6, x: 2, y: 2 });
  }
  function jeep(p) {
    const a = p.w || 0,
      b = Math.sin(a) * 1.5,
      A = p.a ? Math.sin(Math.min(1, p.a * 2) * 3.14) : 0;
    wheel(-40, -17, 17, a);
    wheel(46, -17, 17, a);
    O('M-66 -26H70V-20H-66Z', C.dk, { w: 2.6, flat: 1 });
    at(0, b, () => {
      O(RR(-78, -58, 14, 30, 4), '#4a3f3a', { x: 3, y: 3 });
      O(
        'M-70 -28Q-72 -54 -58 -56L-46 -58L-36 -82Q-10 -88 12 -80L28 -56Q62 -56 72 -44Q76 -32 72 -26L66 -26Q62 -44 46 -44Q30 -44 26 -24H-20Q-24 -44 -40 -44Q-56 -44 -60 -26Z',
        '#e8952e',
        { x: 7, y: 8 }
      );
      O('M-34 -58L-27 -75H-8V-58Z', '#aee6ea', { w: 2.6, x: 4, y: 3 });
      O('M0 -58V-75H9L19 -58Z', '#aee6ea', { w: 2.6, x: 4, y: 3 });
      L('M-4 -56V-28', 2.4, OUT);
      F('M-70 -30L-60 -36L-52 -30ZM24 -29L36 -35L50 -30L62 -36L70 -28Z', '#8a5a2c', 0.5);
      at(-18, -58, () => {
        g.save();
        g.beginPath();
        g.rect(-12, -16, 24, 15);
        g.clip();
        O(E(0, -5, 8, 8), C.skin, { w: 2, x: 2, y: 2, h: 1 });
        O('M-10 -6Q-10 -16 0 -16Q10 -16 10 -7Q0 -11 -10 -6Z', C.red, { w: 2, x: 2, y: 2, h: 1 });
        F(E(3, -4, 1.4), OUT);
        g.restore();
      });
      L('M-24 -72L-31 -60M12 -73L16 -63', 2, '#ffffffcc');
      L('M-54 -52L-24 -53M4 -53L26 -52', 1.8, lt('#e8952e', 0.6));
      for (const [x, y] of [
        [-50, -48],
        [-28, -34],
        [2, -34],
        [20, -48],
        [60, -50]
      ])
        F(E(x, y, 1.7), dk('#e8952e', 0.55));
      L('M8 -44H14', 2.6, OUT);
      O('M-20 -47l13 -2l-3 12l-10 2Z', '#a8321f', { w: 1.6, flat: 1 });
      F('M-15 -45l2 3l3 -1l-1 3l2 2l-3 0l-2 3l-1 -4l-3 -1l3 -2Z', C.wh);
      O(RR(-54, -78, 16, 9, 3), '#6b5230', { w: 2.4, x: 2, y: 2 });
      L('M66 -52v8M70 -51v7', 2, OUT);
      O(E(67, -42, 5, 6), '#fff0a0', { w: 2.4, flat: 1 });
      O(RR(66, -34, 12, 9, 3), C.std, { w: 2.6 });
      X('M-14 -84v-10', 5, C.dk);
      at(-14, -98, () => {
        X(`M${8 - A * 6} 0H${46 - A * 6}`, 6, C.std);
        O(RR(-14, -8, 28, 16, 4), C.dk, { x: 4, y: 4 });
        F(E(2, -1, 3), C.or);
      });
    });
  }
  function treads(L0, H, a) {
    O(RR(-L0, -H, L0 * 2, H, H * 0.48), '#4a4248', { x: 6, y: 7 });
    const n = Math.round(L0 / 17);
    for (let i = 0; i < n; i++) {
      const x = -L0 + H * 0.5 + (i * (L0 * 2 - H)) / (n - 1);
      O(E(x, -H * 0.47, H * 0.27), '#a89c90', { w: 2.4, x: 2, y: 3, h: 1.2 });
      F(E(x, -H * 0.47, 2.4), OUT);
    }
    const st = 11,
      o = (((a * 3.5014) % st) + st) % st;
    g.save();
    g.clip(P(RR(-L0, -H, L0 * 2, H, H * 0.48)));
    for (let x = -L0 - st; x < L0 + st; x += st) {
      L(`M${r1(x + o)} ${-H - 2}v7`, 3.4, '#8a7f86');
      L(`M${r1(x - o + st)} -5v7`, 3.4, '#241c22');
    }
    g.restore();
  }
  function tank(p) {
    const a = p.w || 0,
      b = Math.sin(a) * 1.2,
      A = p.a ? Math.max(0, 1 - p.a * 2.5) : 0;
    treads(84, 34, a);
    at(-A * 4, b, () => {
      O('M-90 -32L-70 -58H58L86 -40L80 -30Z', '#c23a34', { x: 8, y: 7 });
      L('M-60 -45H66', 2.4, dk('#c23a34', 0.4));
      for (let i = 0; i < 9; i++) F(E(-62 + i * 15, -40, 1.8), dk('#c23a34', 0.55));
      F('M-88 -33L-74 -40L-56 -34L-30 -39L-8 -33ZM40 -33L58 -39L80 -33Z', '#7a4b22', 0.55);
      for (let i = 0; i < 3; i++) O(RR(34 + i * 12, -56, 9, 9, 1.5), '#5a525a', { w: 2, x: 2, y: 2, h: 1 });
      O(E(74, -43, 5, 5), '#fff0a0', { w: 2.2, flat: 1 });
      X('M-56 -60h20', 4, C.wood, 3);
      O(RR(-80, -52, 18, 14, 3), '#6d5a40', { w: 2.8 });
      X(`M${30 - A * 12} -78L${96 - A * 12} -84`, 11, C.st);
      X(`M${88 - A * 12} -83.500L${102 - A * 12} -85`, 16, C.std);
      O('M-44 -56Q-48 -92 -16 -98H14Q42 -94 44 -56Z', '#d94a3e', { x: 10, y: 7 });
      O('M-18 -96Q-16 -110 0 -110Q16 -110 17 -96Z', '#7d2430', { x: 4, y: 4 });
      F('M-6 -90L14 -86L10 -74Q-4 -72 -10 -82Z', C.wh);
      F('M30 -86L18 -84L19 -75Q28 -74 32 -82Z', C.wh);
      F(E(6, -80, 3.2) + E(24, -79, 3), OUT);
      L('M-10 -94L14 -88M36 -91L18 -87', 4, OUT);
      for (let i = 0; i < 5; i++) F(`M${-14 + i * 10} -66l5 9l5 -9Z`, C.wh);
      X('M-34 -92L-42 -124', 2, C.dk, 4);
      {
        const f = Math.sin((p.t || 0) * 9) * 3;
        O(`M-42 -124L-62 ${-120 + f}L-58 ${-114 + f}L-63 ${-107 + f}L-40 -112Z`, C.red, { w: 2.2, x: 2, y: 2 });
      }
      L('M-30 -84Q-22 -94 -8 -95', 2.4, lt('#d94a3e', 0.5));
      for (const [x, y] of [
        [-36, -66],
        [-38, -76],
        [38, -66]
      ])
        F(E(x, y, 1.8), dk('#d94a3e', 0.55));
      O(E(-4, -104, 5, 3), C.dk, { w: 1.8, flat: 1 });
      at(-2, -112, () => {
        O(E(0, -5, 9, 8.5), C.skin, { w: 2.4, x: 2, y: 2 });
        O('M-11 -6Q-11 -17 0 -17Q12 -17 12 -7Q0 -11 -11 -6Z', '#3a2c34', { w: 2.4, x: 3, y: 3 });
        O('M-2 -10H11V-5H0Z', C.dk, { w: 1.6, flat: 1 });
        F('M1 -9h4v2.500h-4ZM7 -9h3v2.500h-3Z', '#ffb02e');
      });
    });
  }
  function boss(p) {
    const a = p.w || 0,
      b = Math.sin(a * 0.7) * 2,
      t = p.t || 0,
      A = p.a ? Math.max(0, 1 - p.a * 2) : 0;
    at(0, 0, () => {
      (root.DR.track || treads)(118, 50, a, 6);
      at(0, b, () => {
        X('M-90 -104V-150', 13, C.std);
        X('M-66 -104V-138', 11, C.std);
        O('M-126 -46L-116 -108H26L70 -84L104 -78V-46Z', C.ye, { x: 12, y: 10 });
        for (let i = 0; i < 7; i++) F(`M${-112 + i * 30} -60l12 -14h13l-12 14Z`, OUT, 0.85);
        for (const [x, y] of [
          [-108, -98],
          [-70, -98],
          [-40, -98],
          [10, -98],
          [-112, -54],
          [94, -70],
          [60, -78]
        ])
          F(E(x, y, 2.6), dk(C.ye, 0.55));
        L('M-106 -84L-70 -86M-20 -90L8 -92', 3, lt(C.ye, 0.6));
        F('M-124 -48L-110 -58L-88 -50L-60 -57L-34 -49L-6 -56L20 -48L52 -55L78 -48Z', '#7a4b22', 0.5);
        L('M-84 -92l12 8l-4 6M62 -66l10 4', 2, dk(C.ye, 0.5));
        X('M-54 -52V-96M-42 -52V-96', 2.6, C.std, 3);
        L('M-54 -62h12M-54 -72h12M-54 -82h12', 3, OUT);
        O('M80 -80l12 -4v14l-12 4Z', '#fff0a0', { w: 2.6, flat: 1 });
        O('M-34 -106V-168Q-30 -176 -18 -176H34Q46 -176 48 -164L56 -104Z', '#b8433a', { x: 10, y: 8 });
        O('M-18 -160H30Q36 -160 38 -150L42 -122H-18Z', '#aee6ea', { w: 3, x: 6, y: 5 });
        at(8, -106, () => {
          g.save();
          g.beginPath();
          g.rect(-24, -56, 60, 42);
          g.clip();
          O('M-14 -8Q-16 -28 6 -28Q26 -28 26 -8Z', '#6a2430', { w: 3 });
          O(E(7, -34, 15, 14), C.skin);
          O('M-10 -38Q-10 -54 8 -54Q24 -54 25 -40Q8 -46 -10 -38Z', '#5a2230', { w: 3 });
          L('M0 -39L8 -35M20 -39L13 -35', 3, OUT);
          F(E(6, -32, 2) + E(15, -32, 2), OUT);
          O('M0 -25Q8 -30 18 -25L14 -21H4Z', C.woodd, { w: 2, flat: 1 });
          g.restore();
        });
        O('M-40 -174H56V-184H-40Z', '#7d2430');
        F('M-14 -156L2 -158L-10 -128L-16 -128Z', '#fff', 0.35);
        for (const x of [-30, -30]) F(E(x, -112, 2.4) + E(x + 80, -112, 2.4) + E(x, -140, 2.4), dk('#b8433a', 0.55));
        O('M54 -178l14 4v8l-14 -3Z', '#fff0a0', { w: 2.4, flat: 1 });
        O(E(-24, -190, 9, 7), (t * 2) % 1 > 0.5 ? '#ffde5a' : '#c8402c', { w: 3 });
        X('M36 -112L92 -120', 13, C.st);
        X(`M${86 - A * 8} -119L${104 - A * 8} -121`, 19, C.std);
        X('M60 -52L118 -40', 13, C.std);
        at(128, -4 + Math.sin(a * 0.5) * 2, () => {
          O('M-14 -92Q10 -88 18 -74Q4 -46 20 -4L-8 0Q-22 -44 -14 -92Z', C.st, { x: 8, y: 6 });
          L('M-10 -80L10 -74M-14 -50L4 -48M-12 -22L8 -20', 3, dk(C.st, 0.4));
          for (let i = 0; i < 3; i++) O(`M${-6 + i * 8} -2l4 11l4 -11Z`, C.std, { w: 2.4, flat: 1 });
        });
      });
    });
  }
  function apc(p) {
    const a = p.w || 0,
      b = Math.sin(a) * 1.5;
    for (const x of [-56, -20, 18, 54]) wheel(x, -14, 15, a);
    at(0, b, () => {
      O('M-84 -20L-88 -46L-72 -72H40L80 -44L78 -22Z', '#6d6a5a', { x: 9, y: 8 });
      F('M-80 -24L-60 -32L-40 -24L-10 -31L14 -24L40 -31L70 -24Z', '#7a4b22', 0.5);
      L('M-78 -46H72', 2.2, dk('#6d6a5a', 0.4));
      for (let i = 0; i < 4; i++) {
        O(RR(-62 + i * 24, -64, 15, 11, 2), i === 2 ? '#ffb02e' : '#2f2a2a', { w: 2.2, flat: 1 });
        if (i !== 2) {
          F(E(-55 + i * 24, -58, 3.4), C.skin);
          L(`M${-58 + i * 24} -59h6`, 1.6, OUT);
        }
      }
      O('M46 -66L62 -46H40L36 -66Z', '#aee6ea', { w: 2.4, x: 3, y: 3 });
      O('M-34 -42h22v18h-22Z', '#5a5648', { w: 2.2, x: 3, y: 3 });
      F('M-26 -39l3 5h6l-5 3.500l2 6l-6 -3.500l-5 3.500l1.500 -6l-5 -3.500h6Z', C.red);
      O(E(76, -34, 4.5), '#fff0a0', { w: 2.2, flat: 1 });
      for (const x of [-74, -44, 0, 30]) F(E(x, -50, 1.8), OUT);
      O('M-40 -72Q-38 -90 -20 -90Q-4 -90 -2 -72Z', '#5a5648', { x: 5, y: 4 });
      X('M-6 -82H26', 6, C.std);
      X('M-66 -72V-104', 2, C.dk, 4);
      O('M-66 -104l-16 4l16 6Z', C.red, { w: 2 });
    });
  }
  // Acélpók: hat lépő láb, lila-vörös páncélkupola
  function spider(p) {
    const w = p.w || 0,
      t = p.t || 0,
      A = p.a ? Math.max(0, 1 - p.a * 2) : 0,
      bob = Math.sin(w * 2) * 3;
    const leg = (sx, i, back) => {
      const ph = w * 2 + i * 2.09 + (back ? Math.PI : 0),
        up = Math.max(0, Math.sin(ph)) * 18,
        fx = sx * (62 + i * 34) + Math.cos(ph) * 12,
        kx = sx * (46 + i * 26),
        ky = -104 + i * 12;
      const c = back ? '#5a2a3a' : '#8f2f3f';
      X(`M${sx * 24} -78L${kx} ${ky - up * 0.4}`, 13, c);
      X(`M${kx} ${ky - up * 0.4}L${fx} ${-10 - up}`, 10, dk(c, 0.12));
      O(E(kx, ky - up * 0.4, 9), C.st, { w: 3, x: 3, y: 3 });
      O(`M${fx - 11} ${2 - up}L${fx - 6} ${-16 - up}H${fx + 6}L${fx + 11} ${2 - up}Z`, C.dk, { w: 3, x: 3, y: 2 });
      if (!back) F(`M${fx - 4} ${-12 - up}h8v3h-8Z`, C.ye);
    };
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (i % 2) leg(s, i, 1);
    at(0, bob, () => {
      O('M-58 -70Q-60 -46 0 -42Q60 -46 58 -70Z', C.std, { x: 10, y: 6 });
      O('M-64 -72Q-66 -132 0 -136Q66 -132 64 -72Q0 -56 -64 -72Z', '#b83a44', { x: 15, y: 11, h: 4 });
      O('M-46 -112Q0 -132 46 -112L40 -100Q0 -116 -40 -100Z', '#ffc928', { w: 2.6, x: 3, y: 4 });
      for (let i = 0; i < 5; i++) F(`M${-32 + i * 16} ${-104 - Math.sin(((i + 0.5) / 5) * 3.14) * 10}l6 -8h6l-6 8Z`, OUT);
      const e = Math.sin(t * 2.5) > 0.94;
      for (const [x, y, r] of [
        [8, -90, 11],
        [34, -88, 9],
        [-12, -84, 6],
        [50, -82, 5]
      ]) {
        O(E(x, y, r), OUT, { flat: 1, w: 1.5 });
        F(E(x, y, r * 0.72, e ? 1.5 : r * 0.72), i3(A));
        F(E(x - r * 0.25, y - r * 0.3, r * 0.22), '#fff');
      }
      for (const [x, y] of [
        [-52, -80],
        [-44, -96],
        [56, -96],
        [-30, -68],
        [26, -66]
      ])
        F(E(x, y, 2.4), dk('#b83a44', 0.55));
      X(`M24 -70L${70 - A * 8} -66`, 12, C.st);
      X(`M${64 - A * 8} -66H${82 - A * 8}`, 18, C.std);
      O(RR(-30, -152, 26, 18, 4), C.std, { x: 5, y: 4 });
      X('M-17 -150V-172', 3, C.std, 4);
      O(E(-17, -176, 5), (t * 2) % 1 > 0.5 ? '#ffde5a' : C.red, { w: 2.6 });
      O(E(14, -142, 16, 9), '#aee6ea', { w: 3, x: 4, y: 3 });
    });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (!(i % 2)) leg(s, i, 0);
  }
  const i3 = A => (A > 0.1 ? '#fff6c0' : '#ff5a2a');
  function drone(p, c, e, big) {
    const t = p.t || 0,
      s = big || 1;
    g.save();
    g.scale(s, s);
    at(
      0,
      0,
      () => {
        for (const x of [-26, 26]) {
          L(`M0 -2L${x} -9`, 9, OUT);
          L(`M0 -2L${x} -9`, 3.4, C.std);
          O(RR(x - 4, -16, 8, 11, 2), C.std, { w: 2.4 });
          const f = Math.sin(t * 60 + x) * 6;
          g.save();
          g.globalAlpha = 0.6;
          F(E(x, -17, 19 + f * 0.3, 4.5), '#e8f2f2');
          g.restore();
          L(`M${x - 16 - f} -17H${x + 16 + f}`, 2.4, OUT);
        }
        O('M-17 -4Q-16 -16 0 -16Q16 -16 17 -4Q14 11 0 12Q-14 11 -17 -4Z', c, { x: 5, y: 5 });
        L('M-13 -8Q-6 -13 3 -13', 2, lt(c, 0.6));
        F('M-15 0l5 -2v7l-4 -1Z', e, 0.85);
        X('M-8 -15l-3 -8', 1.8, C.std, 2.6);
        F(E(-11, -24, 2), C.red);
        O(E(5, -1, 7), OUT, { w: 1, flat: 1 });
        F(E(5, -1, 5), e);
        F(E(3, -3, 1.8), '#fff');
        X('M-8 11l-3 6M8 11l3 6', 2.4, C.std, 4);
      },
      Math.sin(t * 2.3) * 0.05
    );
    g.restore();
  }
  // ---------------------------------------------------------------- TORNYOK
  // térbeli doboz a forgó felső részekhez: a = irány, q = emelés
  function box3(a, q, b, col, pl) {
    if (pl === 2) return null;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      cq = Math.cos(q),
      sq = Math.sin(q),
      T = (x, y, z) => {
        const X1 = x * cq - z * sq,
          Z1 = x * sq + z * cq;
        return [X1 * ca - y * sa, X1 * sa + y * ca, Z1];
      },
      S = v => [v[0], v[1] * 0.6 - v[2] * 0.8],
      [x0, x1, y0, y1, z0, z1] = b;
    const fs = [
        [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0], 'f'],
        [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0], 'b'],
        [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], 's'],
        [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], 's'],
        [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], 't']
      ],
      vis = [];
    for (const f of fs) {
      const n = T(...f[4]);
      if (n[1] * 0.8 + n[2] * 0.6 > 0.02) vis.push([f, n]);
    }
    g.lineJoin = 'round';
    for (const [f] of vis) {
      const d = P2(f.slice(0, 4).map(p => S(T(...p))));
      g.lineWidth = 6.8;
      g.strokeStyle = OUT;
      g.stroke(d);
    }
    for (const [f, n] of vis) {
      const d = P2(f.slice(0, 4).map(p => S(T(...p))));
      g.fillStyle = f[5] === 't' ? lt(col, 0.18) : n[0] > 0.35 ? dk(col, 0.36) : n[0] < -0.5 ? lt(col, 0.05) : dk(col, 0.14);
      g.fill(d);
      g.lineWidth = 2;
      g.stroke(d);
      const K = f.slice(0, 4),
        B = (u, v) => S(T(...[0, 1, 2].map(i => (K[0][i] * (1 - u) + K[1][i] * u) * (1 - v) + (K[3][i] * (1 - u) + K[2][i] * u) * v))),
        fc = g.fillStyle,
        q1 = B(0.12, 0.14),
        q2 = B(0.88, 0.14),
        q3 = B(0.88, 0.86),
        q4 = B(0.12, 0.86);
      g.lineCap = 'round';
      g.lineWidth = 1.5;
      g.strokeStyle = 'rgba(42,23,18,.42)';
      g.stroke(P2([q1, q2, q3, q4]));
      g.lineWidth = 1.8;
      g.strokeStyle = 'rgba(255,246,200,.5)';
      {
        const m = B(0.05, 0.95),
          n1 = B(0.95, 0.95);
        g.beginPath();
        g.moveTo(...m);
        g.lineTo(...n1);
        g.stroke();
      }
      if (f[5] === 's' && !pl) {
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(42,23,18,.75)';
        g.beginPath();
        for (let i = 0; i < 4; i++) {
          const m = B(0.2 + i * 0.085, 0.32),
            n1 = B(0.2 + i * 0.085, 0.68);
          g.moveTo(...m);
          g.lineTo(...n1);
        }
        g.stroke();
      }
      g.fillStyle = OUT;
      for (const m of [B(0.06, 0.1), B(0.94, 0.1), B(0.94, 0.9), B(0.06, 0.9)]) {
        g.beginPath();
        g.arc(m[0], m[1], 1.3, 0, TAU);
        g.fill();
      }
      g.strokeStyle = OUT;
    }
    return (x, y, z) => S(T(x, y, z));
  }
  const P2 = q => {
    const p = new Path2D();
    q.forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1])));
    p.closePath();
    return p;
  };
  const cyl = (rx, ry, y, h, c, o) => {
      O(`M${-rx} ${y - h}V${y}A${rx} ${ry} 0 0 0 ${rx} ${y}V${y - h}Z`, c, { x: rx * 0.32, y: 0, h: 0, ...o });
      O(E(0, y - h, rx, ry), lt(c, 0.2), { x: -4, y: -3, h: 0 });
    },
    plate = (x, y, w, h, c, k) => {
      O(`M${x - w / 2 + k} ${y - h}H${x + w / 2 + k * 0.4}L${x + w / 2} ${y}H${x - w / 2}Z`, c, { x: 4, y: 4, h: 2 });
    },
    lamp = (x, y, w, c) => {
      O(RR(x - w / 2, y - 4, w, 8, 2), c || C.ye, { w: 2.4, flat: 1 });
      F(`M${x - w / 2 + 2} ${y - 2}h${w - 4}v1.500h${-(w - 4)}Z`, '#fff8c8');
    };
  // a tornyok körüli kitaposott föld: DR.land a pálya tája (az építéskor a view.js állítja)
  const SOILS = {
    ruin: ['#5f5668', '#8d8390', '#2c2434'],
    snow: ['#8fa9d4', '#dfeafa', '#5f7fb8'],
    sand: ['#a9683a', '#d9a05a', '#8a5a2a']
  };
  function ground() {
    const q = (MAP.CEL && G2.on && SOILS[DR.land]) || ['#c79a4e', '#dcb564', '#5f7d1e'];
    F(
      'M-104 2Q-98 -22 -70 -27L-58 -34L-40 -31L-16 -38L10 -33L34 -37L58 -30L78 -26L102 -4L98 14L72 26L48 32L20 30L-8 36L-40 31L-70 27L-96 14Z',
      q[0]
    );
    F('M-90 2Q-84 -18 -56 -23Q0 -34 60 -23Q88 -12 88 4Q80 22 40 26Q-10 30 -56 23Q-88 14 -90 2Z', q[1]);
    L('M-104 2q-6 -8 -4 -14M-96 14q-10 -2 -12 -8M102 -4q6 -6 5 -12M98 14q9 -2 11 -8M-70 27q-6 2 -9 -2M72 26q7 3 11 -1', 5, q[2]);
  }
  let PNT = null;
  const pc = c => PNT || c; // PNT: a torony festése (menüben választható)
  // kezelő feje (egyszer kirajzolva, mert minden képkockán kell)
  const HEADS = new Map();
  function headSpr(k) {
    let c = HEADS.get(k);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 300;
      const old = g;
      g = c.getContext('2d');
      g.scale(3, 3);
      g.translate(46, 98);
      LOOK.__h = { ...LOOK[k], onlyHead: 1, big: 1 };
      man('__h', { t: 1 });
      g = old;
      HEADS.set(k, c);
    }
    return c;
  }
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
    pebb = (x, y, s) => at(x, y, () => O('M-6 1Q-7 -5 -1 -6Q6 -6 6 0Q3 4 -6 1Z', '#b5ab98', { w: 1.9, x: 2, y: 2, h: 1 }), 0, s || 1);
  function foot(l, c) {
    c = pc(c); // közös páncélozott talp, a te terveid alapján
    F(E(8, 10, 84, 30), '#2a1712', 0.28);
    cyl(74, 25, 4, 14, C.dk);
    for (const [x, k] of [
      [-56, 6],
      [56, -6],
      [-31, 3],
      [31, -3],
      [0, 0]
    ])
      plate(x, 27 - Math.abs(x) * 0.33, x ? 24 : 32, 26, Math.abs(x) > 40 ? C.std : c, k);
    cyl(56, 19, -12, 12 + l * 3, c);
    for (const x of [-60, -40, 40, 60]) F(E(x, 21 - Math.abs(x) * 0.3, 2), OUT, 0.8);
    for (const x of [-22, 22]) {
      F(`M${x - 8} 10l5 -9h5l-5 9ZM${x + 1} 10l5 -9h4l-4 9Z`, C.ye, 0.85);
    }
    L('M-46 -10Q-20 4 6 5', 2, lt(c, 0.5));
    for (let i = 0; i < 7; i++) {
      const q = -48 + i * 16;
      F(E(q, -13 + Math.cos(q / 38) * 15, 1.7), OUT, 0.7);
    }
    if (l > 1) {
      O(RR(30, -22, 16, 13, 2), C.std, { w: 2.2, x: 2, y: 2 });
      L('M33 -18h10M33 -14h10', 1.5, OUT);
      L('M46 -14Q62 -12 60 6', 2.6, OUT);
    }
    {
      const h = 12 + l * 3;
      for (const x of [-41, -27, 27, 41]) {
        const y = -12 + Math.sqrt(1 - (x * x) / 3136) * 19;
        L(`M${x} ${y - h + 2}V${y - 2}`, 1.5, dk(c, 0.42));
      }
      L(`M-55 ${-10 - h * 0.35}Q0 ${12 - h * 0.35} 55 ${-10 - h * 0.35}`, 1.3, dk(c, 0.34));
      for (let i = 0; i < 3; i++) L(`M${-51 + i * 4} ${-9 + i * 1.5 - h * 0.3}v5`, 1.6, OUT);
    } // illesztések, szellőzőrács
    for (const [x, y] of [
      [-66, 12],
      [-22, 25],
      [24, 25],
      [65, 12]
    ])
      F(`M${x - 7} ${y}q7 -5 14 0v3h-14Z`, '#8a5f34', 0.5);
    if (l > 1) {
      L('M-72 6Q-84 14 -92 8', 4.4, OUT);
      L('M-72 6Q-84 14 -92 8', 2, l > 3 ? C.or : '#5a6472');
    }
    lamp(0, 16, 16, C.ye);
    if (l > 1) {
      lamp(-32, 7, 9, C.or);
      lamp(32, 7, 9, C.or);
    }
    if (l > 2)
      for (const x of [-48, 48]) {
        O(`M${x - 9} -4V-30L${x} -36L${x + 9} -30V-4Z`, C.st, { x: 5, y: 3 });
        F(E(x, -26, 2.4), OUT);
      }
    if (l > 3) {
      L('M-55 -20Q0 2 55 -20', 7, C.or);
      L('M-55 -24.500Q0 -2.500 55 -24.500M-55 -15.500Q0 6.500 55 -15.500', 2, OUT);
    }
    if (l > 3)
      for (const x of [-68, 68]) {
        O(`M${x - 7} 12V-14L${x} -22L${x + 7} -14V12Q${x} 16 ${x - 7} 12Z`, C.st, { w: 2.6, x: 4, y: 2 });
        L(`M${x - 4} -6h8M${x - 4} 0h8`, 2, C.or);
      }
    return -26 - l * 3;
  }
  const TOP = {
    gun: l => -26 - l * 3,
    rocket: l => -26 - l * 3,
    radar: l => [0, -52, -62, -70, -78][l],
    dock: l => -36 - l * 5,
    bar: () => 0
  };
  Object.assign(TOP, {
    flame: l => -26 - l * 3,
    cryo: l => -26 - l * 3,
    tesla: l => -22 - l * 3,
    rail: l => -26 - l * 3,
    sat: l => -26 - l * 3
  });
  const TB = {
    flame(l) {
      ground();
      foot(l, '#a8502c');
      for (const s of l > 1 ? [-1, 1] : [1]) {
        O(`M${s * 38 - 8} 0V-20Q${s * 38} -28 ${s * 38 + 8} -20V0Q${s * 38} 5 ${s * 38 - 8} 0Z`, C.red, { w: 2.8, x: 4, y: 1 });
        L(`M${s * 38 - 7} -11h14`, 2.4, C.ye);
      }
      if (l > 3) F('M-52 -20q4 -12 8 0q5 -16 10 0q4 -10 8 1ZM26 -19q4 -10 8 0q5 -16 10 0q4 -12 8 0Z', '#ff9a2e');
    },
    cryo(l) {
      ground();
      foot(l, '#7fb0c8');
      for (const [x, h] of [
        [-46, 16],
        [-38, 10],
        [44, 14],
        [50, 9]
      ].slice(0, l > 1 ? 4 : 2))
        O(`M${x - 6} -6L${x} ${-10 - h - l * 2}L${x + 6} -6Q${x} -2 ${x - 6} -6Z`, '#dff8ff', { w: 2.4, x: 3, y: 2 });
      F(E(0, 24, 40, 5), '#e8fbff', 0.5);
    },
    tesla(l) {
      ground();
      foot(l, '#7a6a88');
      for (const x of [-34, 34]) {
        O(RR(x - 9, -26, 18, 22, 3), '#4a4058', { w: 2.6, x: 3, y: 3 });
        F(`M${x + 1} -23l-5 9h4l-2 8l7 -11h-4l2 -6Z`, C.ye);
      }
    },
    rail(l) {
      ground();
      foot(l, '#5a7a6a');
      X('M-52 -10Q-30 6 0 6', 4, C.cy, 4);
      if (l > 1)
        for (const x of [-42, 42]) {
          O(RR(x - 8, -24, 16, 20, 3), C.std, { w: 2.6, x: 3, y: 2 });
          F(`M${x - 4} -19h8v3h-8ZM${x - 4} -13h8v3h-8Z`, C.cy);
        }
    },
    sat(l) {
      ground();
      foot(l, '#8a8f9a');
      O(RR(-50, -36, 24, 22, 3), C.dk, { w: 2.8, x: 4, y: 3 });
      F('M-46 -32h16v9h-16Z', '#5fe06a');
      L('M-44 -27l4 -3l3 4l5 -4', 1.5, OUT);
      if (l > 1) {
        X(`M42 -18V${-58 - l * 4}`, 3, C.std, 5);
        L(`M42 ${-56 - l * 4}q8 -6 8 -14M42 ${-56 - l * 4}q14 -8 14 -24`, 2.2, C.or);
      }
    },
    gun(l) {
      ground();
      foot(l, C.ol);
      if (l < 3)
        for (let i = 0; i < 5; i++)
          O(`M${-46 + i * 19} ${-24 - l * 3 + Math.sin(((i + 0.5) / 5) * 3.14) * 12}q8 -5 16 0q5 5 0 10q-8 4 -16 0q-5 -5 0 -10Z`, C.tan, {
            w: 2.8,
            x: 3,
            y: 3
          });
    },
    rocket(l) {
      ground();
      foot(l, '#6f8794');
      cyl(24, 9, -24 - l * 3, 8, C.dk);
    },
    radar(l) {
      ground();
      foot(l, '#a59a80');
      const h = -TOP.radar(l) - 26;
      O(`M-22 -28L-9 ${-26 - h}H9L22 -28Q0 -18 -22 -28Z`, C.std, { x: 9, y: 2 });
      L(`M-16 -36L10 ${-26 - h * 0.5}M16 -36L-10 ${-26 - h * 0.5}`, 2.6, OUT);
      O(RR(-52, -46, 26, 26, 4), C.wh, { x: 6, y: 4 });
      F('M-47 -40h16v7h-16Z', C.cy);
      L('M-47 -40h16v7h-16Z', 2, OUT);
      if (l > 1) {
        X(`M44 -26V${-66 - l * 6}`, 3, C.std, 5);
        O(E(44, -70 - l * 6, 5), C.red, { w: 2.6, h: 1.5 });
      }
      if (l > 3) {
        X('M-44 -44V-92', 3, C.std, 5);
        O('M-56 -96Q-44 -84 -32 -96Z', C.wh, { w: 2.6 });
      }
    },
    dock(l) {
      ground();
      foot(l, C.old);
      const y = -24 - l * 5;
      cyl(50, 18, -14, 8 + l * 5, C.ol);
      O(E(0, y, 44, 15), C.dk, { x: -3, y: -3, h: 0 });
      L(E(0, y, 33, 11), 2.6, C.ye);
      L(`M-8 ${y - 5}L-10 ${y + 5}M8 ${y - 5}L10 ${y + 5}M-9 ${y}H9`, 4, C.wh);
      for (const x of [-50, 50]) {
        X(`M${x} -20V${y - 14}`, 5, C.std);
        O(E(x, y - 17, 5), C.or, { w: 2.6, h: 1.5 });
      }
    },
    bar(l, p) {
      ground();
      F(E(8, 10, 84, 28), '#2a1712', 0.28);
      const H = 44 + l * 8,
        w = 62,
        c = l > 1 ? pc([0, C.wood, C.ol, C.con, '#5b7280'][l]) : C.wood,
        r = PNT ? dk(PNT, 0.3) : [0, '#7a8a3a', '#5d7426', '#7d5a34', '#38474f'][l];
      O(`M${-w} 12L${-w + 5} ${-H}H${w - 5}L${w} 12Q0 30 ${-w} 12Z`, c, { x: 20, y: 4 });
      if (l < 2) L(`M-56 -30Q0 -16 56 -30M-58 -12Q0 4 58 -12`, 2.6, dk(c, 0.5));
      else
        for (const [x, y] of [
          [-44, -30],
          [-30, -12],
          [34, -34],
          [44, -14],
          [-46, 0]
        ])
          L(`M${x} ${y}h15v8h-15Z`, 2, dk(c, 0.45));
      const op = p && p.open ? 1 : 0;
      O('M-20 21V-20Q-20 -34 0 -34Q20 -34 20 -20V21Q0 25 -20 21Z', C.st, { x: 5, y: 4 });
      O('M-14 21V-18Q-14 -27 0 -27Q14 -27 14 -18V21Q0 24 -14 21Z', op ? '#1c1216' : C.woodd, { w: 2.6, x: 4, y: 3 });
      if (!op) {
        L('M0 -26V22', 2.4, OUT);
        F(E(5, 0, 2), C.ye);
      }
      O(
        `M${-w - 9} ${-H + 4}Q${-w + 8} ${-H - 32} -20 ${-H - 38}H20Q${w - 8} ${-H - 32} ${w + 9} ${-H + 4}Q0 ${-H + 20} ${-w - 9} ${-H + 4}Z`,
        r,
        { x: 16, y: 7, h: 3 }
      );
      L(
        `M-42 ${-H - 26}Q-52 ${-H - 8} -52 ${-H + 8}M-16 ${-H - 37}Q-20 ${-H - 8} -20 ${-H + 13}M16 ${-H - 37}Q20 ${-H - 8} 20 ${-H + 13}M42 ${-H - 26}Q52 ${-H - 8} 52 ${-H + 8}`,
        2.6,
        dk(r, 0.45)
      );
      for (const x of [-40, 40]) lamp(x, -18, 14, C.ye);
      L(`M-46 ${-H - 14}Q-20 ${-H - 30} 10 ${-H - 32}`, 2.6, lt(r, 0.5));
      O(`M-38 ${-H - 14}l15 -4l3 13l-15 4Z`, lt(r, 0.18), { w: 1.7, x: 2, y: 2, h: 1 });
      L(`M-36 ${-H - 11}l2 -1M-34 ${-H - 3}l2 -1M-24 ${-H - 15}l1 2`, 1.4, OUT);
      for (const x of [-49, 33]) {
        O(RR(x, -H * 0.62, 16, 14, 2), '#ffd97a', { w: 2.2, flat: 1 });
        L(`M${x + 8} ${-H * 0.62}v14M${x} ${-H * 0.62 + 7}h16`, 1.5, OUT);
        O(RR(x - 3, -H * 0.62 + 13, 22, 4, 1), lt(c, 0.2), { w: 1.7, x: 1, y: 1.5, h: 0.8 });
      }
      L(`M${-w + 3} ${-H + 12}Q0 ${-H + 29} ${w - 3} ${-H + 12}`, 2, dk(c, 0.4));
      if (l > 1) {
        X(`M-50 ${-H - 8}V${-H - 38}`, 7, C.std, 4);
        O(E(-50, -H - 40, 7, 3.5), C.dk, { w: 2, h: 0.8 });
      }
      tuft(-92, 22, 1);
      tuft(94, 18, 0.9);
      pebb(-84, 34, 0.9);
      pebb(78, 36, 0.8);
      at(-76, -4, () => {
        X('M-10 16V-8M10 16V-8M-12 -4H12', 3, C.wood, 3);
        for (const x of [-5, 2]) {
          L(`M${x - 3} 15L${x + 5} -22`, 4.6, OUT);
          L(`M${x - 3} 15L${x + 1} -4`, 2.6, C.wood);
          L(`M${x + 1} -4L${x + 5} -22`, 1.9, C.st);
        }
      });
      O('M-34 21q0 -11 8 -11q8 0 8 11Z', C.wood, { w: 2.2, x: 2, y: 2 });
      O(RR(24, 8, 14, 14, 2), '#8a8c44', { w: 2.4, x: 3, y: 3 });
      L('M24 14h14', 1.6, OUT);
      O(`M-9 ${-H + 10}h18v10h-18Z`, C.wh, { w: 2.2, x: 2, y: 2 });
      F(`M0 ${-H + 11}l1.200 2.800h3l-2.400 1.800l.9 3l-2.700 -1.800l-2.700 1.800l.9 -3l-2.400 -1.800h3Z`, C.red);
      if (l < 3) {
        L('M46 -34q10 -8 14 0M46 -34v10q7 6 14 0v-10', 1.8, OUT);
      }
      if (l > 1)
        for (let i = 0; i < 3; i++)
          for (const s of [-1, 1])
            O(`M${s * (36 + i * 17) - 9} ${24 - i * 5}q9 -6 18 0q5 5 0 10q-9 4 -18 0q-5 -5 0 -10Z`, C.tan, { w: 2.6, x: 3, y: 3 });
      if (l > 2) O(`M-12 ${-H - 36}v-16h24v16Z`, C.std);
      if (l > 3) {
        X(`M-26 ${-H - 36}V${-H - 84}`, 3, C.std, 5);
        O(E(-26, -H - 86, 5), C.red, { w: 2.6 });
      }
      const f = Math.sin(((p && p.t) || 0) * 4) * 4;
      X(`M34 ${-H - 28}V${-H - 82}`, 3.4, C.wood, 6);
      O(`M36 ${-H - 80}Q50 ${-H - 88 + f} 70 ${-H - 78 + f}L62 ${-H - 68 + f}L71 ${-H - 57 + f}Q50 ${-H - 66 + f} 36 ${-H - 58}Z`, C.bl, {
        w: 3
      });
    }
  };
  // ---- környezet: lőszer, tartalék, kábelek ---- fokozatonként több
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
        L(E(0, -11, 7, 7), 1.4, C.or);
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
      );
  function deco(k, l) {
    for (const [x, y, q] of [
      [-90, 20, 0.9],
      [92, 16, 1],
      [-70, -22, 0.8],
      [76, -20, 0.7]
    ].slice(0, 3 + (l & 1)))
      tuft(x, y, q);
    pebb(-80, 30, 1);
    pebb(84, 27, 0.8);
    pebb(62, 35, 0.6);
    if (k === 'gun') {
      kbox(-74, 32, 0.85);
      if (l > 1) shells(58, 38, l > 2 ? 5 : 3);
      if (l > 2) kbox(-52, 38, 0.7, '#8a6a3a');
      L(`M-62 24q8 -8 14 -2`, 4, OUT);
      L(`M-62 24q8 -8 14 -2`, 2, C.ye);
    }
    if (k === 'rocket') {
      rockt(62, 38, 0.8);
      if (l > 2) rockt(66, 29, 0.8);
      kbox(-74, 32, 0.8, '#6f8794');
      if (l > 1) {
        X('M-52 40V22', 3, C.wood, 3);
        O('M-52 8l10 17h-20Z', C.ye, { w: 2, x: 2, y: 2, h: 1 });
        L('M-52 14v5M-52 22v.5', 2, OUT);
      }
    }
    if (k === 'radar') {
      reel(-74, 36);
      if (l > 1) {
        O(RR(52, 20, 32, 20, 3), '#7f9b35', { w: 2.6, x: 4, y: 4 });
        L('M57 26h11M57 30h11M57 34h11', 1.6, OUT);
        F(E(77, 27, 2.4), '#7be04a');
        F(E(77, 33, 2.4), C.or);
        L('M52 30Q40 34 34 22', 2.6, OUT);
      }
    }
    if (k === 'dock') {
      can(-76, 36, C.red);
      if (l > 1) can(-62, 40, C.red, 0.85);
      if (l > 1) {
        O(RR(48, -30, 30, 32, 3), '#8aa040', { w: 2.8, x: 5, y: 4 });
        O(RR(53, -25, 18, 11, 2), '#8fdcf4', { w: 2, flat: 1 });
        F('M55 -23h7l-4 7h-3Z', '#fff', 0.7);
        O('M44 -28L50 -36H78L82 -28Z', '#5d7426', { w: 2.4, x: 3, y: 2 });
      }
      if (l > 2) {
        X('M64 -36V-62', 2.4, C.std, 3.4);
        O('M64 -62L88 -58L86 -50L64 -52Z', C.or, { w: 2.2, x: 2, y: 2 });
        L('M72 -60.500v9M80 -59v8', 2.4, C.wh);
      }
      if (l > 3) kbox(60, 40, 0.8, '#5b7280');
    }
    if (k === 'flame') {
      can(-78, 36, C.red);
      if (l > 1) can(-64, 41, '#e0862a', 0.9);
      at(74, 36, () => {
        O(RR(-11, -20, 22, 21, 3), '#a8302a', { w: 2.6, x: 4, y: 3 });
        L('M-8 -17L8 -2M8 -17L-8 -2', 1.8, dk('#a8302a', 0.5));
        O(RR(3, -25, 7, 6, 1), C.dk, { w: 1.8, flat: 1 });
        X('M-7 -21h7', 2.4, '#a8302a', 3);
      });
    }
    if (k === 'cryo') {
      can(-78, 36, '#5fb4dc');
      if (l > 1) can(-64, 41, '#dff4fa', 0.9);
      if (l > 2) can(76, 36, '#5fb4dc');
      F('M-86 34q14 -5 30 6q-14 6 -30 -6ZM58 36q14 -6 28 1q-12 6 -28 -1Z', '#e8fbff', 0.8);
    }
    if (k === 'tesla') {
      reel(-76, 36);
      at(74, 36, () => {
        O(RR(-15, -18, 30, 19, 3), '#39404b', { w: 2.6, x: 4, y: 3 });
        O(RR(-10, -23, 6, 6, 1), C.red, { w: 1.6, flat: 1 });
        O(RR(4, -23, 6, 6, 1), C.bl, { w: 1.6, flat: 1 });
        F('M1 -15l-5 8h4l-2 6l7 -9h-4l2 -5Z', C.ye);
      });
      L('M66 14Q58 8 48 0', 4, OUT);
      L('M66 14Q58 8 48 0', 1.8, C.red);
    }
    if (k === 'rail') {
      for (const [x, y] of [
        [-76, 36],
        [74, 36]
      ].slice(0, l > 1 ? 2 : 1))
        at(x, y, () => {
          O('M-10 -26V-2Q0 4 10 -2V-26Q0 -32 -10 -26Z', C.std, { w: 2.6, x: 5, y: 0 });
          O('M-6 -22V-6Q0 -3 6 -6V-22Q0 -25 -6 -22Z', l > 3 ? C.or : C.cy, { w: 1.8, x: 2, y: 0, h: 1.2 });
        });
    }
    if (k === 'sat') {
      at(-76, 38, () => {
        X('M-10 0V-10M12 0V-10', 3, C.wood, 3);
        O(RR(-15, -14, 32, 6, 1.5), C.wood, { w: 2.2, x: 2, y: 2 });
        O('M-7 -14L-10 -28H8L10 -14Z', C.dk, { w: 2.2, x: 1, y: 1 });
        F('M-5 -16L-7 -26H6L7 -16Z', '#5fe06a');
      });
      if (l > 2) reel(76, 36);
    }
  }
  for (const k in TB)
    if (k !== 'bar') {
      const f = TB[k];
      TB[k] = (l, p) => {
        f(l, p);
        deco(k, l);
      };
    }
  // forgó felső részek: a = irány, k = visszarúgás 0..1
  const TT = {
    gun(l, a, k, t, o) {
      cyl(20, 8, 4, 10, C.dk);
      g.translate(0, -18);
      g.scale(1.2, 1.2);
      const n = l > 2 ? 4 : 2,
        len = 44 + l * 5,
        S = Math.sin(a),
        bar = () => {
          for (let i = 0; i < n; i++) {
            const y = n === 2 ? (i ? 7 : -7) : i % 2 ? 7 : -7,
              z = n === 2 ? 2 : i < 2 ? 9 : -5,
              v = x => [x * Math.cos(a) - y * S, (x * S + y * Math.cos(a)) * 0.6 - z * 0.8],
              p = v(16 - k * 8),
              q = v(len - k * 8),
              r = v(len - 8 - k * 8);
            L(`M${p}L${q}`, 13, OUT);
            L(`M${p}L${q}`, 6.5, C.st);
            L(`M${r}L${q}`, 15, OUT);
            L(`M${r}L${q}`, 8.5, C.std);
            if (o) F(E(q[0], q[1], 5), '#ff7a2e');
          }
        };
      const c9 = pc(l > 3 ? '#5b7280' : C.ol),
        shield = pr => {
          const x = 23 - k * 3,
            y = l > 2 ? 25 : 22,
            d = P2([
              pr(x, -y, -13),
              pr(x, y, -13),
              pr(x, y, 9),
              pr(x, y * 0.6, l > 1 ? 24 : 20),
              pr(x, -y * 0.6, l > 1 ? 24 : 20),
              pr(x, -y, 9)
            ]);
          g.lineJoin = 'round';
          g.lineWidth = 6.4;
          g.strokeStyle = OUT;
          g.stroke(d);
          g.fillStyle = Math.cos(a) > 0 ? dk(c9, 0.06) : dk(c9, 0.3);
          g.fill(d);
          g.lineWidth = 1.6;
          g.strokeStyle = dk(c9, 0.45);
          g.stroke(P2([pr(x, -y + 5, -8), pr(x, y - 5, -8), pr(x, y - 5, 6), pr(x, -y + 5, 6)]));
          for (const q of [
            [-y + 4, -10],
            [y - 4, -10],
            [-y * 0.55, 18],
            [y * 0.55, 18]
          ]) {
            const m = pr(x, q[0], q[1]);
            F(E(m[0], m[1], 1.5), OUT);
          }
        },
        bz = l > 2 ? 15 : 7;
      if (S < -0.05) bar();
      const pr = box3(a, 0, [-26 - k * 3, 20 - k * 3, -17, 17, -13, bz], c9);
      if (S < -0.05) shield(pr);
      {
        const ln = (p, q, w2, c2) => L(`M${pr(...p)}L${pr(...q)}`, w2, c2),
          c0 = pc(l > 3 ? '#5b7280' : C.ol),
          kx = k * 3;
        ln([10 - kx, -11, bz], [10 - kx, 11, bz], 4, l > 2 ? C.or : C.ye);
      }
      const c = pr(-8 - k * 3, 0, bz);
      O(E(c[0], c[1], 13, 7), '#2a1c1e', { w: 2.6, flat: 1 });
      at(c[0], c[1] + 1, () => {
        g.save();
        g.beginPath();
        g.rect(-30, -60, 60, 63);
        g.clip();
        O('M-13 6Q-13 -7 -5 -8H6Q14 -7 13 6Z', l > 3 ? '#4e6470' : '#6f8a30', { w: 2.4, x: 3, y: 2 });
        g.scale(Math.cos(a) < 0 ? -0.56 : 0.56, 0.56);
        g.drawImage(headSpr(l > 3 ? 'gi4' : l > 2 ? 'gi_1' : 'gi'), -46, -98 + 32, 100, 100);
        g.restore();
      });
      const e = pr(4 - k * 3, 19, -5);
      if (l > 1) {
        O(E(e[0], e[1], 7.5, 8.5), C.std, { w: 2.6, x: 2, y: 3, h: 1.2 });
        F(E(e[0], e[1], 3), l > 2 ? C.or : C.ye);
      }
      if (S >= -0.05) {
        bar();
        shield(pr);
        if (S < 0.75) bar();
      }
    },
    rocket(l, a, k, t, o) {
      cyl(18, 7, 0, 12, C.dk);
      g.translate(0, -30);
      g.scale(1.12, 1.12);
      const rows = l > 2 ? 2 : 1,
        cols = l > 1 ? (l > 3 ? 3 : 2) : 1,
        w = 8.5 * cols + 5,
        h = 7 * rows + 5,
        q = 0.3,
        back = -44 - k * 9,
        tip = () => {
          for (let i = 0; i < rows; i++)
            for (let j = 0; j < cols; j++) {
              const y = (j - (cols - 1) / 2) * 16,
                z = (i - (rows - 1) / 2) * 14,
                cq = Math.cos(q),
                sq = Math.sin(q),
                v = x => {
                  const X1 = x * cq - z * sq,
                    Z1 = x * sq + z * cq;
                  return [X1 * Math.cos(a) - y * Math.sin(a), (X1 * Math.sin(a) + y * Math.cos(a)) * 0.6 - Z1 * 0.8];
                };
              if (o > 0.15) {
                const p = v(30 - k * 9);
                O(E(p[0], p[1], 5), OUT, { flat: 1, w: 1 });
                continue;
              }
              const p = v(28 - k * 9),
                r = v(40 - k * 9),
                e = v(50 - k * 9);
              L(`M${p}L${r}`, 17, OUT);
              L(`M${r}L${e}`, 11, OUT);
              L(`M${p}L${r}`, 10.5, C.red);
              L(`M${r}L${e}`, 4.5, '#ff8a66');
            }
        };
      if (Math.sin(a) < -0.1) tip();
      const pr = box3(a, q, [back, 30 - k * 9, -w, w, -h, h], pc(l > 3 ? '#38474f' : C.ol));
      {
        const ln = (p, q, w2, c2) => L(`M${pr(...p)}L${pr(...q)}`, w2, c2),
          c0 = pc(l > 3 ? '#38474f' : C.ol),
          x0 = back + 5,
          x1 = 27 - k * 9;
        for (let j = 1; j < cols; j++) {
          const y = -w + (j * 2 * w) / cols;
          ln([x0, y, h], [x1, y, h], 2.2, dk(c0, 0.45));
        }
        for (const x of [x0 + 7, x1 - 8]) {
          ln([x, -w, h], [x, w, h], 7, OUT);
          ln([x, -w, h], [x, w, h], 3.6, l > 3 ? C.or : C.ye);
        }
        if (Math.sin(a) >= -0.1)
          for (let j = 0; j < cols; j++) {
            const y = -w + ((j + 0.5) * 2 * w) / cols;
            ln([x0 + 16, y, h], [x1 - 17, y, h], 3, lt(c0, 0.3));
          }
      }
      const A = pr(-8 - k * 9, w, h * 0.5),
        B = pr(12 - k * 9, w, h * 0.5),
        D1 = pr(12 - k * 9, w, -h * 0.2),
        E1 = pr(-8 - k * 9, w, -h * 0.2);
      if (Math.cos(a) >= 0 || 1) {
        g.fillStyle = C.ye;
        if (Math.cos(a) > -0.05) g.fill(P2([A, B, D1, E1]));
      }
      if (Math.sin(a) >= -0.1) tip();
    },
    radar(l, a, k, t) {
      const s = Math.cos(a),
        w = 20 + l * 4 + Math.abs(s) * 10,
        r = 44 + l * 3;
      O(RR(-10, -12, 20, 14, 4), C.dk);
      g.translate(0, -24);
      g.rotate(-0.18);
      g.scale(1, 0.95);
      const d = Math.sin(a) * 0.5;
      O(`M${-r} ${-r * 0.55}Q${-r * 0.9} ${r * 0.62} 0 ${r * 0.62}Q${r * 0.9} ${r * 0.62} ${r} ${-r * 0.55}Z`, C.wh, { x: 12, y: 9 });
      L(
        `M${-r * 0.62} ${-r * 0.28}Q${-r * 0.5} ${r * 0.3} ${-r * 0.14} ${r * 0.56}M${r * 0.62} ${-r * 0.28}Q${r * 0.5} ${r * 0.3} ${r * 0.14} ${r * 0.56}M0 ${-r * 0.24}V${r * 0.56}`,
        1.7,
        '#b9ad94'
      );
      L(`M${-r * 0.86} ${-r * 0.02}Q0 ${r * 0.38} ${r * 0.86} ${-r * 0.02}`, 3.4, l > 2 ? C.or : C.red);
      O(E(0, -r * 0.55, r, r * 0.28), '#b9cdd0', { x: -8, y: -4, h: 0 });
      L(
        `M${-r * 0.94} ${-r * 0.55}H${r * 0.94}M${-r * 0.6} ${-r * 0.76}L${r * 0.6} ${-r * 0.34}M${r * 0.6} ${-r * 0.76}L${-r * 0.6} ${-r * 0.34}`,
        1.3,
        '#8fa8ac'
      );
      L(E(0, -r * 0.55, r * 0.55, r * 0.15), 1.3, '#8fa8ac');
      L(`M${-r * 0.5} ${-r * 0.5}L${d * 20} ${-r * 1.15}L${r * 0.5} ${-r * 0.5}`, 8, OUT);
      L(`M${-r * 0.5} ${-r * 0.5}L${d * 20} ${-r * 1.15}L${r * 0.5} ${-r * 0.5}`, 2.6, C.std);
      O(E(d * 20, -r * 1.18, 8), (t * 1.5) % 1 > 0.5 ? '#ff6a4a' : C.red, { w: 3, h: 2 });
    },
    dock() {},
    bar() {},
    flame(l, a, k, t, o) {
      cyl(20, 8, 4, 10, C.dk);
      g.translate(0, -18);
      g.scale(1.15, 1.15);
      const S = Math.sin(a),
        len = 34 + l * 4,
        noz = () => {
          const v = (x, y) => [x * Math.cos(a) - y * S, (x * S + y * Math.cos(a)) * 0.6 - 2],
            p = v(12, 0),
            q = v(len, 0),
            e = v(len - 9, 0);
          L(`M${p}L${q}`, 17, OUT);
          L(`M${p}L${q}`, 10, C.std);
          L(`M${e}L${q}`, 23, OUT);
          L(`M${e}L${q}`, 16, l > 2 ? C.or : '#a86f36');
          O(E(q[0], q[1], 5, 5), '#2a1712', { flat: 1, w: 1 });
          if (o) {
            F(E(q[0], q[1], 5 + Math.sin(t * 40) * 1.5), '#ffb02e');
            F(E(q[0], q[1], 2.5), '#fff6c0');
          } else F(E(q[0], q[1] - 2, 2.2 + Math.sin(t * 20) * 0.6), '#4fb8f0');
        };
      if (S < -0.05) noz();
      const pr = box3(a, 0, [-20, 16, -15, 15, -13, 12], pc(l > 3 ? '#7d2430' : '#c8502c'));
      for (const y of l > 2 ? [-10, 10] : [0]) {
        const c = pr(-24, y, 2),
          d = pr(-24, y, 22);
        L(`M${c}L${d}`, 21, OUT);
        L(`M${c}L${d}`, 14, C.red);
        L(`M${c[0] - 3} ${c[1]}L${d[0] - 3} ${d[1]}`, 3.5, '#ff9a7a');
        L(`M${d}L${d[0]} ${d[1] - 6}`, 7, OUT);
        L(`M${d}L${d[0]} ${d[1] - 5}`, 3, C.ye);
      }
      const c = pr(2, 0, 12);
      O(E(c[0], c[1], 7, 5), C.ye, { w: 2.6, x: 2, y: 2 });
      F(`M${c[0]} ${c[1] - 3.5}q4 3.500 0 6.500q-4 -3 0 -6.500Z`, OUT);
      if (S >= -0.05) noz();
    },
    cryo(l, a, k, t) {
      cyl(20, 8, 4, 10, C.dk);
      g.translate(0, -18);
      g.scale(1.15, 1.15);
      const S = Math.sin(a),
        len = 40 + l * 4,
        bar = () => {
          const v = x => [x * Math.cos(a), x * S * 0.6 - 3],
            p = v(10 - k * 6),
            q = v(len - k * 6),
            e = v(len - 8 - k * 6);
          L(`M${p}L${q}`, 21, OUT);
          L(`M${p}L${q}`, 14, '#dff4fa');
          for (let i = 1; i < 4; i++) {
            const m = v(10 + (i * (len - 14)) / 4 - k * 6);
            L(`M${m[0]} ${m[1] - 7}L${m[0]} ${m[1] + 7}`, 3, '#5fc4e8');
          }
          L(`M${e}L${q}`, 27, OUT);
          L(`M${e}L${q}`, 20, '#8fdcf4');
          O(E(q[0], q[1], 6), '#1f5f7a', { flat: 1, w: 1 });
          F(E(q[0], q[1], 3 + Math.sin(t * 5)), '#fff');
        };
      if (S < -0.05) bar();
      const pr = box3(a, 0, [-22, 18, -16, 16, -13, 11], pc(l > 3 ? '#3f6a9a' : '#6fa8c8')),
        c = pr(-6, 0, 12);
      O(
        `M${c[0] - 14} ${c[1]}Q${c[0] - 14} ${c[1] - 26} ${c[0]} ${c[1] - 26}Q${c[0] + 14} ${c[1] - 26} ${c[0] + 14} ${c[1]}Q${c[0]} ${c[1] + 8} ${c[0] - 14} ${c[1]}Z`,
        '#bff0fa',
        { x: 5, y: 4, h: 2.5 }
      );
      L(`M${c[0] - 6} ${c[1] - 10}l12 -8M${c[0] + 6} ${c[1] - 10}l-12 -8M${c[0]} ${c[1] - 6}v-15`, 2.2, '#fff');
      if (S >= -0.05) bar();
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.5 + i / 3) % 1;
        g.save();
        g.globalAlpha = (1 - q) * 0.6;
        F(E(Math.sin(i * 2 + t) * 16, -8 + q * 20, 6 + q * 7), '#e8fbff');
        g.restore();
      }
    },
    tesla(l, a, k, t) {
      const h = 44 + l * 10;
      O(`M-13 4L-8 ${-h}H8L13 4Q0 10 -13 4Z`, pc('#6a5a78'), { x: 6, y: 2 });
      for (let i = 0; i < 2 + l; i++) {
        const y = -8 - (i * (h - 8)) / (2 + l),
          w = 19 - i * 1.7;
        O(E(0, y, w, w * 0.36), i % 2 ? '#e8a05a' : '#c8783a', { w: 2.8, x: 4, y: 2, h: 1.5 });
      }
      const R0 = 15 + l * 2.5,
        y = -h - R0 * 0.7;
      O(E(0, y, R0), l > 3 ? '#ffd95a' : '#b9c8d8', { x: 6, y: 6, h: 3 });
      F(E(-R0 * 0.35, y - R0 * 0.4, R0 * 0.28, R0 * 0.2), '#fff', 0.8);
      if (l > 2)
        for (const s of [-1, 1]) {
          X(`M${s * 34} 6V${-h * 0.55}`, 4, C.std, 5);
          O(E(s * 34, -h * 0.55 - 6, 7), '#8fdcf4', { w: 2.6, x: 2, y: 2 });
        }
      const z = Math.floor(t * 14),
        J = (x0, y0, x1, y1, q) => {
          let d = `M${x0} ${y0}`;
          for (let i = 1; i < 5; i++) {
            const f = i / 5;
            d += `L${x0 + (x1 - x0) * f + Math.sin(z * 7 + i * 5 + q) * 7} ${y0 + (y1 - y0) * f + Math.cos(z * 5 + i * 3 + q) * 7}`;
          }
          return d + `L${x1} ${y1}`;
        };
      if (k > 0 || z % 5 < 2) {
        const s = z % 2 ? 1 : -1,
          d = J(s * R0 * 0.7, y, s * (R0 + 20), y - 14 + (z % 3) * 12, 1);
        L(d, 6, '#2a4a8a');
        L(d, 2.6, '#dff6ff');
      }
      if (k > 0.2) {
        g.save();
        g.globalAlpha = k * 0.5;
        F(E(0, y, R0 * 1.9), '#8fdcff');
        g.restore();
      }
    },
    rail(l, a, k, t) {
      cyl(22, 9, 4, 10, C.dk);
      g.translate(0, -20);
      g.scale(1.12, 1.12);
      const S = Math.sin(a),
        len = 66 + l * 6,
        C0 = Math.cos(a),
        v = (x, y, z) => [x * C0 - y * S, (x * S + y * C0) * 0.6 - (z || 0) * 0.8],
        bar = () => {
          const kk = k * 12;
          for (const y of [-8, 8]) {
            const p = v(8 - kk, y, 0),
              q = v(len - kk, y, 0);
            L(`M${p}L${q}`, 13, OUT);
            L(`M${p}L${q}`, 7, C.st);
            L(`M${p[0]} ${p[1] - 1.5}L${q[0]} ${q[1] - 1.5}`, 2, '#dfe8f0');
          }
          for (let i = 0; i < 3 + (l > 2 ? 1 : 0); i++) {
            const x = 20 + (i * (len - 26)) / 4 - kk,
              p = v(x, -12, 0),
              q = v(x, 12, 0);
            L(`M${p}L${q}`, 11, OUT);
            L(`M${p}L${q}`, 5.5, C.dk);
          }
          const p = v(12 - kk, 0, 0),
            q = v(len - kk, 0, 0),
            ch = Math.max(0, 1 - k * 1.3);
          L(`M${p}L${q}`, 4, l > 3 ? `rgba(255,140,60,${0.4 + ch * 0.6})` : `rgba(90,220,255,${0.35 + ch * 0.65})`);
        };
      if (S < -0.05) bar();
      const pr = box3(a, 0, [-30 - k * 4, 14 - k * 4, -17, 17, -12, 13], pc(l > 3 ? '#39404b' : '#5a7a6a')),
        c = pr(-14, 0, 13);
      O(E(c[0], c[1] - 1, 11, 7), C.std, { w: 2.8, x: 3, y: 3 });
      F(E(c[0], c[1] - 1, 6, 3.8), l > 3 ? C.or : C.cy);
      if (Math.cos(a) !== 9) {
        const d = pr(-20, 17, 2),
          e = pr(4, 17, 2);
        L(`M${d}L${e}`, 4, l > 3 ? C.or : C.cy);
      }
      if (S >= -0.05) bar();
    },
    sat(l, a, k, t) {
      O(`M-9 4L-6 -34H6L9 4Q0 8 -9 4Z`, C.std, { x: 4, y: 2 });
      const r = 30 + l * 3,
        w = Math.cos(t * 0.5) * 0.16;
      at(
        0,
        -46,
        () => {
          X('M-52 6L-22 0M22 0L52 6', 4, C.std);
          for (const s of [-1, 1]) {
            O(Q([s * 30, -14], [s * 66, -8], [s * 66, 18], [s * 30, 12]), '#3f6fb8', { x: 4, y: 4 });
            L(`M${s * 42} -12V14M${s * 54} -10V16M${s * 30} -1L${s * 66} 5`, 1.8, '#9fc8f0');
          }
          O(`M${-r * 0.75} -4Q${-r * 0.7} ${r * 0.7} 0 ${r * 0.7}Q${r * 0.7} ${r * 0.7} ${r * 0.75} -4Z`, pc(l > 3 ? '#ffd95a' : C.wh), {
            x: 8,
            y: 6
          });
          O(E(0, -4, r * 0.75, r * 0.24), '#2a3a5a', { h: 0, x: -4, y: -2 });
          L(`M0 -4V-${r * 0.9}`, 5.5, OUT);
          L(`M0 -4V-${r * 0.9}`, 2.4, C.st);
          O(E(0, -r * 0.95, 7 + k * 4), k > 0.1 ? '#fff6c0' : '#ff5a3a', { w: 2.8, h: 2 });
          if (k > 0.1) {
            g.save();
            g.globalAlpha = Math.min(1, k);
            L(`M0 ${-r * 0.95}V-420`, 16 * Math.min(1, k), '#ffb05a');
            L(`M0 ${-r * 0.95}V-420`, 7 * Math.min(1, k), '#fff6d0');
            g.restore();
          }
        },
        w
      );
    }
  };
  // toronyhely: táblával
  // az építőhely buckája pályánként: alap, körvonal, fény, fodor, kő, kő körvonala (más pályán füves)
  const SOIL = {
    sand: ['#e2a868', '#9a5c3a', '#fbe0ac', '#b87446', '#c97a4c', '#6d3338'],
    ruin: ['#a3937c', '#5d5048', '#cfc2a6', '#7a6c5c', '#9a93a0', '#3f3848'],
    snow: ['#c3d5ef', '#5570a8', '#ffffff', '#8eaad8', '#8a93ac', '#3d4a78']
  };
  function pad(soil) {
    F(E(4, 6, 92, 34), '#2a1712', 0.12);
    const P = SOIL[soil];
    if (P) {
      O('M-92 4Q-86 -18 -56 -24Q0 -35 60 -24Q90 -14 92 4Q82 24 40 28Q-10 33 -56 25Q-90 18 -92 4Z', P[0], { x: 4, y: 7, w: 2.4, oc: P[1] });
      F('M-80 -2Q-60 -20 -4 -23Q50 -23 74 -8Q40 -15 0 -14Q-50 -14 -80 -2Z', P[2], 0.8);
      L('M-58 10q24 -8 48 0q24 8 50 -1M-40 20q20 -6 38 0', 2.4, P[3]);
      for (const [x, y, r] of [
        [-82, 14, 9],
        [-66, 24, 7],
        [78, 17, 10],
        [60, 26, 6]
      ])
        O(E(x, y, r, r * 0.7), P[4], { w: 2, x: 2, y: 3, h: 1, oc: P[5] });
    } else ground();
    O('M-6 4V-34H6V4Q0 8 -6 4Z', C.wood, { w: 3 });
    O('M-27 -64Q-10 -59 4 -64Q18 -68 28 -62Q24 -46 29 -32Q12 -36 0 -32Q-14 -28 -28 -33Q-23 -48 -27 -64Z', C.wh, { x: 4, y: 5 });
    at(1, -48, () => {
      X('M-9 7L7 -7', 4, C.woodd, 3);
      O('M2 -13L14 -3L9 2L-3 -8Z', C.std, { w: 2.2, x: 2, y: 2, h: 1 });
    });
  }
  const ICON = {
    // kis ikonok a gyűrűmenühöz
    bar: () => at(0, 32, () => man('gi', { w: null, t: 1 }), 0, 0.78),
    gun: () => at(-6, 20, () => TT.gun(2, 0.35, 0, 0), 0, 0.72),
    rocket: () => at(-8, 26, () => TT.rocket(3, 0.3, 0, 0, 0), 0, 0.62),
    radar: () => at(0, 30, () => TT.radar(1, 0.4, 0, 0), 0, 0.56),
    dock: () => at(0, 6, () => drone({ t: 0.1 }, C.ol, C.cy), 0, 0.8),
    flame: () => at(-6, 20, () => TT.flame(2, 0.3, 0, 0, 1), 0, 0.74),
    cryo: () => at(-6, 20, () => TT.cryo(2, 0.3, 0, 0), 0, 0.7),
    tesla: () => at(0, 34, () => TT.tesla(1, 0, 1, 0.1), 0, 0.72),
    rail: () => at(-16, 18, () => TT.rail(1, 0.25, 0, 0), 0, 0.58),
    sat: () => at(0, 32, () => TT.sat(1, 0, 0, 0), 0, 0.56)
  };
  const MISC = {
    jet() {
      O('M70 0Q50 -9 20 -10L-10 -52H-30L-20 -11L-52 -9L-66 -26H-76L-70 0L-76 26H-66L-52 9L-20 11L-30 52H-10L20 10Q50 9 70 0Z', '#7f93a0', {
        x: 0,
        y: 8
      });
      O('M44 0Q34 -6 18 -5Q12 0 18 5Q34 6 44 0Z', C.cy, { w: 2.4 });
      F('M-14 -40h-10l2 8h10ZM-14 40h-10l2 -8h10Z', C.or);
      F(E(-80, 0, 12, 5), '#ffb02e');
      F(E(-76, 0, 7, 3), '#fff6c0');
    },
    chute() {
      L('M-34 -128L-3 -58M34 -128L5 -58M0 -132V-58', 2, OUT);
      O('M-46 -124Q-44 -168 0 -170Q44 -168 46 -124Q34 -132 23 -124Q12 -133 0 -124Q-12 -133 -23 -124Q-34 -132 -46 -124Z', C.or, {
        x: 9,
        y: 6
      });
      L('M-23 -124Q-20 -156 0 -170Q20 -156 23 -124', 2.4, dk(C.or, 0.4));
    },
    rocket() {
      O('M-18 -6L-27 -13H-17L-10 -6ZM-18 6L-27 13H-17L-10 6Z', C.redd, { w: 2.6, flat: 1 });
      O('M-20 -6H12Q24 -5 28 0Q24 5 12 6H-20Z', C.wh, { x: 2, y: 4 });
      O('M12 -6Q24 -5 28 0Q24 5 12 6Z', C.red, { w: 2.6, x: 2, y: 3 });
    },
    bomb() {
      O(E(0, 0, 9, 9), C.dk, { x: 3, y: 3 });
      X('M4 -8l5 -6', 3, C.or, 4);
    },
    tnt() {
      O('M-20 -44V-4Q0 8 20 -4V-44Z', '#d23a2a', { x: 9, y: 0, h: 3 });
      O(E(0, -44, 20, 8), '#e8604a', { w: 3, h: 0, x: -3, y: -2 });
      L('M-20 -34Q0 -26 20 -34M-20 -13Q0 -4 20 -13', 3, C.redd);
      O('M-13 -30H13V-14Q0 -10 -13 -14Z', C.wh, { w: 2, flat: 1 });
      F('M0 -29l3 4l4 -1l-1 4l4 2l-4 2l1 4l-4 -1l-3 3l-3 -3l-4 1l1 -4l-4 -2l4 -2l-1 -4l4 1Z', '#ff7a2e');
      X('M8 -46Q10 -56 18 -56', 2.6, '#5a463e', 3);
      F(E(19, -56, 4), '#ffe25a');
      F(E(19, -56, 2), '#fff');
    },
    crate() {
      O(RR(-26, -44, 52, 46, 4), '#7f9b35', { x: 8, y: 7, h: 3 });
      L('M-24 -30H24M-24 -12H24', 2.2, dk('#7f9b35', 0.45));
      O(RR(-26, -26, 52, 9, 1), C.ye, { w: 2.2, x: 3, y: 3 });
      O('M0 -40l3.500 7h8l-6 5l2 8l-7.500 -5l-7.500 5l2 -8l-6 -5h8Z', C.wh, { w: 2, h: 1, x: 2, y: 2 });
      for (const [x, y] of [
        [-21, -40],
        [21, -40],
        [-21, -2],
        [21, -2]
      ])
        F(E(x, y, 2), OUT);
    },
    cloud(z) {
      O('M-52 6Q-70 -14 -44 -24Q-38 -50 -8 -44Q14 -62 36 -40Q66 -40 62 -14Q74 4 50 10Q0 18 -52 6Z', z ? '#5a6478' : '#6d7890', {
        x: 12,
        y: 12,
        h: 4
      });
      F(E(-14, -30, 16, 7), '#fff', 0.25);
      O('M4 6L-10 34H2L-6 58L24 24H10L20 6Z', '#ffe25a', { w: 3, x: 3, y: 4 });
    },
    ice() {
      O('M-18 0L-4 -9L16 -4L22 0L16 4L-4 9Z', '#dff8ff', { x: 2, y: 5 });
      L('M-10 0H14', 1.8, '#8fdcf4');
    },
    sluice(z) {
      F(E(6, 8, 74, 16), OUT, 0.25);
      for (const x of [-58, 58]) O(RR(x - 13, -52, 26, 62, 4), '#a59c8e', { x: 6, y: 6, h: 3 });
      O(RR(-62, -66, 124, 15, 4), C.wood, { x: 4, y: 6 });
      at(0, z ? -30 : 0, () => {
        O(RR(-44, -46, 88, 50, 2), '#7a5a3a', { x: 5, y: 6 });
        L('M-22 -44V2M0 -44V2M22 -44V2', 2, dk('#7a5a3a', 0.45));
        X('M-42 -30H42M-42 -10H42', 3.4, C.std, 3);
      });
      X('M0 -66V-90', 5, C.std);
      O(E(0, -96, 17), C.red, { w: 3, x: 4, y: 4 });
      O(E(0, -96, 9), '#5a463e', { w: 2, flat: 1 });
      L('M-15 -96H15M0 -111V-81', 3, C.redd);
    },
    valve(z) {
      F(E(4, 6, 38, 10), OUT, 0.28);
      O(RR(-20, -34, 40, 38, 5), C.std, { x: 6, y: 5 });
      X('M0 -34V-52', 7, C.st);
      at(
        0,
        -58,
        () => {
          O(E(0, 0, 21), C.red, { x: 5, y: 5 });
          O(E(0, 0, 12), '#5a463e', { w: 2.2, flat: 1 });
          L('M-19 0H19M0 -19V19', 4, C.redd);
          O(E(0, 0, 4.5), C.ye, { w: 2, h: 1 });
        },
        z || 0
      );
      F('M-8 -22h16v3h-16ZM-8 -14h16v3h-16Z', C.ye);
    },
    coffee(z) {
      F(E(6, 4, 34, 10), OUT, 0.28);
      O(RR(-27, -86, 54, 90, 5), '#8f3a2c', { x: 9, y: 6, h: 3 });
      O(RR(-20, -78, 40, 30, 3), z ? '#ffe08a' : '#6a5a4a', { w: 2.6, flat: 1 });
      O('M-9 -70h15v13q0 4 -4 4h-7q-4 0 -4 -4Z', C.wh, { w: 2.2, x: 2, y: 2 });
      L('M7 -67q6 0 6 5q0 4 -6 4', 2, OUT);
      O(RR(-16, -40, 24, 26, 2), '#2f2422', { w: 2.4, flat: 1 });
      for (let i = 0; i < 3; i++) O(E(16, -36 + i * 9, 3), i === 1 ? '#5fe06a' : C.ye, { w: 1.6, h: 1 });
      L('M-19 -8H19', 2.2, dk('#8f3a2c', 0.4));
      if (z) L('M-6 -90q-5 -7 0 -13q5 -7 0 -14M6 -90q-5 -7 0 -13', 3, '#ffffffaa');
    },
    shell() {
      O('M-9 -26H9V4Q8 20 0 26Q-8 20 -9 4Z', C.std, { x: 4, y: 3 });
      F('M-9 -12h18v6h-18Z', C.ye);
    }
  };
  // helikopter: k = nagyítás; big: Vipera gépe
  function heli(p, big) {
    const t = p.t || 0,
      c = big ? '#5a3a6e' : '#8f2230',
      c2 = big ? '#7be04a' : C.ye,
      A = p.a ? Math.max(0, 1 - p.a * 3) : 0;
    at(
      0,
      Math.sin(t * 3) * 2,
      () => {
        O('M-40 -34L-118 -46L-128 -72L-112 -72L-100 -54L-36 -52Z', c, { x: 4, y: 8 });
        at(
          -120,
          -62,
          () => {
            g.save();
            g.globalAlpha = 0.55;
            F(E(0, 0, 18), '#fff6e0');
            g.restore();
            L('M-15 0H15', 4, OUT);
          },
          t * 40
        );
        X('M-26 4H42M-14 -8L-18 4M26 -8L30 4', 5, C.std);
        O('M-52 -30Q-50 -66 -8 -68H22Q62 -64 74 -34Q76 -14 48 -8H-26Q-50 -10 -52 -30Z', c, { x: 12, y: 11, h: 3 });
        O('M28 -60Q58 -56 68 -34L34 -32Q26 -44 28 -60Z', '#aee6ea', { w: 3, x: 6, y: 5 });
        F('M34 -55Q46 -54 54 -44L46 -42Q38 -46 34 -55Z', '#fff', 0.6);
        if (big) {
          at(44, -34, () => {
            // Vipera: barett, szemkötő, hajfonat
            O('M-8 -14Q-20 -10 -17 5Q-11 3 -7 -4Z', '#b23a52', { w: 2.2, x: 1, y: 2, h: 0 });
            O(E(0, -8, 11, 10), '#e2a878', { w: 2.4 });
            L('M-10 -10L5 -9M10 -10L12 -11', 1.6, OUT);
            O('M4 -11h8v4q-4 4 -8 0Z', '#2b2536', { w: 1.4, flat: 1 });
            F(E(0, -7, 1.5), OUT);
            L('M-4 -11l6 1.500', 2, OUT);
            L('M2 -2Q6 -1 9 -3', 1.8, OUT);
            O('M-12 -12Q-22 -14 -17 -21Q-8 -27 4 -25Q15 -23 13 -13Q0 -18 -12 -12Z', '#5b3590', { w: 2.4, x: 3, y: 3 });
            F(E(6, -19, 2.4), '#8cf04a');
          });
          O(RR(-34, -52, 28, 28, 4), '#2a1a22', { w: 3, flat: 1 });
          O('M-46 -22L-20 -26L20 -24L56 -20L20 -14L-20 -14Z', c2, { w: 2.6, x: 2, y: 3 });
          F('M-20 -58q8 -10 16 0q8 -10 16 0q-8 0 -8 6q-8 -5 -16 0q0 -6 -8 -6Z', c2);
        } else {
          O(RR(-30, -50, 26, 22, 4), '#3a2c34', { w: 2.6, flat: 1 });
          O('M-44 -20L52 -20L48 -13H-40Z', c2, { w: 2.4, x: 2, y: 2 });
        }
        X(`M${24 - A * 5} 0H${big ? 74 - A * 5 : 60 - A * 5}`, big ? 9 : 7, C.std);
        if (big) {
          for (const x of [-20, 4]) O(RR(x, -4, 26, 14, 6), C.dk, { x: 4, y: 4 });
          O('M58 -20L78 -14L58 -6Z', C.wh, { w: 2.4, flat: 1 });
        }
        X('M0 -68V-84', 6, C.std);
        const w = big ? 112 : 88,
          s = Math.abs(Math.cos(t * 31));
        g.save();
        g.globalAlpha = 0.4;
        F(E(0, -86, w, 9), '#fff6e0');
        g.restore();
        L(`M${-w * s} -86H${w * s}`, 5, OUT);
        O(E(0, -86, 8, 6), C.std, { w: 2.6 });
      },
      -0.04
    );
  }
  const UNIT = {
    apc,
    spider,
    heli: p => heli(p, 0),
    vulture: p => heli(p, 1),
    ...Object.fromEntries(Object.keys(LOOK).map(k => [k, p => man(k, p)])),
    bike,
    jeep,
    tank,
    boss,
    drone: p => drone(p, C.red, C.ye, 1.05),
    ally: p => drone(p, C.ol, C.cy, 0.92)
  };
  // felszerelés képe: a tárgyat viselő bábu megfelelő részlete
  function itemPic(I) {
    const base = I.hero || 'solyom',
      L0 = { solyom: 'hero', bika: 'bika', szikra: 'szikra' }[base];
    const old = LOOK.__i;
    LOOK.__i = { ...LOOK[L0], scarf: null, ...I.look, big: 1 };
    if (I.slot === 'weapon') {
      g.save();
      const q = /long|xbow/.test(I.look.gun || '') ? 1.12 : /sniper|carb|flameg/.test(I.look.gun || '') ? 1.35 : 1.6;
      g.translate(-(q < 1.2 ? 32 : 24) * q, 26 * q);
      g.scale(q, q);
      LOOK.__i = { ...LOOK.__i, onlyGun: 1 };
      man('__i', { t: 1 });
      g.restore();
    } else if (I.slot === 'armor') {
      g.save();
      g.translate(-1, 44);
      g.scale(1.95, 1.95);
      LOOK.__i = { ...LOOK.__i, onlyBody: 1 };
      man('__i', { t: 1 });
      g.restore();
    } else if (I.slot === 'head') {
      g.save();
      g.translate(-3, 118);
      g.scale(1.8, 1.8);
      LOOK.__i = { ...LOOK.__i, onlyHead: 1 };
      man('__i', { t: 1 });
      g.restore();
    } else EXTRA[I.id] && EXTRA[I.id]();
    LOOK.__i = old;
  }
  const EXTRA = {
    e_none() {
      L('M-26 -20Q0 -8 26 -20V24Q0 34 -26 24Z', 4, '#8a7660');
      L('M-26 -20Q0 -8 26 -20', 7, '#8a7660');
    },
    e_boots() {
      for (const x of [-32, 4])
        at(x, 6, () => {
          O('M-10 -34H12V0Q28 2 28 18Q28 24 22 24H-12Q-10 0 -10 -34Z', '#5a3f2c', { x: 7, y: 5 });
          O('M-14 22H30V31H-14Z', C.blk, { w: 2.6, flat: 1 });
          L('M12 -24l-9 3M12 -14l-9 3M13 -4l-9 3', 2.4, C.ye);
          O(RR(-13, -40, 28, 10, 4), '#7a5a40', { w: 2.6, x: 3, y: 2 });
        });
    },
    e_med() {
      O(RR(-40, -24, 80, 56, 8), '#fff3d8', { x: 8, y: 8 });
      X('M-14 -26Q-14 -38 0 -38Q14 -38 14 -26', 5, '#c8b898');
      F('M-8 -16h16v12h12v16h-12v12h-16v-12h-12v-16h12Z', C.red);
    },
    e_coffee() {
      O('M-28 -26H20V16Q20 32 4 32H-12Q-28 32 -28 16Z', C.wh, { x: 9, y: 6 });
      F(E(-4, -26, 22, 6), '#5a3418');
      L(E(-4, -26, 24, 7), 3.4, OUT);
      L('M20 -16Q40 -16 38 0Q36 14 20 12', 11, OUT);
      L('M20 -16Q40 -16 38 0Q36 14 20 12', 5, C.wh);
      F('M-14 -6l5 5l5 -5l5 5l-10 11l-10 -11Z', C.red);
      L('M-12 -40q-7 -9 0 -16q7 -8 0 -14M4 -40q-7 -9 0 -16', 4, '#ffffffcc');
    },
    e_clover() {
      for (let i = 0; i < 4; i++)
        at(
          0,
          -4,
          () => O('M0 0Q-24 -8 -18 -28Q-10 -38 0 -26Q10 -38 18 -28Q24 -8 0 0Z', '#4faa3a', { x: 5, y: 6 }),
          (i * Math.PI) / 2 + 0.3
        );
      L('M2 0Q8 20 0 38', 8, OUT);
      L('M2 0Q8 20 0 38', 4, '#3d8526');
    }
  };
  root.DR = {
    man,
    itemPic,
    paint: c => {
      PNT = c || null;
    },
    MISC,
    use: c => {
      g = c;
    },
    get g() {
      return g;
    },
    O,
    F,
    L,
    X,
    E,
    Q,
    RR,
    at,
    mix,
    dk,
    lt,
    P,
    C,
    OUT,
    LOOK,
    UNIT,
    TB,
    TT,
    TOP,
    pad,
    ICON,
    cyl,
    lamp,
    box3,
    P2,
    ground,
    foot,
    plate,
    pc,
    headSpr,
    recoil,
    fall
  };
})(window);
