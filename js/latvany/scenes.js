// ===== CÍMKÉPERNYŐ ÉS HADJÁRATTÉRKÉP =====
'use strict';
const { O: dO, F: dF, L: dL, X: dX, E: dE, at: dAt, mix: dMix, dk: dDk, lt: dLt } = DR;
let titleBg = null,
  mapBg = null,
  fxT = 0;
const WM = { w: 1200, h: 560, k: 1, ox: 0, oy: 0 };
function sceneCanvas(f, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * dpr);
  c.height = Math.ceil(h * dpr);
  const q = c.getContext('2d');
  DR.use(q);
  q.scale(dpr, dpr);
  f(q);
  DR.use(g);
  return c;
}
// ---- CÍMKÉPERNYŐ ----
// A rajz mértéke: 390 egység magas, vízszintesen középről számolva; hw: a képernyő fele ezekben az egységekben.
const tU = () => vh / 390,
  tH = () => vw / 2 / tU();
const { patch: cPatch, leafy: cLeafy, sprig: cSprig, clump: cClump, LAND: cLand } = MAP.CEL;
const unitScene = (q, f) => {
  q.save();
  q.translate(vw / 2, 0);
  q.scale(tU(), tU());
  q.lineCap = q.lineJoin = 'round';
  f(tH());
  q.restore();
};
const cloud2 = (x, y, k, a) => {
  const g0 = DR.g;
  g0.save();
  g0.translate(x, y);
  g0.scale(k, k);
  g0.globalAlpha = a || 1;
  dF('M-70 12Q-84 -10 -54 -14Q-50 -40 -20 -32Q2 -58 30 -34Q58 -40 60 -14Q86 -8 70 12Z', '#d3ecf6');
  dF('M-66 4Q-78 -12 -54 -16Q-50 -40 -20 -33Q2 -58 28 -35Q54 -40 56 -17Q70 -14 70 -4Q40 -12 30 0Q8 -14 -8 2Q-34 -10 -66 4Z', '#ffffff');
  g0.restore();
};
// hegy: két oldal, hósapka
const peak = (x, y, w, h, c, snow) => {
  dO(`M${x - w} ${y}L${x - w * 0.42} ${y - h * 0.62}L${x - w * 0.3} ${y - h * 0.56}L${x} ${y - h}L${x + w * 0.34} ${y - h * 0.55}L${x + w * 0.46} ${y - h * 0.6}L${x + w} ${y}Z`, c, { w: 3.4, flat: 1, oc: '#33406e' });
  dF(`M${x} ${y - h}L${x + w * 0.34} ${y - h * 0.55}L${x + w * 0.46} ${y - h * 0.6}L${x + w} ${y}H${x + w * 0.1}L${x + w * 0.2} ${y - h * 0.4}L${x - w * 0.02} ${y - h * 0.55}Z`, dDk(c, 0.24));
  if (!snow) return;
  dF(`M${x} ${y - h + 2}L${x - w * 0.27} ${y - h * 0.6}L${x - w * 0.17} ${y - h * 0.64}L${x - w * 0.1} ${y - h * 0.5}L${x} ${y - h * 0.66}L${x + w * 0.1} ${y - h * 0.54}L${x + w * 0.18} ${y - h * 0.66}L${x + w * 0.3} ${y - h * 0.6}Z`, '#ffffff');
  dF(`M${x} ${y - h + 2}L${x + w * 0.3} ${y - h * 0.6}L${x + w * 0.18} ${y - h * 0.66}L${x + w * 0.1} ${y - h * 0.54}L${x + w * 0.04} ${y - h * 0.62}Z`, '#c3d6f2');
};
// domb recés fűszéllel; f(x): a teteje
const hill = (x0, x1, f, c, edge, ink) => {
  let d = '';
  for (let x = x0, i = 0; x <= x1; x += 7, i++) d += `${i ? 'L' : 'M'}${x} ${(f(x) - (i % 2 ? 4 + 5 * Math.abs(Math.sin(i * 2.3)) : 0)).toFixed(1)}`;
  d += `L${x1} 420H${x0}Z`;
  if (ink) dL(d, 6, ink);
  dF(d, edge);
  let e = '';
  for (let x = x0, i = 0; x <= x1; x += 9, i++) e += `${i ? 'L' : 'M'}${x} ${(f(x) + 9 - (i % 2 ? 7 : 0)).toFixed(1)}`;
  dF(e + `L${x1} 420H${x0}Z`, c);
};
function titlePaint(q) {
  const s0 = q.createLinearGradient(0, 0, 0, vh * 0.7);
  s0.addColorStop(0, '#1f8fd0');
  s0.addColorStop(0.45, '#5cc6ee');
  s0.addColorStop(0.8, '#c9f0f2');
  s0.addColorStop(1, '#fff3c4');
  q.fillStyle = s0;
  q.fillRect(0, 0, vw, vh);
}
const hF = x => 262 + 10 * Math.sin(x * 0.012) + 5 * Math.sin(x * 0.031),
  hN = x => 318 + 7 * Math.sin(x * 0.017 + 1) + 0.00016 * x * x;
function titleFront(q) {
  unitScene(q, H => {
    const G0 = cLand.green.g,
      T = MAP.THEMES.green;
    // hegylánc
    peak(-H * 0.98, 268, 150, 128, '#8ea4d6', 1);
    peak(-H * 0.52, 268, 170, 158, '#7d94cc', 1);
    peak(H * 0.42, 268, 180, 150, '#7d94cc', 1);
    peak(H * 0.95, 268, 170, 176, '#6f80b8', 1);
    peak(-H * 0.12, 270, 130, 92, '#a3b8e2', 1);
    // távoli erdősáv
    hill(-H - 10, H + 10, x => 236 + 8 * Math.sin(x * 0.02 + 2), '#4f9a5a', '#5fae62');
    for (let i = 0; i < 46; i++) {
      const x = -H + (i / 45) * H * 2,
        y = 246 + 7 * Math.sin(x * 0.02 + 2);
      if (Math.abs(x) < 70) continue;
      dF(`M${x} ${y - 24 - (i % 3) * 5}L${x + 9} ${y + 6}H${x - 9}Z`, i % 2 ? '#2f7a4c' : '#3a8a54');
    }
    // középső mező a kanyargó úttal
    hill(-H - 10, H + 10, hF, G0.mid, G0.lit, G0.ink);
    for (let i = 0; i < 26; i++) {
      const x = -H + ((i * 173) % (H * 2)),
        y = 286 + ((i * 37) % 46);
      dF(cPatch(x, y, 40, 9, 'spike', i), i % 3 ? G0.dark : G0.sun);
    }
    const road = 'M-88 400Q-40 352 26 336Q104 318 58 300Q18 288 74 272Q92 268 104 264H124Q110 274 86 284Q66 294 116 306Q168 326 84 350Q66 362 88 400Z';
    dL(road, 9, G0.ink);
    dF(road, '#d9a34c');
    dF('M-52 400Q-10 358 44 344Q122 322 72 300Q46 288 92 272L108 266Q104 274 80 284Q58 294 104 308Q148 326 66 348Q44 362 52 400Z', '#f4d182');
    // ellenséges erőd jobbra, a dombon
    dAt(H * 0.66, 272, () => {
      dF('M-150 12Q-90 -22 0 -26Q100 -22 170 12Z', G0.ink);
      dF('M-146 14Q-90 -17 0 -21Q100 -17 166 14Z', '#8a7a5e');
      const st = '#6b5a78';
      dO('M-104 -8V-58H104V-8Q0 4 -104 -8Z', st, { w: 3.6, flat: 1 });
      dF('M20 -56H102V-10Q60 -4 20 -3Z', dDk(st, 0.26));
      for (let i = 0; i < 9; i++) dO(DR.RR(-106 + i * 25, -70, 15, 15, 1), i > 4 ? dDk(st, 0.2) : dLt(st, 0.1), { w: 3, flat: 1 });
      for (const [x, h, w] of [
        [-96, 92, 21],
        [96, 104, 23],
        [0, 118, 30]
      ]) {
        dO(`M${x - w} -4L${x - w + 4} ${-h}H${x + w - 4}L${x + w} -4Q${x} 5 ${x - w} -4Z`, dLt(st, 0.08), { w: 3.6, flat: 1 });
        dF(`M${x + 4} ${-h + 1}H${x + w - 5}L${x + w - 1} -4Q${x + 10} -1 ${x + 4} 0Z`, dDk(st, 0.24));
        dO(DR.RR(x - w - 3, -h - 9, w * 2 + 6, 12, 2), dLt(st, 0.16), { w: 3, flat: 1 });
        for (let i = 0; i < 3; i++) dO(DR.RR(x - w - 2 + i * (w * 0.8), -h - 21, w * 0.5, 14, 1), dLt(st, 0.12), { w: 3, flat: 1 });
        dF(`M${x - 5} ${-h + 34}V${-h + 20}Q${x} ${-h + 13} ${x + 5} ${-h + 20}V${-h + 34}Z`, '#ffb63f');
      }
      dO('M-19 0V-34Q0 -56 19 -34V0Q0 5 -19 0Z', '#2a1a2c', { w: 3.4, flat: 1 });
      dF('M-15 0V-32Q0 -50 15 -32V-24H-15Z', '#4a3040');
      dL('M-9 -40V2M0 -43V3M9 -40V2M-16 -20H16', 2.6, '#8a7a98');
      dF('M-15 -86L15 -86L11 -64L0 -54L-11 -64Z', '#c8302a');
      dF('M-7 -78Q0 -84 7 -78V-71L4 -68V-64H-4V-68L-7 -71Z', '#fff1d8');
      dF('M-4 -75h3v3h-3ZM1 -75h3v3h-3Z', '#2a1712');
    }, 0, 0.92);
    // két bástya balra: gépágyú és rakétavető
    for (const [k, x, y, z, l] of [
      ['rocket', -H * 0.4, 276, 0.52, 3],
      ['gun', -H * 0.72, 290, 0.74, 4]
    ])
      dAt(x, y, () => {
        DR.TB[k](l, { t: 1 });
        dAt(0, DR.TOP[k](l), () => DR.TT[k](l, -0.1, 0, 0, 0));
      }, 0, z);
    for (const [k, x, y, z, i] of [
      ['pine', -H * 0.93, 284, 0.72, 0],
      ['pine', -H * 0.52, 272, 0.5, 1],
      ['tree', -H * 0.27, 282, 0.46, 1],
      ['bush', -H * 0.18, 300, 0.5, 0],
      ['tree', H * 0.3, 286, 0.44, 0],
      ['pine', H * 0.99, 290, 0.8, 1],
      ['bush', H * 0.36, 304, 0.5, 1]
    ])
      dAt(x, y, () => MAP.TREES[k](i, T), 0, z);
    // előtér
    hill(-H - 10, -96, hN, G0.dark, G0.lit, G0.ink);
    hill(112, H + 10, hN, G0.dark, G0.lit, G0.ink);
    for (let i = 0; i < 40; i++) {
      const x = -H + ((i * 211) % (H * 2)),
        y = 348 + ((i * 29) % 40);
      if (Math.abs(x) < 150) continue;
      dF(cPatch(x, y, 36, 9, 'spike', i + 9), i % 2 ? G0.mid : G0.lit);
      cSprig(x + 20, y + 2, 13, 5, i % 3 ? G0.sun : G0.deep);
    }
  });
}
// sötét levelek a képernyő alsó sarkaiban, a figurák előtt
function titleLeaf(q) {
  unitScene(q, H => {
    const g0 = cLand.green.g;
    for (const s of [-1, 1])
      for (const [x, y, r, c, m] of [
        [0, 398, 46, '#234a1c', '#2f6424'],
        [48, 404, 34, '#2c5a20', '#3f7a2a'],
        [-14, 366, 30, '#234a1c', '#2f6424'],
        [86, 410, 26, '#2c5a20', '#4a8a30']
      ]) {
        const X = s * (H - x);
        dL(cLeafy(X, y, r, r * 0.7, 9, r * 0.5, x + 3), 7, g0.ink);
        dF(cLeafy(X, y, r, r * 0.7, 9, r * 0.5, x + 3), c);
        dF(cLeafy(X - 5, y - 7, r * 0.62, r * 0.4, 7, r * 0.34, x), m);
      }
  });
}
// A felirat a HTML-ben álló címből készül, így elég ott átírni. Fantom rohamsisakban könyököl rajta.
function titleLogo() {
  const T = ($('#title h1').textContent || '').toUpperCase(),
    P = $('#title p').textContent || '';
  return sceneCanvas(q => {
    q.scale(tU(), tU());
    q.translate(330, 0);
    q.lineJoin = q.lineCap = 'round';
    q.textBaseline = 'alphabetic';
    const fam = 'Bangers, "Arial Black", sans-serif',
      n = T.length,
      W = [];
    let w = 0;
    // a szélső betűk nagyobbak
    for (let i = 0; i < n; i++) {
      const e = Math.abs((i / (n - 1)) * 2 - 1),
        z = 88 + 24 * e * e;
      q.font = `${z}px ${fam}`;
      const m = q.measureText(T[i]).width + 3.5;
      W.push([w + m / 2, z]);
      w += m;
    }
    const k = Math.min(1, 610 / w);
    q.save();
    q.translate(0, 151);
    q.scale(k, k);
    const each = f =>
      W.forEach(([x, z], i) => {
        const u = (x - w / 2) / (w / 2);
        q.save();
        q.translate(x - w / 2, u * u * 16);
        q.rotate(u * 0.05);
        q.font = `${z}px ${fam}`;
        f(T[i], z);
        q.restore();
      });
    q.textAlign = 'center';
    const st = (c, l, dy) => {
      q.strokeStyle = c;
      q.lineWidth = l;
      each(t => q.strokeText(t, 0, dy));
    };
    // fantom a felirat mögött
    dAt(0, -94, () => {
      dL('M-40 42Q-46 -30 0 -34Q46 -30 40 42Z', 9, OUT2);
      dF('M-40 42Q-46 -30 0 -34Q46 -30 40 42Z', '#ffffff');
      dF('M12 -32Q46 -28 40 42H22Q30 0 12 -32Z', '#bfe0f2');
      dF(dE(-13, 2, 6.5, 9.5), OUT2);
      dF(dE(13, 2, 6.5, 9.5), OUT2);
      dF(dE(-15, -2, 2.4, 3), '#fff');
      dF(dE(11, -2, 2.4, 3), '#fff');
      dF('M-9 17Q0 26 9 17Q0 20 -9 17Z', OUT2);
      dO('M-47 -10Q-50 -62 0 -64Q50 -62 47 -10Q0 -24 -47 -10Z', '#7fa03a', { w: 4.6, x: 13, y: 6, h: 3 });
      dO('M-53 -8Q0 -28 53 -8L51 2Q0 -16 -51 2Z', '#5f7f2a', { w: 4, x: 6, y: 3, h: 1 });
      let d = '';
      for (let i = 0; i < 10; i++) {
        const a = -1.5708 + i * 0.6283,
          r = i % 2 ? 6.4 : 14;
        d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(-41 + Math.sin(a) * r).toFixed(1)}`;
      }
      dO(d + 'Z', '#ffd23e', { w: 3.2, x: 3, y: 2, h: 1 });
    }, 0, 0.84);
    st('#1d0f10', 30, 9);
    st('#1d0f10', 26, 0);
    st('#a8401a', 11, 7);
    st('#a8401a', 11, 3);
    each((t, z) => {
      const l = q.createLinearGradient(0, -z * 0.74, 0, 4);
      l.addColorStop(0, '#fff7b8');
      l.addColorStop(0.46, '#ffd62e');
      l.addColorStop(0.52, '#ffb31a');
      l.addColorStop(1, '#f07a16');
      q.fillStyle = l;
      q.fillText(t, 0, 0);
      // fényes él a betűk felső részén
      q.save();
      q.beginPath();
      q.rect(-z, -z, z * 2, z * 0.56);
      q.clip();
      q.strokeStyle = '#fffbe0';
      q.lineWidth = 1.6;
      q.strokeText(t, 0, 0.6);
      q.restore();
    });
    // két fehér kéz a betűk tetején
    for (const s of [-1, 1])
      dAt(s * 47, -70, () => {
        dO('M-13 7Q-15 -9 0 -10Q15 -9 13 7Q10 13 6 7Q3 14 0 8Q-4 14 -6 7Q-10 13 -13 7Z', '#ffffff', { w: 4, x: 4, y: 3, h: 0 });
      }, 0, 0.9);
    q.restore();
    // szalag az alcímmel
    if (P) {
      q.font = `27px ${fam}`;
      const h = q.measureText(P.toUpperCase()).width / 2 + 24;
      q.save();
      q.textAlign = 'center';
      q.translate(0, 190);
      for (const s of [-1, 1]) {
        q.save();
        q.scale(s, 1);
        dO(`M${h - 16} -8L${h + 34} -4L${h + 20} 11L${h + 34} 28L${h - 16} 22Z`, '#9a2222', { w: 4, flat: 1 });
        q.restore();
      }
      dO(`M${-h} -18Q0 -11 ${h} -18V16Q0 23 ${-h} 16Z`, '#d63a2c', { w: 4, flat: 1 });
      dF(`M${-h + 2} 8Q0 15 ${h - 2} 8V14.500Q0 21 ${-h + 2} 14.500Z`, '#a82a24');
      dF(`M${-h + 2} -16Q0 -9 ${h - 2} -16V-12Q0 -5 ${-h + 2} -12Z`, '#f2735a');
      q.lineWidth = 6;
      q.strokeStyle = '#4a1014';
      q.strokeText(P.toUpperCase(), 0, 12);
      q.fillStyle = '#fff6dc';
      q.fillText(P.toUpperCase(), 0, 12);
      q.restore();
    }
  }, 660 * tU(), 240 * tU());
}
let tFront = null,
  tLeaf = null,
  tLogo = null,
  tCloud = null,
  t0At = -1,
  tLast = 0;
document.fonts && document.fonts.ready && document.fonts.load('40px Bangers').then(() => (tLogo = null), () => {});
function titleScene() {
  if (time - tLast < sceneGap()) return;
  tLast = time;
  timed(titleDraw);
}
function titleDraw() {
  const u = tU(),
    H = tH(),
    t = time;
  if (!titleBg) {
    titleBg = sceneCanvas(titlePaint, vw, vh);
    tFront = sceneCanvas(titleFront, vw, vh);
    tLeaf = sceneCanvas(titleLeaf, vw, vh);
    tCloud = sceneCanvas(
      q => {
        q.scale(u, u);
        cloud2(90, 66, 1);
      },
      180 * u,
      86 * u
    );
    tLogo = null;
  }
  if (!tLogo) tLogo = titleLogo();
  if (t0At < 0) t0At = t;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.drawImage(titleBg, 0, 0, vw, vh);
  // napsugarak a felirat mögül
  g.save();
  g.translate(vw / 2, 236 * u);
  g.rotate(t * 0.04);
  g.fillStyle = 'rgba(255,248,205,.2)';
  g.beginPath();
  for (let i = 0; i < 14; i++) {
    g.moveTo(0, 0);
    g.arc(0, 0, vw, (i / 14) * TAU, (i / 14) * TAU + 0.21);
  }
  g.fill();
  g.restore();
  for (let i = 0; i < 6; i++) {
    const z = [1, 0.66, 0.84, 0.56, 1.1, 0.72][i],
      span = vw + 260 * u,
      x = ((i * 0.183 * span + t * (5 + z * 6)) % span) - 200 * u;
    g.drawImage(tCloud, x, (18 + ((i * 53) % 130)) * u, 180 * z * u, 86 * z * u);
  }
  // gépek az égen
  for (let i = 0; i < 3; i++) {
    const x = ((t * 46 + i * 62) % (vw + 900)) - 200,
      y = (92 + i * 21 + Math.sin(t + i) * 3) * u;
    if (x > vw + 200) continue;
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath();
    g.moveTo(x - 26 * u, y - 2);
    g.lineTo(x - 170 * u, y);
    g.lineTo(x - 26 * u, y + 2);
    g.fill();
    live2(x, y, 0.32 * u, () => DR.MISC.jet());
  }
  g.drawImage(tFront, 0, 0, vw, vh);
  const X = x => vw / 2 + x * u,
    P0 = (k, x, y, sc, fl, p) => {
      g.fillStyle = 'rgba(31,26,48,.36)';
      g.beginPath();
      g.ellipse(X(x), (y + 2) * u, 34 * sc * u, 9 * sc * u, 0, 0, TAU);
      g.fill();
      live2(X(x), y * u, sc * u, () => {
        if (fl) g.scale(-1, 1);
        DR.UNIT[k](p);
      });
    };
  // füst és zászló az erődön
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.16 + i / 5) % 1;
    g.globalAlpha = (1 - k) * 0.55;
    g.fillStyle = i % 2 ? '#4a4058' : '#5d5270';
    g.beginPath();
    g.arc(X(H * 0.66 + 92 + k * 46 + Math.sin(i * 3 + t) * 4), (160 - k * 74) * u, (6 + k * 20) * u, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  live2(X(H * 0.66), 144 * u, u, () => {
    const w = Math.sin(t * 5) * 3;
    dX('M0 20V-20', 3, '#8a7a98', 4);
    dO(`M2 -20Q14 ${-26 + w} 36 ${-18 + w}L28 ${-10 + w}L36 ${-2 + w}Q14 ${-8 - w} 2 -4Z`, '#c8302a', { w: 3, x: 0, y: 4, h: 0 });
  });
  // a gépágyú időnként sorozatot lő az erőd felé
  {
    const c = t % 5;
    if (c > 3 && c < 4.1) {
      const f = Math.floor(t * 18),
        a = X(-H * 0.72 + 62),
        b = 238 * u;
      if (f % 2) {
        g.fillStyle = '#ffe25a';
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = (i % 2 ? 5 : 15) * u,
            z = i * 0.628 + f;
          g.lineTo(a + Math.cos(z) * r, b + Math.sin(z) * r);
        }
        g.fill();
        g.strokeStyle = '#fff6b0';
        g.lineWidth = 2.4 * u;
        g.beginPath();
        const k0 = (f * 0.37) % 0.6;
        g.moveTo(a + (X(H * 0.5) - a) * k0, b - 14 * u * k0);
        g.lineTo(a + (X(H * 0.5) - a) * (k0 + 0.12), b - 14 * u * (k0 + 0.12));
        g.stroke();
      }
    }
  }
  P0('boss', H * 0.76, 336, 0.62, 1, { w: 0, t });
  P0('gi_1', -H + 42, 352, 0.98, 0, { t: t + 0.5 });
  P0('gi4', -H + 236, 344, 0.98, 0, { t: t + 1 });
  P0('merc_1', H - 232, 346, 0.98, 1, { t: t + 0.3 });
  P0('shield', H - 44, 352, 0.98, 1, { t: t + 1.4 });
  P0('hero', -H + 134, 377, 1.42, 0, { t });
  P0('viper', H - 138, 380, G2.on ? 1.42 : 1.6, 1, { t: t + 0.8 });
  g.drawImage(tLeaf, 0, 0, vw, vh);
  // lebegő pihék
  g.fillStyle = '#fffbe0';
  for (let i = 0; i < 14; i++) {
    const k = (t * 0.06 + i * 0.37) % 1;
    g.globalAlpha = Math.sin(k * 3.14) * 0.8;
    g.beginPath();
    g.arc((i * 97 + t * 14) % vw, vh * (1 - k * 0.7) + Math.sin(t + i) * 8, (1.4 + (i % 3) * 0.6) * u, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  // felirat: beesik, rugózik, aztán lélegzik
  const a = Math.min(1, (t - t0At) / 0.7),
    drop = a < 1 ? 1 - Math.pow(2, -9 * a) * Math.cos(a * 9) : 1,
    z = 1 + Math.sin(t * 1.6) * 0.008;
  g.save();
  g.translate(vw / 2, (-2 - (1 - drop) * 210) * u);
  g.scale(z, z);
  // zömökebb képernyőn (iPad) kisebb felirat, hogy ne érjen a széléig
  const lk = Math.min(1, vw / (706 * u));
  g.drawImage(tLogo, -330 * u * lk, (1 - lk) * 70 * u, 660 * u * lk, 240 * u * lk);
  g.restore();
}
const live2 = (x, y, k, f) => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  DR.use(g);
  f();
  g.restore();
};
// ---- HADJÁRATTÉRKÉP ----
const ISLE =
  'M58 352Q34 300 74 262Q96 214 160 206Q200 172 262 172Q296 116 372 120Q430 86 508 108Q560 112 602 142Q640 108 716 108Q770 74 850 90Q930 78 990 118Q1070 120 1108 180Q1160 214 1152 286Q1186 350 1136 410Q1104 470 1016 466Q960 504 872 484Q800 516 716 490Q640 526 552 488Q470 508 380 486Q300 516 214 484Q120 482 88 430Q50 400 58 352Z';
const LANDS = [
  ['green', 196, 350, 176, 158],
  ['sand', 440, 236, 196, 142],
  ['ruin', 640, 400, 176, 128],
  ['air', 850, 214, 196, 132],
  ['snow', 1056, 346, 156, 176]
];
function mapPaint(q) {
  q.lineCap = q.lineJoin = 'round';
  const s0 = q.createRadialGradient(600, 300, 120, 600, 300, 760);
  s0.addColorStop(0, '#4cc3e0');
  s0.addColorStop(0.7, '#2f9fcb');
  s0.addColorStop(1, '#1f78ad');
  q.fillStyle = s0;
  q.fillRect(0, 0, WM.w, WM.h);
  for (let i = 0; i < 80; i++) {
    const x = (i * 197.3) % WM.w,
      y = (i * 91.7) % WM.h;
    dL(`M${x} ${y}q9 -7 18 0q9 7 18 0`, 2.6, i % 2 ? '#7fdcee' : '#2589b8');
  }
  // sekély víz, hab, sziklafal, homokpart
  dL(ISLE, 78, '#56cfe4');
  dL(ISLE, 52, '#86e4ee');
  dL(ISLE, 30, '#e6fbff');
  dAt(0, 17, () => {
    dL(ISLE, 11, OUT2);
    dF(ISLE, '#8a5a38');
  });
  q.save();
  q.translate(0, 17);
  q.clip(new Path2D(ISLE));
  for (let i = 0; i < 90; i++) dL(`M${40 + i * 13} 380v160`, 2.6, i % 3 ? '#6b4228' : '#a87048');
  q.restore();
  dO(ISLE, '#f3d587', { w: 5, flat: 1 });
  q.save();
  q.clip(new Path2D(ISLE));
  // vidékek: mindegyik a saját pályája színeivel
  LANDS.forEach(([k, x, y, a, b], n) => {
    const { g: G0, kind } = cLand[k];
    dL(cPatch(x, y, a, b, kind, n + 2), 7, G0.ink);
    dF(cPatch(x, y, a, b, kind, n + 2), G0.dark);
    dF(cPatch(x, y - 5, a * 0.94, b * 0.92, kind, n + 2), G0.mid);
    for (let i = 0; i < 15; i++) {
      const t = i * 2.4,
        r = 0.2 + 0.58 * ((i * 0.618) % 1);
      dF(cPatch(x + Math.cos(t) * a * r, y + Math.sin(t) * b * r, 34, 13, kind, i), [G0.lit, G0.dark, G0.sun][i % 3]);
    }
  });
  q.restore();
  const G0 = MAP.THEMES.green,
    items = [],
    add = (x, y, f, z) => items.push([y, () => dAt(x, y, f, 0, z)]),
    tree = (k, z, l) => l.forEach(([x, y], i) => add(x, y, () => MAP.TREES[k](i, G0), z));
  // folyó a völgyben
  const riv = 'M268 176Q236 236 254 292Q264 352 240 402Q230 446 242 494';
  dL(riv, 22, cLand.green.g.ink);
  dL(riv, 17, '#d9a34c');
  dL(riv, 12, '#3fa9d8');
  dL('M262 200Q240 246 252 290M256 330Q256 366 244 396', 3, '#b8ecf8');
  // 1. zöld völgy
  tree('tree', 0.42, [[96, 330], [122, 446], [300, 440], [334, 398], [178, 462], [290, 268]]);
  tree('pine', 0.42, [[118, 288], [146, 262], [84, 392], [176, 246], [206, 236]]);
  tree('bush', 0.4, [[150, 420], [286, 402], [206, 476], [320, 330]]);
  add(290, 352, () => (MAP.PROPS.mill(), dAt(0, -116, () => MAP.PROPS.blades(), 0.4)), 0.38);
  add(136, 368, () => MAP.PROPS.house(), 0.4);
  add(196, 300, () => MAP.PROPS.tent(0), 0.36);
  // 2. olajmező
  const dune = () => {
      dO('M-62 0Q-26 -38 12 -32Q44 -24 66 0Q0 12 -62 0Z', '#f7d68a', { w: 3, flat: 1, oc: '#5a3218' });
      dF('M12 -31Q43 -24 64 0Q40 6 18 5Q34 -14 12 -31Z', '#dca552');
    },
    pump = () => {
      dX('M-16 0L-2 -36L14 0', 6, '#5a6472', 5);
      dX('M-38 -30L34 -44', 9, '#d8402c', 5);
      dO('M30 -54q17 0 15 24l-11 3Z', '#d8402c', { w: 3, x: 3, y: 2, h: 0 });
      dX('M38 -28V0', 2.6, '#39404b', 4);
      dO(DR.RR(-50, -36, 18, 20, 4), '#ffc928', { w: 3, x: 4, y: 3, h: 0 });
    },
    cact = () => {
      for (const [w, c] of [
        [6, 0],
        [0, '#5f9a3a']
      ]) {
        dL('M0 0V-42', 12 + w, c || '#1f3a18');
        dL('M0 -16H-16V-30M0 -23H16V-37', 8 + w, c || '#1f3a18');
      }
      dL('M-3 -4V-40', 3, '#93cc58');
    },
    tankO = () => {
      for (const x of [-26, 20]) {
        dO(`M${x - 20} 0V-36H${x + 20}V0Q${x} 9 ${x - 20} 0Z`, '#f1ead8', { x: 13, y: 0, w: 3.4, h: 0 });
        dF(`M${x - 18} -22H${x + 18}v8H${x - 18}Z`, '#d8402c');
        dO(dE(x, -36, 20, 8), '#ffffff', { w: 3, flat: 1 });
      }
    };
  for (const [x, y, z] of [[340, 214, 0.9], [548, 190, 0.8], [396, 156, 0.7], [520, 316, 0.8]]) add(x, y, dune, z);
  for (const [x, y] of [[378, 280], [510, 176], [556, 262]]) add(x, y, pump, 0.86);
  for (const [x, y] of [[334, 262], [462, 148], [590, 214], [434, 330], [330, 180]]) add(x, y, cact, 0.72);
  add(480, 298, tankO, 0.8);
  // 3. romváros
  for (const [x, y, i] of [[556, 398, 0], [612, 462, 2], [712, 392, 1], [744, 466, 0], [676, 330, 2], [586, 340, 1]])
    add(x, y, () => (G2.on ? MAP.CEL.house(MAP.CEL.HS[i]) : MAP.PROPS.house()), 0.5);
  add(684, 472, () => MAP.PROPS.wreck(), 0.42);
  // 4. reptér
  dAt(856, 268, () => {
    dO('M-136 -12L122 -46L134 -14L-124 22Z', '#8d8f9c', { w: 4, flat: 1 });
    dF('M-128 -8L120 -41L124 -30L-128 4Z', '#a6a8b2');
    q.setLineDash([16, 12]);
    dL('M-110 4L112 -28', 4, '#fff6d0');
    q.setLineDash([]);
  });
  for (const [x, y, z] of [[806, 266, 0.42], [898, 250, 0.42]]) items.push([y + 40, () => dAt(x, y, () => DR.MISC.jet(), -0.14, z)]);
  const hangar = () => {
    dO('M-46 0V-22Q-42 -54 0 -56Q42 -54 46 -22V0Z', '#9fb0c2', { w: 3.6, flat: 1 });
    dF('M14 -54Q42 -50 44 -22V-1H30V-20Q28 -44 14 -54Z', '#71839a');
    dO('M-30 0V-18Q-26 -36 0 -37Q26 -36 30 -18V0Z', '#33384c', { w: 3, flat: 1 });
    dF('M-28 -14H28V-9H-28Z', '#ffc928');
  };
  add(762, 184, hangar, 0.9);
  add(948, 178, hangar, 0.9);
  add(
    974,
    262,
    () => {
      dO('M-9 0L-6 -56H6L9 0Z', '#efe6d2', { w: 3, x: 6, y: 0, h: 0 });
      dF('M-8 -20H8V-10H-8Z', '#d8402c');
      dO('M-20 -56H20L15 -78H-15Z', '#7fe0f0', { w: 3.2, x: 9, y: 2, h: 0 });
      dO('M-23 -78H23L13 -88H-13Z', '#d8402c', { w: 3.2, x: 6, y: 2, h: 0 });
    },
    0.9
  );
  tree('pine', 0.34, [[716, 232], [742, 256], [704, 176], [1000, 214]]);
  tree('bush', 0.4, [[800, 150], [900, 146], [770, 292]]);
  // 5. erőd a hófödte hegyek között
  for (const [x, y, w, h] of [[968, 306, 44, 74], [1096, 262, 62, 116], [1046, 246, 50, 92], [1130, 398, 42, 84], [966, 426, 44, 74], [1098, 452, 40, 60]])
    items.push([y, () => peak(x, y, w, h, '#8396cc', 1)]);
  tree('spine', 0.36, [[1000, 452], [1140, 330], [940, 372]]);
  add(
    1040,
    430,
    () => {
      const st = '#6b5a78';
      dO('M-62 0V-46H62V0Q0 9 -62 0Z', st, { w: 4, x: 22, y: 0, h: 0 });
      for (const [x, h] of [[-52, 70], [52, 78], [0, 96]]) {
        dO(`M${x - 15} 2V${-h}H${x + 15}V2Q${x} 7 ${x - 15} 2Z`, dLt(st, 0.12), { w: 4, x: 10, y: 0, h: 0 });
        for (const e of [-1, 0, 1]) dO(DR.RR(x - 4 + e * 12, -h - 10, 8, 12, 1), dLt(st, 0.2), { w: 3, flat: 1 });
        dF(`M${x - 4} ${-h + 28}V${-h + 16}h8v12Z`, '#ffb63f');
      }
      dO('M-15 4V-24Q0 -42 15 -24V4Q0 7 -15 4Z', '#2a1a2c', { w: 3.4, flat: 1 });
      dX('M0 -106V-140', 3, '#8a7a98', 4);
      dO('M2 -140L34 -131L2 -121Z', '#d8302a', { w: 3.4, x: 3, y: 3, h: 0 });
    },
    1
  );
  // út a helyszínek között
  const W = D.WORLD;
  let p = `M${W[0][1]} ${W[0][2]}`;
  for (let i = 1; i < W.length; i++) {
    const a = W[i - 1],
      b = W[i];
    p += `Q${(a[1] + b[1]) / 2 + (i % 2 ? -46 : 34)} ${(a[2] + b[2]) / 2 + (i % 2 ? 18 : 34)} ${b[1]} ${b[2]}`;
  }
  dL(p, 20, OUT2);
  dL(p, 14, '#c98a45');
  dL(p, 9, '#ffe0a0');
  q.setLineDash([3, 17]);
  dL(p, 6, '#d8402c');
  q.setLineDash([]);
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  // szélrózsa
  dAt(66, 160, () => {
    dF(dE(3, 5, 40), '#0f4a70', 0.4);
    dO(dE(0, 0, 38), '#c98a45', { w: 4, flat: 1 });
    dF(dE(0, 0, 31), '#fff3d8');
    dF('M0 -36L9 0H-9ZM0 36L9 0H-9ZM-36 0L0 -9V9ZM36 0L0 -9V9Z', OUT2);
    dF('M0 -32L6 0H-6Z', '#e0402c');
    dF('M0 32L6 0H-6ZM-32 0L0 -6V6ZM32 0L0 -6V6Z', '#5a7fa8');
    dF(dE(0, 0, 5), '#ffc928');
  });
}
const OUT2 = '#2a1712';
function mapLayout() {
  WM.k = Math.max(vw / WM.w, Math.min(vh / WM.h, (vw / WM.w) * 1.08));
  WM.ox = (vw - WM.w * WM.k) / 2;
  WM.oy = (vh - WM.h * WM.k) / 2;
}
function mapScene() {
  if (!mapBg) {
    mapLayout();
    mapBg = document.createElement('canvas');
    const r = Math.min(2.2, WM.k * baseDpr());
    mapBg.width = WM.w * r;
    mapBg.height = WM.h * r;
    const q = mapBg.getContext('2d');
    q.scale(r, r);
    DR.use(q);
    mapPaint(q);
    DR.use(g);
    placeNodes();
  }
  if (time - tLast < sceneGap()) return;
  tLast = time;
  timed(mapDraw);
}
function mapDraw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#1f78ad';
  g.fillRect(0, 0, vw, vh);
  g.drawImage(mapBg, WM.ox, WM.oy, WM.w * WM.k, WM.h * WM.k);
  g.save();
  g.translate(WM.ox, WM.oy);
  g.scale(WM.k, WM.k);
  DR.use(g);
  const n = Math.min(D.LEVELS.length, Object.keys(s.stars).length + 1) - 1,
    W = D.WORLD[n];
  for (let i = 0; i < 9; i++) {
    const x = ((i * 171 + time * 9) % 1300) - 50,
      y = i % 2 ? 26 + i * 6 : 535 - i * 3;
    dL(`M${x} ${y}q9 -7 18 0q9 7 18 0`, 3, '#bff0f8');
  }
  dAt(
    20 + ((time * 7) % 1240),
    530,
    () => {
      dO('M-24 -4H26L18 9H-18Z', '#a86f36', { w: 3, x: 3, y: 3 });
      dX('M0 -4V-34', 3, '#7a4b22', 4);
      dO('M3 -34Q24 -22 3 -9Z', '#fff3d8', { w: 3, x: 3, y: 2 });
    },
    Math.sin(time * 2) * 0.05
  );
  // a hős a jelző mellett, a felirat fölött áll (képpontban mérve, mert a felirat mérete nem nő a térképpel)
  dAt(
    W[1] - 52 / WM.k,
    W[2] - 1 / WM.k,
    () => {
      dF(dE(0, 2, 24, 7), OUT2, 0.3);
      DR.UNIT.hero({ t: time });
    },
    0,
    0.62
  );
  for (let k = D.LEVELS.length; k < 5; k++) {
    const c = D.WORLD[k];
    for (let i = 0; i < 5; i++) {
      const x = c[1] + Math.sin(time * 0.22 + i * 2 + k) * 26 + (i - 2) * 58,
        y = c[2] - 18 + Math.cos(time * 0.19 + i + k) * 12 + (i % 2 ? 46 : -26);
      g.globalAlpha = 0.82;
      dO(
        `M${x - 46} ${y}Q${x - 58} ${y - 20} ${x - 32} ${y - 24}Q${x - 24} ${y - 46} ${x} ${y - 38}Q${x + 22} ${y - 50} ${x + 32} ${y - 25}Q${x + 58} ${y - 22} ${x + 46} ${y}Q${x} ${y + 9} ${x - 46} ${y}Z`,
        '#fffaf0',
        { w: 0, x: 8, y: 9, s: 0.16 }
      );
      g.globalAlpha = 1;
    }
  }
  g.restore();
}
const mapXY = (x, y) => [WM.ox + x * WM.k, WM.oy + y * WM.k];
