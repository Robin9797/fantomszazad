// ===== VIPERA ŐRNAGY ===== festett figura az új grafikához (a régi grafikán marad a draw.js rajza)
// Magas, karcsú, hosszú kabát bíbor béléssel, zöld hajfonat, ferde svájcisapka kígyójelvénnyel, mérges élű szablya.
'use strict';
(() => {
  const { F, L, E, Q, RR, at, mix, dk, lt, OUT } = DR,
    G = () => DR.g,
    COAT = '#5d3b86',
    LIN = '#c12a4c',
    HAIR = '#2f9a5c',
    SKIN = '#f3bf95',
    GOLD = '#f2b632',
    POI = '#8cf04a',
    BOOT = '#38324a';
  const lg = (x0, y0, x1, y1, ...st) => {
    const q = G().createLinearGradient(x0, y0, x1, y1);
    st.forEach((s, i) => q.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s));
    return q;
  };
  // test: körvonal, színátmenet, a részletek az alakon belül
  const body = (d, fill, inside, w) => {
    const g = G(),
      p = DR.P(d);
    g.save();
    g.lineJoin = 'round';
    g.lineWidth = (w || 2.4) * 2;
    g.strokeStyle = OUT;
    g.stroke(p);
    g.fillStyle = fill;
    g.fill(p);
    if (inside) {
      g.clip(p);
      inside(g);
    }
    g.restore();
  };
  // két csont: váll/csípő (x, y) -> kéz/láb (a, b); s: merre hajlik; visszaadja a könyök/térd helyét
  const joint = (x, y, a, b, l1, l2, s) => {
    const d = Math.min(l1 + l2 - 0.4, Math.max(4, Math.hypot(a - x, b - y))),
      A = Math.atan2(b - y, a - x),
      c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    return [x + Math.cos(A - c * s) * l1, y + Math.sin(A - c * s) * l1];
  };
  // vékonyodó tag: a -> b, w0 -> w1 vastagság
  const limb = (a, b, w0, w1) => {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / n,
      ny = (b[0] - a[0]) / n,
      f = v => v.toFixed(1);
    return `M${f(a[0] + nx * w0)} ${f(a[1] + ny * w0)}A${w0} ${w0} 0 1 1 ${f(a[0] - nx * w0)} ${f(a[1] - ny * w0)}L${f(b[0] - nx * w1)} ${f(b[1] - ny * w1)}A${w1} ${w1} 0 1 1 ${f(b[0] + nx * w1)} ${f(b[1] + ny * w1)}Z`;
  };
  const side = (c, x, w) => lg(x - w, 0, x + w, 0, lt(c, 0.35), c, dk(c, 0.45));
  function leg(hx, fx, up, near) {
    const c = near ? '#4a3a62' : '#33284a',
      bt = near ? BOOT : '#262236',
      fy = -5 - up,
      k = joint(hx, -46, fx - 1, fy, 21, 22, 1),
      tilt = up > 0.6 ? up * 0.05 : fx - hx < -9 ? 0.25 : fx - hx > 11 ? -0.2 : 0;
    body(limb([hx, -46], k, 6.4, 4.8), side(c, hx, 8), () => L(`M${hx - 3} -44L${k[0] - 3} ${k[1]}`, 1.4, lt(c, 0.3)));
    // magas szárú csizma
    body(limb([k[0], k[1] + 1], [fx - 1, fy - 1], 5.4, 4.2), side(bt, (k[0] + fx) / 2, 7), () => L(`M${k[0] - 2.6} ${k[1] + 3}L${fx - 3} ${fy - 2}`, 1.7, '#9a94bc'));
    at(
      fx,
      -up,
      () => {
        body('M-6 -10Q-1 -13 4 -10Q6 -6 13 -4.500Q16 -3 15 0H4L2 -1.500L-2 -1.500L-2.500 0H-6.500Z', lg(0, -11, 0, 0, lt(bt, 0.32), bt, dk(bt, 0.4)), () => L('M4 -7Q8 -4.500 12 -3.500', 1.3, '#a8a2c8'), 2.2);
      },
      tilt
    );
    at(k[0], k[1], () => {
      body('M-6.500 -4Q0 -7 6.500 -4L6 1Q0 -1.500 -6 1Z', near ? LIN : dk(LIN, 0.4), 0, 1.8);
      if (near) F(E(1, -3, 1.6), GOLD);
    }, Math.atan2(fy - k[1], fx - k[0]) - 1.57);
  }
  // hajfonat: lengő ív mentén kisebbedő tincsek
  function braid(T, wk, dv) {
    const n = 7,
      pt = [];
    let x = -14,
      y = -98;
    for (let i = 0; i < n; i++) {
      const a = 2.5 - i * 0.17 - (wk ? 0.18 : 0) + Math.sin(T * 3 - i * 0.75) * (0.07 + i * 0.035) + dv;
      pt.push([x, y, a]);
      x += Math.cos(a) * 7.4;
      y += Math.sin(a) * 7.4;
    }
    for (let i = n - 1; i >= 0; i--) {
      const [a, b, r] = pt[i],
        s = 6.8 - i * 0.55;
      at(
        a,
        b,
        () => {
          if (i === n - 1) {
            body('M-1 -3Q8 -5 15 1Q7 5 -1 3Z', lg(0, -4, 0, 4, lt(HAIR, 0.4), HAIR, dk(HAIR, 0.4)), 0, 2);
            body(RR(-3, -3.6, 4, 7.2, 1.4), GOLD, () => F('M-3 1h4v3h-4Z', '#a8641e'), 1.7);
            return;
          }
          body(`M-3 ${-s * 0.7}Q5 ${-s * 1.25} 10.500 0Q5 ${s * 1.2} -3 ${s * 0.7}Z`, lg(0, -s, 0, s, lt(HAIR, 0.5), HAIR, dk(HAIR, 0.5)), () => {
            L(`M-2 ${-s * 0.2}Q4 ${-s * 0.6} 9 0M-2 ${s * 0.4}Q4 ${s * 0.4} 9 0`, 1, dk(HAIR, 0.55));
          }, 2);
        },
        r
      );
    }
  }
  function saber() {
    const d = 'M3 -2.600Q22 -5 49 -15Q41 1 4 3.200Z';
    body(d, lg(0, -8, 3, 4, '#ffffff', '#cfdbe6', '#7f8fa8'), () => {
      F('M10 3.500Q38 0 49 -15L46 -7Q36 4 10 5Z', POI, 0.95);
      L('M7 -0.600Q26 -2.500 42 -10', 1, '#8496ae');
      L('M7 -2.200Q26 -5 44 -12.500', 1.1, '#ffffff');
    }, 2);
    // kígyófejes kosárvédő
    L('M-7 5Q5 11 5 -5', 5, OUT);
    L('M-7 5Q5 11 5 -5', 2.4, GOLD);
    body(E(5, -5.500, 3.2, 2.6), GOLD, () => F(E(6, -6, 0.9), '#c12a4c'), 1.5);
    L('M-8 0H3', 6.4, OUT);
    L('M-8 0H3', 3.4, '#6b3a2a');
    body(E(-9, 0, 2.6), GOLD, 0, 1.5);
  }
  function sleeve(sh, el, ha, c) {
    body(limb(sh, el, 6, 4.8), lg(sh[0] - 6, sh[1] - 5, sh[0] + 7, sh[1] + 8, lt(c, 0.4), c, dk(c, 0.42)), 0);
    body(limb(el, ha, 5, 4.4), lg(el[0], el[1] - 6, el[0] + 2, el[1] + 7, lt(c, 0.36), c, dk(c, 0.45)), 0);
    // bíbor kézelő, kesztyű
    const m = [ha[0] + (el[0] - ha[0]) * 0.34, ha[1] + (el[1] - ha[1]) * 0.34];
    body(limb(m, [ha[0] + (el[0] - ha[0]) * 0.12, ha[1] + (el[1] - ha[1]) * 0.12], 5.6, 5.8), lg(m[0], m[1] - 6, m[0], m[1] + 6, lt(LIN, 0.3), LIN, dk(LIN, 0.4)), 0, 1.9);
    body(E(ha[0], ha[1], 4.9, 4.6), lg(ha[0] - 4, ha[1] - 4, ha[0] + 4, ha[1] + 4, '#77718f', '#3d3850', '#231f30'), 0, 2);
  }
  function head(T, ko, U) {
    const blink = !ko && T % 4.2 > 2.98 && T % 4.2 < 3.06;
    // hátsó haj és nyak
    body('M-17 -14Q-20 6 -9 13L4 12L6 -14Z', lg(-18, -10, 4, 12, lt(HAIR, 0.2), HAIR, dk(HAIR, 0.5)), 0);
    // arc: hegyesebb áll
    body('M-12 -13Q-14 4 -6 11Q3 18 9 13Q16 6 16 -4Q16 -10 14 -14Z', lg(-8, -12, 14, 18, [0, lt(SKIN, 0.4)], [0.55, SKIN], [1, '#e39a78']), () => {
      F('M-14 -16H18V-9.500Q0 -6.500 -14 -9.500Z', '#b0605a', 0.3);
      F('M-14 7Q-6 14 6 17L-6 20L-18 10Z', '#c9745f', 0.32);
      F(E(0, 6.500, 4, 2.2), '#ff8f78', 0.32);
    });
    // fül zöld fülbevalóval
    body(E(-9, 1, 3, 4), SKIN, () => F(E(-8.500, 1.500, 1.4, 2.2), '#b8684f'), 1.5);
    body('M-9 6l2.200 3.500l-2.200 3.500l-2.200 -3.500Z', POI, 0, 1.3);
    if (ko) L('M0 -4l5 5M5 -4l-5 5M9 -4l4.500 5M13.500 -4l-4.500 5', 2, OUT);
    else {
      // szemek: mandulaforma, zöld írisz, hasított pupilla, festett szemhéj
      F('M-3.500 -2.500Q0 -7.500 6 -4.500L6.500 -1.500Q1 -5 -2.500 -0.500Z', '#9a5ac0', 0.8);
      F('M9.500 -4.500Q13 -7 15.500 -4V-2Q12.500 -4.500 9.500 -2Z', '#9a5ac0', 0.8);
      if (blink) L('M-1.500 0Q2 2.500 6 0.500M10 0.500Q12.500 2 14.500 0', 1.8, OUT);
      else {
        F('M-2 -0.500Q1.500 -4.500 6.500 -1Q6 3.500 2.500 3.500Q-0.500 3.200 -2 -0.500Z', '#fffdf4');
        F('M9.800 -1Q12.500 -4.200 15 -1Q14.600 3.200 12 3.200Q10 2.800 9.800 -1Z', '#fffdf4');
        F(E(3.400, 0.200, 2, 2.6), '#4fae2c');
        F(E(12.700, 0.100, 1.6, 2.4), '#4fae2c');
        F(E(3.600, 0.200, 0.8, 2.2), OUT);
        F(E(12.900, 0.100, 0.7, 2), OUT);
        F(E(2.700, -0.900, 0.7), '#fff');
        F(E(12.200, -0.900, 0.6), '#fff');
        L('M-4.200 -2.200Q1.500 -5.500 6.800 -1.300M9.600 -1.600Q12.600 -4.600 15.200 -1.600', 1.7, OUT);
      }
      L(U > 0.3 ? 'M-2 -8.500L6 -5M10.500 -5L15 -8' : 'M-3 -7.500Q2 -9.500 6 -6.500M10.500 -6.500Q13 -8 15 -7', 1.5, '#1f5a3a');
    }
    // sebhely, orr, félmosoly
    L('M-4 3l4.500 5.500M-3.500 7l3 -2', 1.2, '#c0503f');
    L('M9 3q1.800 2 0 2.800', 1.2, '#a85a48');
    L('M4.500 10Q8.500 11.500 12 8.500', 2, '#b8233f');
    L('M6 9.900Q8.500 10.400 10.500 9.200', 0.7, '#ff9aa0');
    F(E(2.500, 7.500, 0.6), '#5a2a24');
    // homlokba lógó tincs
    body('M-13 -14Q-16 -2 -10 4Q-9 -4 -4 -7Q2 -10 9 -15Z', lg(-14, -14, 2, 2, lt(HAIR, 0.5), HAIR, dk(HAIR, 0.42)), () => L('M-11 -10Q-12 -4 -10 1M-6 -11Q-9 -7 -9 -3', 1, dk(HAIR, 0.5)), 2);
    // ferde svájcisapka
    body('M16.500 -11.500Q0 -16 -16 -10Q-22 -3 -27 -6Q-32 -11 -26 -19Q-18 -28 -2 -27Q15 -26 18 -17Q19 -13 16.500 -11.500Z', lg(-20, -27, 12, -8, '#e85a72', '#a81f40', '#5a1230'), () => {
      F(E(-9, -22.500, 9, 2.4), '#ffc0c0', 0.55);
      F('M-33 -9Q-24 -9 -17 -15Q0 -19.500 20 -14V-4H-33Z', '#3a0f30', 0.34);
      L('M-24 -12Q-16 -20 -4 -20M-21 -8Q-17 -14 -9 -16', 1.1, '#5a1230');
    });
    body('M-17 -12Q0 -17 17 -12L16.500 -8Q0 -12.500 -16 -7.500Z', lg(-16, 0, 16, 0, '#5a4a7a', '#33284a', '#1f1830'), 0, 1.9);
    // kígyójelvény
    at(8, -17.500, () => {
      body(E(0, 0, 4.7, 5), lg(-4, -5, 4, 5, '#ffe98a', GOLD, '#a8641e'), 0, 1.7);
      L('M2.500 -3Q-3 -4 -1 -1Q3 0.500 1.500 2.800Q-0.500 4 -3 2.500', 1.8, '#2f7a2a');
      F(E(2.600, -3, 1.2), '#2f7a2a');
    });
  }
  function viper(p) {
    const wk = p.w !== undefined && p.w !== null,
      w = p.w || 0,
      T = p.t || 0,
      A = p.a || 0,
      hit = DR.recoil(A, p.m) * (p.m ? 1 : 0.55),
      U = p.u || 0,
      ko = p.d !== undefined && p.d > 0.25,
      sw = wk ? Math.sin(w) : 0,
      cw = wk ? Math.cos(w) : 0,
      br = wk ? 0 : Math.sin(T * 3),
      bob = wk ? Math.abs(cw) * 3.4 : br * 0.8,
      fw = Math.max(0, hit),
      g = G();
    G2.soft = 1;
    g.save();
    if (p.d !== undefined) {
      const [x, y, r, k] = DR.fall(p.d);
      g.translate(x * 0.35, y);
      g.scale(1, k);
      g.rotate(r);
      g.translate(0, Math.min(1, p.d * 2.2) * -8);
    }
    const lean = (wk ? 0.07 : 0) + hit * 0.16 - U * 0.1,
      fl = Math.sin(T * (wk ? 9 : 3)) * (wk ? 4 : 2) + (wk ? 9 : 0) + fw * 8, // a kabát lebbenése
      upper = f => {
        g.save();
        g.translate(fw * 7 - U * 3, -bob);
        g.translate(0, -46);
        g.rotate(lean);
        g.translate(0, 46);
        f();
        g.restore();
      };
    // kabát hátulja: kívül lila, belül bíbor
    upper(() => {
      body(`M-9 -58Q${-20 - fl} -40 ${-25 - fl * 1.5} ${-12 - fl * 0.7}L${-14 - fl} ${-13 - fl * 0.2}L${-9 - fl * 0.6} -8L-2 -13L4 -9L9 -14L8 -56Z`, lg(-24, -40, 10, -20, lt(LIN, 0.12), dk(LIN, 0.2), dk(LIN, 0.55)), () => {
        L(`M-6 -52Q${-13 - fl} -34 ${-15 - fl} -14M2 -50Q0 -30 -3 -12`, 1.8, dk(LIN, 0.62));
      });
      braid(T, wk, hit * 0.25);
    });
    // távoli kar csípőn, lábak
    upper(() => sleeve([7, -72], U ? [17, -66] : [18, -62 + br], U ? [19, -76] : [11, -52], dk(COAT, 0.35)));
    leg(4.5, wk ? 3 + sw * 17 : 10 + fw * 9 + U * 3, Math.max(0, cw) * 9, 0);
    leg(-3.5, wk ? -2 - sw * 17 : -8 - fw * 4 - U * 4, Math.max(0, -cw) * 9, 1);
    upper(() => {
      // törzs: karcsúsított zubbony
      body('M-11 -76Q-3 -81 9 -77Q14 -72 12 -64Q9 -56 9 -52L11 -42Q0 -37 -11 -42L-9 -53Q-15 -64 -11 -76Z', lg(-12, -76, 13, -44, lt(COAT, 0.42), COAT, dk(COAT, 0.5)), () => {
        F('M3 -80L12 -76L13 -60L8 -41H2Q6 -58 3 -80Z', dk(LIN, 0.15));
        F('M6 -78L13 -74L13 -60L9 -41H6Q9 -58 6 -78Z', dk(LIN, 0.45));
        L('M3 -78Q6 -58 2.500 -42', 1.5, GOLD);
        for (let i = 0; i < 4; i++) {
          F(E(-0.5 + i * 0.3, -72 + i * 6.500, 1.7), OUT);
          F(E(-0.8 + i * 0.3, -72.500 + i * 6.500, 1.2), '#ffd95a');
        }
      });
      // közeli kabátszárny
      body(`M-10 -47Q${-17 - fl * 0.7} -32 ${-20 - fl * 1.2} ${-15 - fl * 0.5}L${-12 - fl * 0.8} -17L${-8 - fl * 0.5} -11.500L-3 -17L0 -46Z`, lg(-20, -40, 2, -20, lt(COAT, 0.42), COAT, dk(COAT, 0.45)), () => {
        L(`M-6 -44Q${-10 - fl * 0.6} -30 ${-11 - fl * 0.8} -14`, 1.6, dk(COAT, 0.55));
        L(`M-20 -15.500L-12 -18L-8 -13L-3 -18`, 1.6, GOLD);
      });
      // öv kígyófejes csattal
      body('M-11 -49.500Q0 -45 11 -49.500V-44Q0 -39.500 -11 -44Z', lg(-11, 0, 11, 0, '#8a5a3a', '#5a3424', '#33201c'), 0, 1.9);
      body(E(4, -44.500, 4, 3.6), lg(0, -48, 8, -41, '#ffe98a', GOLD, '#a8641e'), () => F(E(4, -44.500, 1.9), POI), 1.6);
      // magas gallér
      body('M-10 -76Q-13 -84 -9 -89L2 -80L11 -87Q13 -80 9 -75Q0 -71 -10 -76Z', lg(-11, -88, 11, -74, lt(LIN, 0.3), LIN, dk(LIN, 0.42)), () => L('M-9 -87L2 -78.500L11 -85.500', 1.5, GOLD), 2.1);
    });
    upper(() => at(1.5, -97 + br * 0.5, () => head(T, ko, U), -0.03 + hit * 0.05 - lean * 0.6));
    // szablyás kar
    upper(() => {
      let hx = 17 + (wk ? -sw * 3 : 0),
        hy = -53 + br,
        an = -0.5 + (wk ? sw * 0.06 : br * 0.02);
      if (hit < 0) {
        const q = -hit / 0.45;
        hx -= q * 21;
        hy -= q * 27;
        an -= q * 1.35;
      } else {
        hx += hit * 11;
        hy -= hit * 4;
        an += hit * 0.85;
      }
      hx += (19 - hx) * U;
      hy += (-70 - hy) * U;
      an += (-1.42 - an) * U;
      if (ko) {
        hx = 14;
        hy = -48;
        an = 0.5;
      }
      const sh = [-7, -71],
        el = joint(sh[0], sh[1], hx, hy, 16, 17, -1);
      if (p.m && A > 0.22 && A < 0.62) {
        // a vágás mérgeszöld íve
        g.save();
        g.globalAlpha = 0.85 * (1 - (A - 0.22) / 0.4);
        g.lineCap = 'round';
        L('M0 -120Q54 -108 62 -48', 11, POI);
        L('M6 -117Q52 -104 60 -53', 4.5, '#f6ffd8');
        g.restore();
      }
      at(hx, hy, saber, an);
      sleeve(sh, el, [hx, hy], COAT);
      // vállap arany rojttal
      body('M-16 -73Q-14 -81 -5 -80Q2 -78 1 -71Q-7 -68 -16 -73Z', lg(-14, -80, 0, -70, lt(LIN, 0.4), LIN, dk(LIN, 0.4)), 0, 2);
      for (let i = 0; i < 5; i++) L(`M${-14.5 + i * 3.4} ${-71.500 + Math.min(i, 1) * 1.2}v3.500`, 2, i & 1 ? '#c8862a' : '#ffd95a');
      F(E(-7, -75.500, 1.7), GOLD);
    });
    g.restore();
  }
  const old = DR.UNIT.viper;
  DR.UNIT.viper = p => (G2.on ? viper(p || {}) : old(p));
})();
