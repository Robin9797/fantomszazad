// ===== BÁZIS ===== a tábor rajza. Az épületek a szintjükkel együtt nőnek (0 = üres telek, 1–5).
'use strict';
const { RR: dRR, Q: dQ, C: dC } = DR;
// hol állnak: x, y a talppont, w: a koppintható szélesség, h: magasság
const BPOS = {
  hq: [600, 288, 230, 150],
  comms: [880, 288, 170, 190],
  works: [322, 306, 190, 130],
  camp: [806, 452, 230, 110],
  store: [420, 462, 200, 110],
  tent: [1000, 392, 150, 104]
};
const BW = 1560,
  BH = 600,
  BOX0 = 0;
let baseBg = null,
  bSel = '',
  bPop = {},
  bLast = 0,
  bFx = [];
const bSpr = new Map(),
  bc = { x: 600, y: 300, k: 1, on: 0 };
const GOLD = '#ffc928',
  PLANK = '#b98a4e',
  CONC = '#b9b3a4',
  BRICK = '#b0654a',
  SHEET = '#8d98a3';
const shadB = (w, h, x) => dF(dE(x || 8, 8, w, h || w * 0.2), OUT2, 0.28);
const winB = (x, y, w, h, lit) => {
  dO(dRR(x, y, w, h, 2), lit ? '#ffd97a' : '#5a7f94', { w: 2.4, flat: 1 });
  dL(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, 1.6, OUT2);
  if (!lit) dL(`M${x + 3} ${y + h * 0.4}l${w * 0.3} ${-h * 0.25}`, 2, '#cfe8ee');
};
const planks = (x, y, w, h, c) => {
    for (let q = y + 10; q < y + h; q += 11) dL(`M${x} ${q}h${w}`, 1.8, dDk(c, 0.3));
  },
  bricks = (x, y, w, h) => {
    for (let r = 0; r * 11 < h - 6; r++)
      for (let q = 0; q * 26 < w - 14; q++)
        if ((r * 3 + q * 2) % 5 < 2) dL(`M${x + 6 + q * 26 + (r % 2) * 9} ${y + 6 + r * 11}h11v5h-11Z`, 1.5, '#8a4a36');
  };
const starB = (x, y, r, c) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }
  dO(d + 'Z', c || GOLD, { w: 2.6, x: 2, y: 2, h: 1.4 });
};
// hosszú katonai sátor nyitott bejárattal (l: díszesség)
const tentB = (c, l) => {
  dO('M-24 12L-40 -48L72 -54L84 4Q28 20 -24 12Z', dDk(c, 0.22), { w: 3.6, x: 6, y: 5, h: 0 });
  dO('M-40 -46L-8 -92L56 -96L78 -52Q18 -38 -40 -46Z', c, { w: 3.8, x: 8, y: 7, h: 3 });
  dL('M14 -93L26 -44M36 -95L52 -46', 2, dDk(c, 0.35));
  dO('M-84 8L-72 -38L-8 -92L-32 -46L-20 12Q-52 18 -84 8Z', dLt(c, 0.14), { w: 3.8, x: 5, y: 5, h: 0 });
  dO('M-70 9L-62 -28Q-46 -54 -36 -42L-32 12Q-52 15 -70 9Z', '#2f2620', { w: 2.8, flat: 1 });
  dO('M-62 -28Q-46 -54 -36 -42L-40 -26Q-50 -18 -68 -8Z', dLt(c, 0.32), { w: 2.4, flat: 1 });
  dX(`M0 -92V${-112 - l * 3}`, 3.4, dC.std, 4);
};
const doorB = (x, y, w, h, c) => {
    dO(dRR(x, y, w, h, 2), c, { w: 2.6, x: 3, y: 2 });
    dF(dE(x + w - 5, y + h / 2, 2), GOLD);
  },
  bagsB = (x, y) => dAt(x, y, () => MAP.PROPS.bags(), 0, 0.62),
  crateB = (x, y, s, v) => dAt(x, y, () => MAP.PROPS.crates(v), 0, s || 0.6),
  barrelB = (x, y, s, v) => dAt(x, y, () => MAP.PROPS.barrels(v), 0, s || 0.6);
const chimney = (x, y, h) => {
  dO(`M${x} ${y}v${-h}h18v${h}Z`, '#a05a44', { w: 3, x: 5, y: 2 });
  dO(dRR(x - 3, y - h - 6, 24, 8, 1), CONC, { w: 2.6, x: 3, y: 2 });
};
const plot = icon => {
  // üres telek
  dF(dE(0, 2, 92, 30), '#8a6a3c', 0.5);
  dO(dE(0, 0, 84, 26), '#c9a468', { w: 2.6, x: 0, y: -4, h: 0 });
  dL('M-60 -6h22M10 12h30M-20 -14h18', 2.4, '#a88448');
  for (const [x, y] of [
    [-76, 2],
    [76, 2],
    [-40, 20],
    [42, 20],
    [-44, -18],
    [46, -18]
  ])
    dX(`M${x} ${y}v-20`, 5, dC.wood, 4);
  dL('M-76 -14L-40 4L42 4L76 -14M-76 -14L-44 -34L46 -34L76 -14', 2.6, OUT2);
  dL('M-76 -14L-40 4L42 4L76 -14M-76 -14L-44 -34L46 -34L76 -14', 1.3, '#ffe25a');
  dAt(-30, -2, () => {
    for (let i = 0; i < 3; i++) dO(`M-26 ${-i * 7}h52l6 -5h-52Z`, i % 2 ? '#d8a85c' : PLANK, { w: 2.2, x: 2, y: 2 });
  });
  dX('M34 4V-34', 5, dC.wood, 4);
  dO(dRR(12, -62, 46, 32, 4), '#fff3d8', { w: 3, x: 4, y: 4 });
  dAt(35, -46, () => {
    dX('M-9 9L5 -5', 4, dC.wood, 3);
    dO('M-3 -11L11 3L15 -3L4 -14Z', SHEET, { w: 2.2, x: 2, y: 2 });
  });
};
const BLD = {
  hq(l) {
    // Parancsnokság: sátor → faház → betonépület → tornyos → díszes főhadiszállás
    if (l === 1) {
      shadB(104, 24);
      dAt(0, 0, () => MAP.PROPS.tent(0), 0, 1.24);
      dO(dE(60, -52, 18), '#4f6622', { w: 2.8, x: 3, y: 3 });
      starB(60, -52, 13);
      bagsB(96, 8);
      crateB(-104, 8, 0.55);
      return;
    }
    const c = l < 3 ? PLANK : l < 5 ? CONC : '#cfc7b4',
      roof = l < 3 ? '#6f8a30' : l < 5 ? '#5d7426' : '#3f6a86';
    shadB(l > 3 ? 126 : 104, 26, 12);
    if (l > 3)
      for (const s of [-1, 1]) {
        const x = s < 0 ? -112 : 58;
        dO(`M${x} 6V-50H${x + 54}V6Q${x + 27} 12 ${x} 6Z`, dDk(c, 0.1), { x: 8, y: 5 });
        dO(`M${x - 5} -48L${x + 4} -64H${x + 50}L${x + 59} -48Z`, roof, { w: 3, x: 4, y: 5 });
        winB(x + 8, -38, 15, 18, 1);
        winB(x + 31, -38, 15, 18, 0);
      }
    if (l > 2) {
      dO('M-40 -66V-106H40V-66Z', dLt(c, 0.06), { x: 9, y: 4 });
      dO('M-48 -104L-36 -122H36L48 -104Z', roof, { x: 6, y: 5 });
      winB(-30, -96, 17, 18, 1);
      winB(13, -96, 17, 18, 1);
      dX('M24 -122V-142', 3, dC.std, 4);
    }
    dO(`M-66 8V-66H66V8Q0 17 -66 8Z`, c, { x: 11, y: 5, h: 3 });
    if (l < 3) planks(-65, -64, 130, 70, c);
    else {
      dL('M-66 -34H66', 2.4, dDk(c, 0.25));
      for (const x of [-60, 44]) for (let i = 0; i < 3; i++) dL(`M${x} ${-26 + i * 11}h12v5h-12Z`, 1.5, dDk(c, 0.3));
    }
    if (l < 3) {
      dO('M-82 -60L-46 -106H46L82 -60Z', roof, { x: 8, y: 9, h: 3 });
      for (let i = 0; i < 4; i++) dL(`M${-50 + i * 32} -62l${7 - i * 4} -40`, 1.8, dDk(roof, 0.35));
      starB(0, -82, 15);
    } else {
      dO('M-76 -62L-68 -76H68L76 -62Z', roof, { x: 6, y: 5 });
      starB(0, -54, l > 4 ? 0.1 : 13);
    }
    winB(-54, -46, 21, 23, 1);
    winB(33, -46, 21, 23, 1);
    doorB(-14, -34, 28, 44, l < 3 ? '#7a4b22' : '#4a5a3a');
    dO('M-20 -34L0 -46L20 -34Z', roof, { w: 2.6, x: 3, y: 3 });
    if (l > 3) {
      dO('M-20 -122V-140H20V-122Z', dLt(c, 0.1), { w: 3, x: 5, y: 3 });
      dO('M-26 -138H26L20 -148H-20Z', roof, { w: 3, x: 4, y: 3 });
      winB(-9, -136, 18, 11, 1);
    }
    if (l > 4) {
      for (const x of [-26, 20]) {
        dO(`M${x} 9V-38h7V9Z`, '#fff3d8', { w: 2.6, x: 2, y: 0 });
        dO(dRR(x - 3, -44, 13, 7, 1), GOLD, { w: 2.4, x: 2, y: 2 });
      }
      starB(0, -60, 19);
      for (const x of [-92, 78]) {
        dO(`M${x} -44h16v30l-8 -7l-8 7Z`, '#c8402c', { w: 2.4, x: 3, y: 2 });
        dF(dE(x + 8, -33, 4), GOLD);
      }
      dL('M-70 -69H70M-42 -112H42', 3, GOLD);
    }
    bagsB(-92, 14);
    bagsB(92, 14);
    if (l > 2) dAt(60, 20, () => MAP.PROPS.lamp(0), 0, 0.42);
  },
  works(l) {
    // Műhely
    shadB(92, 22);
    if (l === 1) {
      dX('M-62 4V-62M54 4V-50', 6, dC.wood, 5);
      dO('M-78 -58L62 -74L74 -46L-70 -36Z', '#8f9a68', { x: 5, y: 7, h: 3 });
      dL('M-40 -60l4 22M0 -65l5 22M36 -69l6 22', 2, '#6a7448');
      dO(dRR(-52, -24, 62, 8, 2), PLANK, { w: 2.8, x: 3, y: 3 });
      dX('M-46 -16V4M4 -16V4', 5, dC.wood, 4);
      dX('M-40 -30l12 -6M-20 -28h14', 4, SHEET, 3);
      dO('M20 4V-8H28V-14H14V-24H56Q50 -14 42 -14V-8H48V4Z', '#5a6472', { w: 3, x: 4, y: 4 });
      barrelB(84, 8, 0.5);
      return;
    }
    const c = l < 3 ? PLANK : BRICK,
      roof = l < 3 ? '#7a6a4a' : '#5a6472';
    if (l > 2) chimney(-58, -56, 48);
    if (l > 3) chimney(-30, -60, 58);
    if (l > 3) {
      dX('M96 6V-104', 7, GOLD, 5);
      dX('M96 -100H40', 6, GOLD, 5);
      dL('M96 -80L74 -100', 6, OUT2);
      dL('M96 -80L74 -100', 3, GOLD);
      dX('M46 -98V-76', 2, '#39404b', 2.4);
      dO('M40 -76h12v7q-6 8 -12 0Z', SHEET, { w: 2.4, x: 2, y: 2 });
    }
    dO('M-74 6V-56H70V6Q0 14 -74 6Z', c, { x: 11, y: 5, h: 3 });
    l < 3 ? planks(-73, -54, 142, 58, c) : bricks(-72, -54, 142, 58);
    dO('M-86 -52L-66 -84H60L82 -52Z', roof, { x: 8, y: 8, h: 3 });
    for (let i = 0; i < 6; i++) dL(`M${-60 + i * 24} -54l${6 - i * 2.5} -28`, 1.8, dDk(roof, 0.35));
    dO(dRR(-30, -44, 74, 52, 3), '#2f2620', { w: 3, flat: 1 });
    dF('M-30 8L-8 -44H20L44 8Z', '#ffb85a', 0.28);
    if (l > 2) {
      dO('M-20 4V-8L-12 -20H20L30 -8V4Z', '#7f9b35', { w: 2.8, x: 4, y: 4 });
      dO(dRR(-6, -30, 20, 12, 3), '#94ad42', { w: 2.6, x: 3, y: 3 });
      dX('M14 -25H36', 5, '#5d7426', 3);
      for (const x of [-12, 4, 20]) dO(dE(x, 4, 6), '#3b3438', { w: 2.2, x: 1, y: 1 });
    } else {
      dO('M-14 6V-6H-6V-12H-20V-20H24Q18 -12 10 -12V-6H18V6Z', '#5a6472', { w: 2.8, x: 3, y: 3 });
    }
    winB(-62, -40, 20, 18, 1);
    dAt(l > 4 ? 6 : 52, -68, () => {
      const q = l > 4 ? 17 : 10;
      for (let i = 0; i < 8; i++)
        dAt(0, 0, () => dO(dRR(-q * 0.22, -q * 1.35, q * 0.44, q * 0.6, 1), l > 4 ? GOLD : SHEET, { w: 2.4, flat: 1 }), (i * Math.PI) / 4);
      dO(dE(0, 0, q), l > 4 ? GOLD : SHEET, { w: 2.6, x: 2, y: 2 });
      dO(dE(0, 0, q * 0.4), '#39404b', { w: 2, flat: 1 });
    });
    if (l > 4) dL('M-88 -55H84', 3, GOLD);
    barrelB(-92, 12, 0.55, 1);
    crateB(80, 14, 0.5);
    if (l > 3)
      dAt(-60, 18, () => {
        for (const [x, y] of [
          [0, 0],
          [15, 0],
          [7, -12]
        ]) {
          dO(dE(x, y, 8), '#3b3438', { w: 2.4, x: 2, y: 2 });
          dO(dE(x, y, 3.4), '#8d98a3', { w: 1.6, flat: 1 });
        }
      });
  },
  camp(l) {
    // Kiképzőtábor: sátrak, céltábla, falmászás, laktanya, ring
    dF(dE(4, 4, 118, 34), '#8a6a3c', 0.4);
    dO(dE(0, 2, 110, 30), '#d3ae70', { w: 2.4, x: 0, y: -4, h: 0 });
    dL('M-60 12h24M20 18h30M50 -4h18M-20 20h12', 2.4, '#b08c50');
    if (l < 3) dAt(-58, -4, () => MAP.PROPS.tent(1), 0, l > 1 ? 0.74 : 0.66);
    else {
      const c = l < 5 ? '#8aa040' : '#6f8a30';
      dO('M-114 -2V-42H-6V-2Q-60 6 -114 -2Z', l < 4 ? PLANK : CONC, { x: 9, y: 4, h: 3 });
      if (l < 4) planks(-113, -40, 106, 36, PLANK);
      dO('M-122 -38Q-114 -72 -60 -74Q-6 -72 2 -38Z', c, { x: 8, y: 8, h: 3 });
      for (const x of [-94, -72, -48, -26]) dL(`M${x} -40q${(x + 60) * 0.1} -20 ${(-60 - x) * 0.3} -31`, 1.8, dDk(c, 0.35));
      winB(-104, -30, 16, 16, 1);
      winB(-32, -30, 16, 16, 1);
      doorB(-72, -30, 22, 30, '#5a4630');
      if (l > 4) {
        starB(-60, -56, 12);
        dL('M-120 -40H0', 3, GOLD);
      }
    }
    const targ = (x, y) => {
      dX(`M${x} ${y}V${y - 30}`, 4, dC.wood, 4);
      dO(dE(x, y - 36, 14), '#fff3d8', { w: 2.8, x: 3, y: 3 });
      dF(dE(x, y - 36, 9), '#d23a2a');
      dF(dE(x, y - 36, 4), '#fff3d8');
    };
    targ(98, 0);
    if (l > 1) targ(74, -8);
    if (l > 1) {
      dX('M22 -6V-62M60 -6V-62', 6, dC.wood, 5);
      dO(dRR(20, -64, 42, 56, 2), '#c89448', { w: 3, x: 4, y: 4 });
      for (let i = 0; i < 4; i++) dL(`M22 ${-52 + i * 13}h38`, 2, '#8a5a2c');
      dL('M34 -64v40M48 -64v34', 4.4, OUT2);
      dL('M34 -64v40M48 -64v34', 2.4, '#fff3d8');
    }
    if (l > 2) for (let i = 0; i < 4; i++) dO(dE(-12 + i * 19, 17 + (i % 2) * 7, 11, 6.5), '#3b3438', { w: 2.4, x: 0, y: -2, h: 1 });
    if (l > 2) for (let i = 0; i < 4; i++) dF(dE(-12 + i * 19, 16 + (i % 2) * 7, 5, 2.6), '#8a6a3c');
    if (l > 3) {
      dX('M-96 24V2M-40 24V2M-88 12V-6M-34 12V-6', 4, dC.red, 3.4);
      dL('M-96 6H-40M-96 14H-40M-88 -2H-34M-40 6L-34 -2M-96 6L-88 -2', 4, OUT2);
      dL('M-96 6H-40M-96 14H-40M-88 -2H-34M-40 6L-34 -2M-96 6L-88 -2', 2, '#fff3d8');
    }
    if (l > 4)
      dAt(108, 24, () => {
        dO('M-14 2V-10H14V2Z', CONC, { w: 2.6, x: 3, y: 2 });
        dO('M-8 -10L-4 -18Q-14 -22 -13 -38H13Q14 -22 4 -18L8 -10Z', GOLD, { w: 2.8, x: 4, y: 3 });
        dL('M-13 -34q-9 0 -6 9q3 5 8 4M13 -34q9 0 6 9q-3 5 -8 4', 3, OUT2);
      });
  },
  comms(l) {
    // Rádióállomás
    shadB(70, 18);
    const H = [0, 86, 112, 134, 150, 166][l],
      x0 = 26;
    dX(`M${x0 - 17} 2L${x0 - 3} ${-H}M${x0 + 17} 2L${x0 + 3} ${-H}`, 4.6, l > 3 ? '#c8402c' : dC.std, 4.6);
    for (let i = 0; i < Math.floor(H / 24); i++) {
      const a = 1 - (i * 24) / H,
        b = 1 - ((i + 1) * 24) / H,
        y = -i * 24;
      dL(`M${x0 - 3 - 14 * a} ${y}L${x0 + 3 + 14 * b} ${y - 24}M${x0 + 3 + 14 * a} ${y}L${x0 - 3 - 14 * b} ${y - 24}`, 2.6, OUT2);
      if (l > 3 && i % 2)
        dL(`M${x0 - 3 - 14 * a} ${y}L${x0 - 3 - 14 * b} ${y - 24}M${x0 + 3 + 14 * a} ${y}L${x0 + 3 + 14 * b} ${y - 24}`, 4.6, '#fff3d8');
    }
    dX(`M${x0 - 16} ${-H + 8}H${x0 + 16}M${x0 - 10} ${-H - 3}H${x0 + 10}`, 3, SHEET, 3.4);
    dX(`M${x0} ${-H}V${-H - 14}`, 3, l > 4 ? GOLD : SHEET, 3.4);
    const c = l < 3 ? PLANK : CONC,
      w = l > 3 ? 78 : 60;
    dO(`M${-w} 6V-38H4V6Q${-w / 2} 12 ${-w} 6Z`, c, { x: 9, y: 4, h: 3 });
    if (l < 3) planks(-w + 1, -36, w + 2, 38, c);
    dO(`M${-w - 8} -36L${-w + 2} -52H0L12 -36Z`, l < 3 ? '#6f8a30' : '#4f7f9a', { w: 3, x: 5, y: 5 });
    if (l > 4) dL(`M${-w - 9} -38H13`, 3, GOLD);
    winB(-w + 8, -28, 18, 16, 1);
    doorB(-22, -28, 18, 34, '#4a5a3a');
    if (l > 3) winB(-w + 32, -28, 14, 16, 1);
    crateB(66, 10, 0.42, 1);
    if (l > 1) {
      dO(dRR(48, -26, 26, 28, 3), '#7f9b35', { w: 2.8, x: 4, y: 4 });
      dL('M53 -18h16M53 -12h16', 2, OUT2);
      dF(dE(68, -5, 2.4), '#7be04a');
    }
  },
  tent(l) {
    // Készenléti sátor: egy kis sátorból szintenként nagyobb, díszesebb gyülekezőhely
    shadB(78, 20, 6);
    const c = ['', '#a59a5e', '#8f9a4a', '#7f9b35', '#6f8a30', '#4e6470'][l],
      k = 0.62 + l * 0.055;
    dF(dE(-6, 8, 74, 18), '#b98d4e', 0.55);
    if (l > 2) dAt(48, -10, () => tentB(dLt(c, 0.12), 0), 0, k * 0.62);
    dAt(0, 0, () => tentB(c, l), 0, k);
    // sorakozó: puskaállvány, lóca, tábori lámpa
    if (l > 1) {
      dX('M-70 18V-8M-52 20V-6', 3, dC.wood, 4);
      dL('M-73 -4H-49', 4.4, OUT2);
      dL('M-73 -4H-49', 2.2, '#c08a4a');
      for (const x of [-68, -61, -54]) dX(`M${x} 18L${x + 2} -14`, 2.6, '#4a5166', 3);
    }
    if (l > 3) for (const x of [26, 44]) bagsB(x + 8, 22);
    if (l > 4) starB(12, -58, 11);
  },
  store(l) {
    // Raktár
    shadB(94, 22);
    if (l === 1) {
      dO('M-70 4L-62 -40Q-20 -58 30 -46L52 4Q-10 14 -70 4Z', '#8f9a68', { x: 9, y: 8, h: 3 });
      dL('M-44 2l6 -44M-12 4l2 -50M22 2l-6 -46', 2, '#6a7448');
      crateB(70, 6, 0.72);
      crateB(-84, 14, 0.5, 1);
      return;
    }
    const hang = (x, w, h, c, tr) =>
      dAt(x, 0, () => {
        dO(`M${-w} 4V${-h * 0.45}Q${-w * 0.9} ${-h} 0 ${-h}Q${w * 0.9} ${-h} ${w} ${-h * 0.45}V4Q0 12 ${-w} 4Z`, c, { x: 11, y: 6, h: 3 });
        for (let i = -2; i < 3; i++)
          dL(`M${i * w * 0.34} ${-h * (0.96 - Math.abs(i) * 0.1)}q${i * 3} ${h * 0.1} ${i * 3} ${h * 0.2}`, 2, dDk(c, 0.3));
        dO(
          `M${-w * 0.62} 6V${-h * 0.4}Q${-w * 0.5} ${-h * 0.72} 0 ${-h * 0.72}Q${w * 0.5} ${-h * 0.72} ${w * 0.62} ${-h * 0.4}V6Z`,
          '#2f2620',
          { w: 3, flat: 1 }
        );
        if (tr) dL(`M${-w} ${-h * 0.46}Q${-w * 0.9} ${-h - 1} 0 ${-h - 1}Q${w * 0.9} ${-h - 1} ${w} ${-h * 0.46}`, 3, GOLD);
      });
    if (l === 2) {
      dO('M-66 4V-46H54V4Q-6 12 -66 4Z', PLANK, { x: 10, y: 5, h: 3 });
      planks(-65, -44, 118, 46, PLANK);
      dO('M-78 -42L-60 -70H46L68 -42Z', '#7a6a4a', { x: 7, y: 7, h: 3 });
      dO(dRR(-34, -36, 56, 42, 2), '#2f2620', { w: 3, flat: 1 });
      crateB(-8, 6, 0.6);
      barrelB(78, 8, 0.6);
      crateB(-88, 12, 0.5, 1);
      return;
    }
    if (l > 3) {
      dO('M52 0V-86Q52 -104 76 -104Q100 -104 100 -86V0Q76 9 52 0Z', '#d8d0c0', { x: 12, y: 0, h: 3 });
      dL('M52 -58Q76 -50 100 -58M52 -28Q76 -20 100 -28', 2.4, dDk('#d8d0c0', 0.3));
      dO(dE(76, -88, 9), GOLD, { w: 2.4, x: 2, y: 2 });
    }
    hang(-14, 76, 82, l < 5 ? SHEET : '#7f9b35', l > 4);
    crateB(-32, 8, 0.62);
    crateB(12, 6, 0.52, 1);
    barrelB(-98, 12, 0.6);
    if (l > 4) {
      dAt(74, 16, () => {
        dO(dRR(-20, -22, 40, 24, 3), '#8a5a2c', { w: 3, x: 4, y: 3 });
        dO('M-21 -21Q-20 -36 0 -36Q20 -36 21 -21Z', '#a86f36', { w: 3, x: 4, y: 3 });
        dO('M-15 -22q3 -7 9 -4q6 -6 12 0q6 -3 9 4Z', GOLD, { w: 2.2, x: 2, y: 2 });
        dO(dRR(-4, -20, 8, 9, 1), GOLD, { w: 2, flat: 1 });
      });
      starB(-14, -66, 10);
    } else crateB(78, 14, 0.5, 1);
  }
};
// élő részletek az épületeken
const LIVE = {
  hq(l) {
    const H = [0, 104, 128, 146, 150, 150][l],
      x = l === 1 ? -17 : l < 3 ? 46 : -40,
      y = [0, -88, -92, -112, -116, -116][l];
    dX(`M${x} ${y}V${-H - 26}`, 3, '#d8d0c0', 3.4);
    flagB(x, -H - 24, l > 4 ? 1.25 : 1);
  },
  works(l) {
    if (l > 2) smokeB(-49, -110, 0);
    if (l > 3) smokeB(-21, -124, 2);
    if (Math.sin(time * 1.7) > 0.1)
      for (let i = 0; i < 5; i++) {
        const k = (time * 2.6 + i * 0.21) % 1,
          a = i * 2.3 + Math.floor(time * 2.6 + i * 0.21) * 1.7;
        dF(
          dE(
            (l === 1 ? 34 : 4) + Math.cos(a) * 22 * k,
            (l === 1 ? -26 : -20) - Math.abs(Math.sin(a)) * 20 * k + 26 * k * k,
            2.2 * (1 - k) + 0.4
          ),
          i % 2 ? '#fff3a0' : '#ffb52e'
        );
      }
  },
  camp(l) {
    const x = 108 - (l > 1 ? 34 : 10);
    if (l > 4) {
      const k = 0.5 + 0.5 * Math.sin(time * 3);
      dF(dE(100, -10, 2.4), '#fff', k);
    }
    void x;
  },
  comms(l) {
    const H = [0, 86, 112, 134, 150, 166][l],
      y = -H - 16;
    if (l > 2) dishB(26 - 15, -H * 0.56, 13, Math.sin(time * 0.5));
    if (l > 3) dishB(26 + 15, -H * 0.36, 11, Math.sin(time * 0.4 + 2));
    const b = (time * 1.1) % 1;
    dO(dE(26, y, 4.4), b < 0.5 ? '#ff5a4a' : '#7a2a24', { w: 2.2, flat: 1 });
    if (l > 1)
      for (let i = 0; i < 2; i++) {
        const k = (time * 0.7 + i * 0.5) % 1;
        g.globalAlpha = (1 - k) * 0.85;
        dL(
          `M${26 - 8 - k * 20} ${y - 5 - k * 9}q${-6 - k * 4} ${5 + k * 9} 0 ${10 + k * 18}M${26 + 8 + k * 20} ${y - 5 - k * 9}q${6 + k * 4} ${5 + k * 9} 0 ${10 + k * 18}`,
          3,
          '#fff6d0'
        );
      }
    g.globalAlpha = 1;
  },
  store() {},
  tent(l) {
    flagB(-1 + l * 1.5, -84 - l * 5, 0.8);
  }
};
function flagB(x, y, s) {
  const w = q => Math.sin(time * 4 + q) * 3,
    p = `M${x} ${y}q${10 * s} ${-3 + w(0)} ${20 * s} ${w(1)}t${18 * s} ${w(2)}v${18 * s}q${-9 * s} ${3 - w(1)} ${-18 * s} ${-w(2)}t${-20 * s} ${-w(1)}Z`;
  dO(new Path2D(p), '#7f9b35', { w: 2.6, flat: 1 });
  starB(x + 17 * s, y + 9 * s + w(1), 6 * s);
}
function smokeB(x, y, o) {
  for (let i = 0; i < 5; i++) {
    const k = (time * 0.28 + i / 5 + o * 0.13) % 1;
    g.globalAlpha = Math.sin(k * Math.PI) * 0.7;
    dF(dE(x + Math.sin(k * 5 + o) * 6 + k * 16, y - k * 62, 5 + k * 13), i % 2 ? '#e8e2d6' : '#d0c8ba');
  }
  g.globalAlpha = 1;
}
function dishB(x, y, r, t) {
  dAt(
    x,
    y,
    () => {
      g.scale(0.55 + 0.45 * Math.abs(t), 1);
      dO(dE(0, 0, r), '#e8e2d6', { w: 2.6, x: 4 * Math.sign(t || 1), y: 3 });
      dO(dE(0, 0, r * 0.3), dC.red, { w: 1.8, flat: 1 });
    },
    -0.2
  );
}
// kész épületkép (szintenként egyszer rajzolva)
function bldPic(k, l, q) {
  const id = k + l + '_' + q.toFixed(2);
  let c = bSpr.get(id);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 320 * q;
    c.height = 240 * q;
    const x = c.getContext('2d'),
      old = DR.g;
    DR.use(x);
    x.scale(q, q);
    x.translate(160, 195);
    l ? BLD[k](l) : plot(k);
    DR.use(old);
    if (bSpr.size > 24) bSpr.clear();
    bSpr.set(id, c);
  }
  return c;
}
function basePaint(q) {
  // talaj, kerítés, utak, erdő
  let sd = 11;
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    T = MAP.THEMES.green;
  q.fillStyle = '#7ab11f';
  q.fillRect(0, 0, BW, BH);
  const blob = (x, y, a, b, c, n, j) => {
    q.fillStyle = c;
    q.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * TAU,
        w = 1 + j * Math.sin(t * 3 + n) + j * 0.6 * Math.sin(t * 7 + n * 2);
      q.lineTo(x + Math.cos(t) * a * w, y + Math.sin(t) * b * w);
    }
    q.fill();
  };
  for (let i = 0; i < 26; i++) blob(R() * BW, R() * BH, 50 + R() * 90, 24 + R() * 34, i % 2 ? '#88bd28' : '#70a51a', i, 0.1);
  const hill = (y, a, c, n) => {
    q.beginPath();
    q.moveTo(-10, -10);
    q.lineTo(-10, y);
    for (let i = 0; i <= 26; i++) q.lineTo((i / 26) * (BW + 20) - 10, y + Math.sin(i * 0.9 + n) * a + Math.sin(i * 2.1 + n) * a * 0.4);
    q.lineTo(BW + 10, -10);
    q.fillStyle = OUT2;
    q.lineJoin = 'round';
    q.lineWidth = 8;
    q.strokeStyle = OUT2;
    q.stroke();
    q.fillStyle = c;
    q.fill();
  };
  hill(104, 12, '#5f961a', 1);
  hill(84, 10, '#548a18', 3);
  // tábor udvara
  blob(604, 345, 458, 208, OUT2, 2, 0.03);
  blob(604, 343, 453, 204, '#c79a4e', 2, 0.03);
  blob(604, 339, 444, 196, '#e3bd74', 2, 0.03);
  blob(604, 334, 420, 178, '#edcb88', 2, 0.035);
  const road = d => {
    dL(d, 54, '#d3a65c');
    dL(d, 44, '#f6dca0');
  };
  road('M600 640Q596 520 600 372');
  road('M322 316Q440 330 600 368Q760 340 880 292');
  road('M420 480Q500 440 600 376Q700 440 806 468');
  road('M600 372V286');
  blob(600, 372, 74, 32, '#f6dca0', 1, 0.05);
  for (let i = 0; i < 90; i++) {
    const t = R() * TAU,
      m = Math.sqrt(R()) * 0.94,
      x = 604 + Math.cos(t) * 440 * m,
      y = 338 + Math.sin(t) * 190 * m;
    dL(`M${x.toFixed(1)} ${y.toFixed(1)}h${(5 + R() * 12).toFixed(1)}`, 2.2, i % 3 ? '#cfa35c' : '#fff0c0');
  }
  for (const o of [
    [-10, 0],
    [10, 0]
  ])
    dL(`M${600 + o[0]} 640Q${596 + o[0]} 520 ${600 + o[0]} 400`, 3, '#d8b06a');
  const it = [],
    add = (x, y, f, s, r) => it.push([y, () => dAt(x, y, f, r || 0, s)]);
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * TAU,
      x = 604 + Math.cos(t) * 452 * (1 + 0.03 * Math.sin(t * 3 + 2)),
      y = 343 + Math.sin(t) * 203 * (1 + 0.03 * Math.sin(t * 3 + 2));
    if (y > 470 && Math.abs(x - 600) < 74) continue;
    add(x, y, () => dO('M-5 4V-24l5 -7l5 7V4Z', i % 2 ? '#b98a4e' : '#a8783e', { w: 2.4, x: 3, y: 2, h: 1.2 }), 1.05);
    add(x + 13, y + 2, () => dL('M-16 -12h14', 3, OUT2), 1);
  }
  add(520, 552, () => MAP.PROPS.tower(), 0.8);
  add(684, 552, () => MAP.PROPS.tower(), 0.8);
  add(
    600,
    556,
    () => {
      dX('M-72 0V-54M72 0V-54', 8, dC.wood, 5);
      dO(dRR(-84, -78, 168, 28, 5), '#8a5a2c', { w: 3.4, x: 5, y: 5 });
      g.save();
      const q0 = DR.g;
      q0.font = '400 22px Bangers, sans-serif';
      q0.textAlign = 'center';
      q0.fillStyle = '#ffe08a';
      q0.fillText('FANTOMSZÁZAD', 0, -56);
      g.restore();
    },
    0.98
  );
  add(214, 372, () => MAP.PROPS.truck(), 0.62);
  add(238, 424, () => MAP.PROPS.barrels(1), 0.6);
  add(470, 230, () => MAP.PROPS.lamp(0), 0.55);
  add(738, 230, () => MAP.PROPS.lamp(1), 0.55);
  add(560, 486, () => MAP.PROPS.barr(), 0.5);
  add(648, 486, () => MAP.PROPS.barr(), 0.5);
  add(604, 446, () => MAP.PROPS.fire(), 0.6);
  const tree = (x, y, s) => add(x, y, () => MAP.TREES[(x * 7 + y) % 3 < 1.2 ? 'tree' : 'pine'](Math.floor(x + y) % 3, T), s);
  for (let i = 0; i < 30; i++) tree(i * 54 + R() * 26, 96 + R() * 34, 0.6 + R() * 0.2);
  for (let i = 0; i < 150; i++) {
    const x = R() * BW,
      y = 130 + R() * 480,
      e = Math.hypot((x - 604) / 515, (y - 343) / 262);
    if (e < 1 || (y > 470 && Math.abs(x - 600) < 110)) continue;
    tree(x, y, 0.56 + R() * 0.26);
  }
  for (let i = 0; i < 26; i++) {
    const x = R() * BW,
      y = 150 + R() * 440,
      e = Math.hypot((x - 604) / 490, (y - 343) / 240);
    if (e > 1.02)
      add(
        x,
        y,
        () => {
          dO('M-16 2Q-20 -12 -6 -16Q6 -20 14 -8Q22 2 6 5Q-8 8 -16 2Z', '#a9aba0', { w: 2.8, x: 4, y: 4 });
        },
        0.7 + R() * 0.5
      );
  }
  it.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
  const v = q.createRadialGradient(604, 330, 300, 604, 330, 900);
  v.addColorStop(0, '#2a171200');
  v.addColorStop(1, '#2a171266');
  q.fillStyle = v;
  q.fillRect(0, 0, BW, BH);
}
// kik járkálnak: útvonalak a telken
const PATR = [
  [
    'gi_1',
    [
      [600, 520],
      [600, 392],
      [470, 352],
      [340, 330],
      [470, 352],
      [600, 392]
    ],
    34,
    0
  ],
  [
    'gi4',
    [
      [870, 312],
      [740, 366],
      [612, 390],
      [560, 420],
      [470, 470],
      [560, 420],
      [612, 390],
      [740, 366]
    ],
    30,
    9
  ],
  [
    'gi_2',
    [
      [720, 486],
      [640, 420],
      [600, 312],
      [640, 420]
    ],
    28,
    4
  ]
];
const BTALK = [
  'Itt legalább nem lőnek.',
  'Ki vitte el a lapátomat?',
  'Fél óra, és kész a leves.',
  'Ezt is mi építettük!',
  'A tábornok megint kávét keres.',
  'Szép kis bázis lesz ez.'
];
let bSay = null;
function camB(dt) {
  // a kiválasztott épületre közelít; a jobb oldalt a kártya takarja
  const k0 = Math.max(vw / 1040, vh / 500),
    p = BPOS[bSel],
    k = p ? k0 * 1.32 : k0;
  let x = 600,
    y = 312;
  if (p) {
    x = p[0] + (vw * 0.235) / k;
    y = p[1] - p[3] * 0.42 - 12;
  }
  const hw = vw / 2 / k,
    hh = vh / 2 / k;
  x = Math.max(hw, Math.min(BW - hw, x));
  y = Math.max(hh, Math.min(BH - hh, y));
  const m = bc.on ? 1 - Math.exp(-dt * 7) : 1;
  bc.on = 1;
  bc.x += (x - bc.x) * m;
  bc.y += (y - bc.y) * m;
  bc.k += (k - bc.k) * m;
}
const bX = x => (x - bc.x) * bc.k + vw / 2,
  bY = y => (y - bc.y) * bc.k + vh / 2;
function baseScene() {
  if (time - bLast < sceneGap()) return;
  const dt = Math.min(0.1, time - bLast);
  bLast = time;
  timed(() => baseDraw(dt));
}
function baseDraw(dt) {
  camB(dt);
  const q = Math.min(2.2, Math.max(vw / 1040, vh / 500) * dpr * 1.15);
  if (!baseBg) {
    baseBg = document.createElement('canvas');
    baseBg.width = BW * q;
    baseBg.height = BH * q;
    const c = baseBg.getContext('2d');
    c.scale(q, q);
    DR.use(c);
    basePaint(c);
    DR.use(g);
    bSpr.clear();
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.drawImage(baseBg, bX(0), bY(0), BW * bc.k, BH * bc.k);
  g.save();
  g.translate(vw / 2, vh / 2);
  g.scale(bc.k, bc.k);
  g.translate(-bc.x, -bc.y);
  DR.use(g);
  const it = [];
  for (const k in BPOS) {
    const [x, y] = BPOS[k],
      l = s.base[k],
      a = bPop[k] ? time - bPop[k] : 9,
      sc = a < 0.6 ? 1 + Math.sin(a * 12) * 0.12 * (1 - a / 0.6) : 1;
    const u = s.build && s.build.k === k;
    it.push([
      y,
      () => {
        if (bSel === k) {
          g.save();
          g.globalAlpha = 0.55 + 0.3 * Math.sin(time * 5);
          dL(dE(x, y + 2, BPOS[k][2] * 0.56, BPOS[k][2] * 0.17), 4, '#fff6a0');
          g.restore();
        }
        g.save();
        g.translate(x, y);
        g.scale(sc, 2 - sc);
        g.drawImage(bldPic(k, l, q), -160, -195, 320, 240);
        if (l) LIVE[k](l);
        if (u) scaff(BPOS[k][2] * 0.8, Math.min(110, BPOS[k][3] * 0.72));
        g.restore();
      }
    ]);
  }
  const man = (k, x, y, sc, fl, p) =>
    it.push([
      y,
      () => {
        dF(dE(x, y + 1, 19 * sc, 6 * sc), OUT2, 0.3);
        g.save();
        g.translate(x, y);
        g.scale(fl ? -sc : sc, sc);
        DR.UNIT[k](p);
        g.restore();
      }
    ]);
  for (const [k, w, v, o] of PATR) {
    let L = 0;
    const n = w.length,
      seg = w.map((a, i) => {
        const b = w[(i + 1) % n],
          d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        L += d;
        return d;
      });
    let t = (time * v + o * v) % L,
      i = 0;
    while (t > seg[i]) t -= seg[i++];
    const a = w[i],
      b = w[(i + 1) % n],
      f = t / seg[i],
      x = a[0] + (b[0] - a[0]) * f,
      y = a[1] + (b[1] - a[1]) * f;
    man(k, x, y, 0.5, b[0] < a[0], { t: time + o, w: time * 8 + o });
    if (k === 'gi_1') ((bc.px = x), (bc.py = y));
  }
  man('hero', 548, 432, 0.66, 0, { t: time });
  man('cmdr', 668, 338, 0.62, 1, { t: time + 2 });
  const rest = Object.keys(s.heroes).filter(h => h !== s.hero);
  rest.forEach((h, i) => {
    DR.LOOK['__b' + i] = DR.LOOK['__b' + i] || lookOf(h);
    it.push([
      470 - i * 6,
      () => {
        const x = 662 + i * 46,
          y = 470 - i * 6;
        dF(dE(x, y + 1, 13, 4), OUT2, 0.3);
        g.save();
        g.translate(x, y);
        g.scale(-0.62, 0.62);
        DR.man('__b' + i, { t: time + i });
        g.restore();
      }
    ]);
  });
  if (s.base.camp)
    for (let i = 0; i < Math.min(3, 1 + (s.base.camp >> 1)); i++) {
      const h = Math.abs(Math.sin(time * 5 + i * 0.4)) * 9;
      man(['gi', 'gi_2', 'gi4_1'][i], 842 + i * 26, 474 - i * 3, 0.48, 1, { t: time + i, w: null });
      it[it.length - 1][1] = (f => () => {
        g.save();
        g.translate(0, -h);
        f();
        g.restore();
      })(it[it.length - 1][1]);
    }
  const fl = 1 + Math.sin(time * 11) * 0.1;
  it.push([
    447,
    () =>
      dAt(
        604,
        442,
        () => {
          dF('M-13 0Q-16 -16 -4 -26Q-2 -16 4 -34Q16 -18 13 0Q0 6 -13 0Z', '#f07a1e');
          dF('M-7 0Q-8 -9 0 -18Q9 -8 7 0Q0 3 -7 0Z', '#ffe25a');
        },
        0,
        0.8,
        0.8 * fl
      )
  ]);
  it.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
  bFx = bFx.filter(p => {
    const k = (time - p.t) / p.l;
    if (k >= 1) return false;
    if (k < 0) return true;
    g.globalAlpha = (1 - k) * (p.c ? 1 : 0.85);
    const x = p.x + p.vx * k,
      y = p.y + p.vy * k + (p.c ? 60 * k * k : 0);
    p.c ? starB(x, y, p.r * (1 - k * 0.5), p.c) : dF(dE(x, y, p.r * (0.6 + k * 0.9)), p.s ? '#e8d8b0' : '#d8c08a');
    g.globalAlpha = 1;
    return true;
  });
  g.restore();
  placeBase();
  if (bSay && time > bSay.e) bSay = null;
  const e = $('#bsay');
  if (e) {
    if (!bSay && !bSel && rf(0.004)) bSay = { t: BTALK[Math.floor(Math.random() * BTALK.length)], e: time + 3.2 };
    e.hidden = !bSay || !!bSel;
    if (bSay) {
      if (e.textContent !== bSay.t) e.textContent = bSay.t;
      e.style.transform = `translate(${bX(bc.px)}px,${bY(bc.py - 44)}px) translate(-50%,-100%)`;
    }
  }
}
function placeBase() {
  document.querySelectorAll('#panel .bb').forEach(b => {
    const p = BPOS[b.dataset.b];
    b.style.transform = `translate(${bX(p[0])}px,${bY(p[1])}px)`;
    b.style.width = p[2] * bc.k + 'px';
    b.style.height = p[3] * bc.k + 'px';
    b.style.marginLeft = (-p[2] * bc.k) / 2 + 'px';
    b.style.marginTop = (-p[3] + 14) * bc.k + 'px';
  });
  const e = $('#panel .bub');
  if (e) e.style.transform = `translate(${bX(BPOS.store[0] + 52)}px,${bY(BPOS.store[1] - 74)}px) translate(-50%,-100%)`;
}
// állványzat és munkások építés közben
function scaff(w, h) {
  const n = Math.round(w / 44),
    d = w / n;
  for (let i = 0; i <= n; i++) dX(`M${-w / 2 + i * d} 14V${-h}`, 4, dC.wood, 4);
  for (let r = 1; r <= 2; r++) {
    const y = 14 - ((h + 6) * r) / 2.1;
    dO(dRR(-w / 2 - 8, y, w + 16, 7, 1), '#d8a85c', { w: 2.4, x: 2, y: 2 });
  }
  dL(`M${-w / 2} 10L${-w / 2 + d} ${-h * 0.4}M${w / 2 - d} ${-h * 0.4}L${w / 2} 10`, 3, '#8a5a2c');
  for (const [x, o] of [
    [-w * 0.28, 0],
    [w * 0.24, 1.3]
  ]) {
    g.save();
    g.translate(x, 14 - (h + 6) / 2.1);
    g.scale(o ? -0.42 : 0.42, 0.42);
    DR.UNIT.gi4_1({ t: time * 2 + o });
    g.restore();
    const k = (time * 1.6 + o) % 1;
    if (k < 0.3) dF(dE(x + (o ? -16 : 16), -h * 0.4 - 6 - k * 14, 3 * (1 - k * 3) + 0.5), '#ffe25a');
  }
}
function popBase(k) {
  const [x, y, w, h] = BPOS[k];
  bPop[k] = time;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    bFx.push({
      x: x + Math.cos(a) * w * 0.36,
      y: y + Math.sin(a) * 14 - 4,
      vx: Math.cos(a) * 50,
      vy: -14 - Math.random() * 18,
      r: 9 + Math.random() * 9,
      l: 0.9 + Math.random() * 0.4,
      t: time,
      s: i % 2
    });
  }
  for (let i = 0; i < 14; i++)
    bFx.push({
      x: x + (Math.random() - 0.5) * w * 0.5,
      y: y - h * 0.5,
      vx: (Math.random() - 0.5) * 170,
      vy: -70 - Math.random() * 60,
      r: 5 + Math.random() * 5,
      l: 1.1 + Math.random() * 0.5,
      t: time + 0.1,
      c: i % 3 ? GOLD : '#fff3a0'
    });
}
// ---- A LAP ----
const fmtT = ms => {
    const q = Math.max(0, Math.ceil(ms / 1000)),
      h = Math.floor(q / 3600),
      m = Math.floor((q % 3600) / 60);
    return h ? `${h} ó ${m} p` : `${m}:${String(q % 60).padStart(2, '0')}`;
  },
  minT = m => (m < 60 ? `${m} perc` : `${m / 60} óra`);
const stored = () => {
  const f = bfx(),
    h = Math.min(D.STORE_H, Math.max(0, Date.now() - s.stAt) / 36e5);
  return { money: Math.floor(h * f.money), steel: Math.floor(h * f.steel), full: h >= D.STORE_H };
};
function collect() {
  const q = stored();
  s.money += q.money;
  s.steel += q.steel;
  s.stAt = Date.now();
  return q;
}
const bWhy = k => {
  const l = s.base[k],
    c = D.buildCost(k, l);
  return s.build
    ? 'Már épül valami. Várd meg!'
    : k !== 'hq' && l >= s.base.hq
      ? 'Előbb a Parancsnokságot fejleszd!'
      : s.money < c.money
        ? `Még ${c.money - s.money} zsold kell.`
        : s.steel < c.steel
          ? `Még ${c.steel - s.steel} acél kell.`
          : '';
};
const baseReady = () =>
  !!s.stars[1] && ((s.base.store && stored().money >= bfx().money * 4) || Object.keys(D.BUILD).some(k => s.base[k] < D.BMAX && !bWhy(k)));
function buildTick() {
  // elkészült-e valami?
  const b = s.build;
  if (!b || Date.now() < b.end) return;
  if (b.k === 'store') collect();
  s.base[b.k]++;
  s.build = null;
  D.fixCmds(s);
  save();
  snd('win');
  toast(
    `<b>${D.BUILD[b.k].name}: ${s.base[b.k]}. szint</b>${D.BUILD[b.k].marks[s.base[b.k]] ? 'Megnyílt: ' + D.BUILD[b.k].marks[s.base[b.k]] : 'Elkészült!'}`
  );
  if (scene === 'base') {
    popBase(b.k);
    keep(base);
  }
}
function baseTime() {
  document.querySelectorAll('#panel [data-left]').forEach(e => {
    if (s.build) e.textContent = fmtT(s.build.end - Date.now());
  });
  const i = $('#panel .bcard .bar i');
  if (i && s.build) i.style.width = 100 - Math.min(100, ((s.build.end - Date.now()) / (s.build.m * 6e4)) * 100) + '%';
}
// mit ad az épület l. szinten: [felirat, érték]
const bRows = (k, l) => {
  const f = D.baseFx({ ...s.base, [k]: l }),
    p = v => Math.round(v * 100) + '%';
  return {
    hq: [
      ['Többi épület felső határa', l + '. szint'],
      ['Életed a csatában', 20 + f.lives]
    ],
    works: [
      ['Toronyfejlesztés ára', '−' + p(f.disc)],
      ['Modulok ára', '−' + p(f.mdisc)],
      ['Felszerelés fejlesztése', '−' + p(f.idisc)]
    ],
    camp: [
      ['Pihenő hősök tapasztalata', p(f.rest)],
      ['Harcoló hős tapasztalata', '+' + p(f.xp)]
    ],
    comms: [
      ['Parancsok újratöltése', '−' + p(1 - f.cdf)],
      ['Parancsok a csatában', f.slots]
    ],
    tent: (T => [
      ['Katonák egyszerre', l ? T.n[l] + ' fő' : 'nincs'],
      ['Ennyi időnként jönnek', l ? T.cd[l] + ' mp' : 'nincs'],
      ['Egy katona életereje', l ? T.hp[l] : 0],
      ['Egy katona sebzése', l ? T.dmg[l] : 0]
    ])(D.TROOP),
    store: [
      ['Zsold óránként', f.money],
      ['Acél óránként', f.steel],
      ['Energia felső határa', f.eMax],
      ['Egy energia', (f.eMin + '').replace('.', ',') + ' perc']
    ]
  }[k];
};
function base() {
  const old = scene;
  scene = 'base';
  document.body.className = 'atbase';
  if (old !== 'base') buildTick();
  const k = bSel,
    st = stored();
  let card = '';
  if (k) {
    const X = D.BUILD[k],
      l = s.base[k],
      mx = l >= D.BMAX,
      c = mx ? null : D.buildCost(k, l),
      A = bRows(k, l),
      N = mx ? A : bRows(k, l + 1),
      up = s.build && s.build.k === k,
      why = mx ? '' : bWhy(k),
      arm = armK === 'base-' + k,
      ok = D.cmdsOf(s);
    const extra =
      k === 'comms'
        ? `<b class="sec">Mit viszel a csatába? ${s.cmds.length}/${bfx().slots}</b><div class="cmds">${Object.keys(D.CMDS)
            .map(
              q =>
                `<button data-cm="${q}" class="${s.cmds.includes(q) ? 'on' : ''} ${ok.includes(q) ? '' : 'poor'}">${ic(ok.includes(q) ? q : 'lock', 26)}<span>${D.CMDS[q].name}${ok.includes(q) ? '' : `<br><small>${D.CMD_LVL[q]}. szinttől</small>`}</span></button>`
            )
            .join('')}</div>`
        : k === 'camp' && bfx().respec
          ? `<button data-rs>${D.HEROES[s.hero].short} képességpontjainak újraosztása</button>`
          : k === 'store' && l
            ? `<div class="brow"><span>Most benne van</span><b>${st.money} zsold, ${st.steel} acél</b></div>`
            : '';
    card = `<div class="bcard ${old === 'base' && base.last === k ? 'st' : ''}"><div class="dh"><b>${X.name}</b><i class="lvp" style="font-style:normal">${l ? l + '. szint' : 'Üres telek'}</i></div><div class="bl" data-scroll><small class="hint">${X.d}</small>${k === 'comms' ? extra : ''}${A.map(
      (a, i) => {
        const ch = a[1] !== N[i][1];
        return `<div class="brow"><span>${a[0]}</span><b>${l ? a[1] : ch ? '' : a[1]}</b>${ch ? `<em>→ ${N[i][1]}</em>` : ''}</div>`;
      }
    ).join('')}${k === 'comms' ? '' : extra}<div class="mks">${Object.keys(X.marks)
      .map(q => `<i class="${l >= +q ? 'ok' : arm && +q === l + 1 ? 'ok arm' : ''}">${q}. szint: ${X.marks[q]}</i>`)
      .join('')}</div></div>
      ${up ? `<div class="bar" style="height:34px"><i style="width:${100 - Math.min(100, ((s.build.end - Date.now()) / (s.build.m * 6e4)) * 100)}%"></i><span>${ic('hammer', 20)} Épül: <b data-left>${fmtT(s.build.end - Date.now())}</b></span></div><small class="hint">Egy megnyert csata ${D.BWIN} perccel lerövidíti.</small>` : mx ? '<div class="lk">Ennél nagyobb már nem fér el a telken.</div>' : `<small class="hint">${arm || why ? again(why) + ' ' : ''}Építési idő: ${minT(D.BTIME[l])}</small><div class="row"><button class="big ${why ? 'poor' : ''} ${arm ? 'arm' : ''}" data-bu="${k}">${arm && !why ? ic('ok', 18) + 'Mehet!' : l ? 'Fejleszt' : 'Megépít'} <span class="cost">${ic('money', 18)}${c.money}</span><span class="cost">${ic('steel', 18)}${c.steel}</span></button></div>`}</div>`;
  }
  base.last = k;
  panel(
    'base',
    'Bázis',
    Object.keys(D.BUILD)
      .map(q => {
        const l = s.base[q],
          u = s.build && s.build.k === q;
        return `<button class="bb ${q === k ? 'sel' : ''}" data-b="${q}" aria-label="${D.BUILD[q].name}, ${l}. szint"><span>${D.BUILD[q].name} ${l ? `<b>${l}</b>` : ''}${u ? `${ic('hammer', 16)}<small data-left>${fmtT(s.build.end - Date.now())}</small>` : l < D.BMAX && !bWhy(q) ? ic('up', 16) : ''}</span></button>`;
      })
      .join('') +
      (st.money && !k ? `<button class="bub" data-col>${ic('money', 20)}${st.money}${st.full ? ' tele!' : ''}</button>` : '') +
      '<div id="bsay" hidden></div>' +
      card,
    {
      b: q => {
        bSel = bSel === q ? '' : q;
        snd('ui');
        base();
      },
      back: () => {
        snd('ui');
        if (bSel) {
          bSel = '';
          base();
        } else {
          hidePanel();
          home();
        }
      },
      col: () => {
        const q = collect();
        save();
        snd('combo');
        toast(`<b>Raktár</b>+${q.money} zsold${q.steel ? `, +${q.steel} acél` : ''}`);
        base();
      },
      bu: q =>
        buy2('base-' + q, bWhy(q), base, () => {
          const l = s.base[q],
            c = D.buildCost(q, l);
          s.money -= c.money;
          s.steel -= c.steel;
          s.build = { k: q, m: D.BTIME[l], end: Date.now() + D.BTIME[l] * 6e4 };
          save();
          snd('build');
          keep(base);
        }),
      cm: q => {
        if (!D.cmdsOf(s).includes(q)) {
          snd('no');
          toast(`<b>${D.CMDS[q].name}</b>${D.CMDS[q].d} A Rádióállomás ${D.CMD_LVL[q]}. szintjén nyílik meg.`);
          return;
        }
        const n = bfx().slots;
        if (s.cmds.includes(q)) {
          snd('no');
          toast(`<b>${D.CMDS[q].name}</b>${D.CMDS[q].d}`);
          return;
        }
        if (s.cmds.length >= n) s.cmds.shift();
        s.cmds.push(q);
        save();
        snd('build');
        toast(`<b>${D.CMDS[q].name}</b>${D.CMDS[q].d}`);
        keep(base);
      },
      rs: () => {
        s.heroes[s.hero].sk = {};
        save();
        snd('build');
        toast(`<b>${D.HEROES[s.hero].name}</b>Minden képességpont visszajött. A Hős lapon oszd ki őket újra!`);
      }
    }
  );
  placeBase();
}
