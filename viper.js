// ===== VIPERA ŐRNAGY ===== kemény katonanő kalózos beütéssel: ferde barett, szemkötő, vastag hajfonat, tábori kabát, széles kard
// A testét a bab.js közös figurája rajzolja (LOOK.viper.vip), innen jönnek az egyedi részletek. A régi grafikán a draw.js rajza marad.
'use strict';
const VIP = (() => {
  const { O, F, L, X, E, RR, at, dk, lt, OUT } = DR,
    G = () => DR.g,
    HAIR = '#b23a52',
    BERET = '#5b3590',
    STEEL = '#76809a',
    GOLD = '#ffc83a',
    POI = '#8cf04a';
  const body = (...a) => BAB.body(...a);
  const snake = (x, y, k, r) =>
    at(x, y, () => {
      L('M5 -5Q-6 -7 -3 -1.500Q5 1 2 4.500Q-1 6.500 -6 4.500', 5.4, OUT);
      L('M5 -5Q-6 -7 -3 -1.500Q5 1 2 4.500Q-1 6.500 -6 4.500', 2.8, POI);
      F(E(5.4, -5, 2.4, 2), POI);
    }, r || 0, k);
  // vastag, lengő hajfonat a hátán, zöld szalaggal a végén
  function back(T, wk, hit, U) {
    const f = wk ? 0.26 : 0,
      n = 5,
      pt = [];
    let x = -15,
      y = -62;
    for (let i = 0; i < n; i++) {
      const a = 2.45 - i * 0.2 + f * (0.4 + i * 0.22) + Math.sin(T * (wk ? 9 : 3) - i * 0.8) * (0.05 + i * 0.035) + Math.max(0, hit) * 0.3 + U * 0.15;
      pt.push([x, y, a]);
      x += Math.cos(a) * 9.6;
      y += Math.sin(a) * 9.6;
    }
    at(x, y, () => {
      O('M-3 -4Q7 -8 17 1Q7 7 -3 4Z', HAIR, { w: 3, x: 1, y: 3, h: 0 });
      O(RR(-5, -5.5, 6, 11, 2), POI, { w: 2.6, x: 1, y: 3, h: 0 });
    }, pt[n - 1][2]);
    for (let i = n - 1; i >= 0; i--) {
      const s = 9.4 - i * 0.7;
      at(pt[i][0], pt[i][1], () => {
        O(`M-5 ${-s * 0.75}Q5 ${-s * 1.25} 12 0Q5 ${s * 1.25} -5 ${s * 0.75}Z`, HAIR, { w: 3, x: 1, y: 4, h: 0 });
        L(`M-2 ${-s * 0.35}Q4 ${-s * 0.5} 8 -1`, 2, lt(HAIR, 0.28));
      }, pt[i][2]);
    }
  }
  // ---- fej ---- (ugyanaz a hely és méret, mint a többi figuránál)
  function head(o, p, hit) {
    const s = o.skin,
      U = p.u || 0,
      T = p.t || 0,
      dead = p.d !== undefined,
      mad = U || Math.abs(hit) > 0.3,
      blink = !dead && T % 4.2 > 2.98 && T % 4.2 < 3.06;
    // tarkóra fogott haj
    O('M-8 -74Q-27 -72 -23 -56Q-20 -46 -8 -50Z', HAIR, { w: 3.4, x: 3, y: 4, h: 0 });
    // arc: határozott áll
    body('M-15 -70Q-18 -50 -10 -44Q-1 -37 7 -37Q15 -39 20 -45Q24 -52 23 -70Z', s, 'M15 -72Q19 -54 8 -46Q-4 -41 -14 -48L-10 -34H28V-72Z', 0);
    F('M-18 -72H26V-61.500Q4 -67 -17 -60Z', dk(s, 0.42), 0.6);
    O(E(-14, -54, 4.4, 5.4), s, { w: 2.6, flat: 1 });
    F(E(-13.4, -53.5, 2, 3), dk(s, 0.38));
    // hadifestés
    F('M-8 -50.500L5 -48.500L4.500 -45.700L-7 -47.500Z', '#5f9a34');
    F('M-5.500 -46L4 -44.500L3 -42.300L-3.500 -43.500Z', '#5f9a34');
    // orr
    O('M10 -55Q17 -54 17 -49.500Q14 -47 9 -49Z', s, { w: 0, x: 2, y: 2, h: 0 });
    // bal szem: éles tekintet, vastag felső szemhéj
    if (dead) L('M0 -58l6 5M6 -58l-6 5', 2.4, OUT);
    else if (blink) L('M-2.500 -55h11', 2.4, OUT);
    else {
      F('M-4 -60.500L8.800 -58L8 -52Q3 -49.300 -2.400 -51.800Z', '#fff8ea');
      F(E(3.800, -55, 3.200, 3.500), '#4fae2c');
      F(E(4.200, -55, 1.600, 2.700), OUT);
      F(E(2.800, -56.6, 1.100), '#ffffff');
      L('M-6.500 -62.500L-3.500 -60.500L9 -57.800', 2.6, OUT);
    }
    // szemkötő; ha kiütik, felcsúszik a homlokára, és kiderül, hogy alatta ép a szeme
    if (dead) {
      L('M13 -58l5.500 5M18.500 -58l-5.500 5', 2.4, OUT);
      O('M9 -68h12v5q-6 5 -12 0Z', '#2b2536', { w: 2, flat: 1 });
    } else {
      L('M-16 -60L10 -58M21 -60L25 -63', 3, OUT);
      O('M9 -61Q15.500 -63.500 22.500 -61.500L22 -54Q16 -48.500 10 -54Z', '#2b2536', { w: 2.4, flat: 1 });
      L('M12 -59.500Q16 -61 19.500 -60', 1.8, '#6d6484');
    }
    // sebhely a szemkötő alatt
    L('M18.500 -51L17 -46', 1.8, '#a85a4a');
    // szemöldök
    L(mad ? 'M-4.500 -65.500L8.500 -60.500' : 'M-4.500 -64.500L8 -61.500', 3.6, OUT);
    // száj: harcias félmosoly
    if (dead) L('M7 -42.500q4 -3 8 0', 2.4, dk(s, 0.72));
    else if (mad) {
      O('M4 -45Q11 -43.500 17 -46Q16.500 -40 11 -40Q6 -40 4 -45Z', '#5a1626', { w: 1.8, flat: 1 });
      F('M5.500 -44Q11 -42.700 16 -44.700V-43Q11 -41.200 6.500 -42.300Z', '#fff8ea');
    } else L('M5.500 -42.500Q11 -40.800 16 -44.500', 2.6, dk(s, 0.8));
    beret(dead, p.d);
  }
  function beret(dead, d) {
    const g = G();
    // homlokba hulló tincs
    O('M-15 -70Q-20 -57 -14 -49Q-11 -58 -4 -62Q4 -65 12 -71Z', HAIR, { w: 2.8, x: 1, y: 3, h: 0 });
    L('M-13 -66Q-15.500 -60 -13.500 -55M-7 -67Q-9 -64 -10 -61', 1.8, lt(HAIR, 0.28));
    g.save();
    if (dead) {
      // a barett lerepül
      const f = Math.min(1, d * 1.5);
      O('M-16 -64Q-17 -84 4 -84Q25 -84 23 -65Q4 -72 -16 -64Z', HAIR, { w: 3, x: 5, y: 3, h: 0 });
      g.translate(4 + Math.sin(f * 3.14) * 16, -72 - f * 24);
      g.rotate(f * 0.55);
      g.translate(-4, 72);
    }
    body('M-17 -66Q-40 -66 -38 -79Q-34 -91 -10 -93Q16 -98 28 -84Q32 -75 26 -67Q4 -76 -17 -66Z', BERET, 'M10 -102Q24 -84 10 -62H38V-102Z', 'M-32 -76Q-28 -85 -12 -88Q-20 -80 -22 -73Z', 3.8);
    L('M-26 -71Q-22 -77 -13 -79', 2.2, dk(BERET, 0.45));
    O('M-20 -68Q4 -78 27 -69L26.500 -62Q4 -71 -19 -60.500Z', '#2f2a3d', { w: 2.8, flat: 1 });
    // jelvény: kígyó pajzson
    O('M5 -91Q14 -93 22 -90Q23 -78 14 -71Q5 -77 5 -91Z', GOLD, { w: 2.6, x: 2, y: 2, h: 0 });
    snake(13.6, -83, 0.78);
    g.restore();
  }
  // a mellényen: az örök második hely érme és mérges fiolák
  function torso() {
    O('M8 -46h7v8h-7Z', '#c12a4c', { w: 1.8, flat: 1 });
    O(E(11.5, -33, 5.8), '#dfe6ee', { w: 2, flat: 1 });
    L('M10 -35.500V-30.500M13 -35.500V-30.500M8.200 -35.800H14.800M8.200 -30.200H14.800', 1.5, OUT); // római kettes: tükrözve is jó
    for (const x of [-9, -2]) {
      O(RR(x, -32, 5, 11, 2), POI, { w: 2, x: 1.4, y: 2, h: 0 });
      F(RR(x, -33, 5, 3.4, 1), '#33304e');
    }
  }
  // acél vállvért kígyóval, tüskével
  function pad() {
    O('M-26 -44l-6 -9l11 4Z', '#e8e2ea', { w: 2.4, x: 2, y: 2, h: 0 });
    O('M-19 -48l-2 -10l9 7Z', '#e8e2ea', { w: 2.4, x: 2, y: 2, h: 0 });
    body('M-28 -32Q-30 -50 -15 -50Q-3 -49 -5 -33Q-15 -28 -28 -32Z', STEEL, 'M-11 -56Q-8 -40 -15 -26H2V-56Z', 'M-25 -38Q-24 -46 -17 -47Q-22 -41 -21 -37Z', 3.2);
    snake(-16.5, -39.5, 0.86);
  }
  // széles kalózkard, mérges éllel, kosaras markolattal
  function saber() {
    const d = 'M3 -4.500Q26 -8 48 -20Q55 -14 50 -4Q34 9 4 6Z';
    body(d, '#dfe9f0', 0, 0, 3.2);
    G().save();
    G().clip(DR.P(d));
    F('M4 8Q34 7 52 -14L60 -4Q40 16 4 12Z', POI);
    L('M7 -2Q28 -5 45 -14', 2, '#ffffff');
    L('M12 1.500Q28 -0.500 40 -6', 1.6, '#9aa9ba');
    G().restore();
    L('M-9 7Q7 15 7 -9', 7, OUT);
    L('M-9 7Q7 15 7 -9', 3.4, GOLD);
    X('M-9 0H3', 5, '#6b3a2a', 4.4);
    O(E(-11, 0, 3.4), GOLD, { w: 2, flat: 1 });
  }
  // kardos kéz helye és a penge dőlése a mozdulat szerint
  function hand(p, wk, sw, br, hit) {
    const U = p.u || 0;
    let x = 33 + (wk ? sw * 2 : 0),
      y = -26 + br * 0.6,
      a = -0.62 + (wk ? sw * 0.07 : br * 0.025);
    if (hit < 0) {
      const q = -hit / 0.45;
      x -= q * 14;
      y -= q * 28;
      a -= q * 0.9;
    } else {
      x += hit * 7;
      y -= hit * 3;
      a += hit * 0.95;
    }
    x += (27 - x) * U;
    y += (-60 - y) * U;
    a += (-1.25 - a) * U;
    return p.d !== undefined ? [26, -26, 0.35] : [x, y, a];
  }
  // a vágás mérgeszöld íve
  function slash(A) {
    if (A < 0.2 || A > 0.66) return;
    const g = G();
    g.save();
    g.globalAlpha *= 0.85 * (1 - (A - 0.2) / 0.46);
    L('M16 -104Q72 -92 84 -34', 12, POI);
    L('M24 -101Q70 -88 82 -40', 4.6, '#f6ffd8');
    g.restore();
  }
  return { back, head, torso, pad, saber, hand, slash };
})();
