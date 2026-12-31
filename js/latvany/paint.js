// ===== FESTÉS: a kész rajzokra fény, árnyék, peremfény és ecsetnyom kerül =====
// Minden figura, torony és díszlet a MAP.sprite-on megy át, ezért elég itt egyszer megcsinálni.
'use strict';
const G2 = { on: 1, light: 0.35, rim: 0.4, tex: 0 }; // rajzfilmes stílus: csak halvány utólagos fény, ecsetnyom nélkül
const PAINT = (() => {
  const mk = (w, h, r) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    return [c, c.getContext('2d', r ? { willReadFrequently: true } : undefined)];
  };
  const box = (a, w, h, r) => {
    // elmosás két menetben (vízszintes, függőleges)
    let s = a,
      d = new Float32Array(w * h);
    const n = 1 / (2 * r + 1);
    for (let p = 0; p < 2; p++) {
      d = new Float32Array(w * h);
      for (let y = 0; y < h; y++) {
        let v = 0;
        const o = y * w;
        for (let x = -r; x <= r; x++) v += x >= 0 && x < w ? s[o + x] : 0;
        for (let x = 0; x < w; x++) {
          d[o + x] = v * n;
          const q = x + r + 1,
            z = x - r;
          v += (q < w ? s[o + q] : 0) - (z >= 0 ? s[o + z] : 0);
        }
      }
      s = d;
      d = new Float32Array(w * h);
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let y = -r; y <= r; y++) v += y >= 0 && y < h ? s[y * w + x] : 0;
        for (let y = 0; y < h; y++) {
          d[y * w + x] = v * n;
          const q = y + r + 1,
            z = y - r;
          v += (q < h ? s[q * w + x] : 0) - (z >= 0 ? s[z * w + x] : 0);
        }
      }
      s = d;
    }
    return s;
  };
  let T1, T2, TX, PTN; // munkavásznak, ecsetminta (mind processzoros, lásd a MAP.sprite-ot)
  const tmp = (k, w, h) => {
    let t = k ? T1 : T2;
    if (!t) {
      t = mk(w, h, 1);
      k ? (T1 = t) : (T2 = t);
    }
    const [c, q] = t;
    if (c.width < w || c.height < h) {
      c.width = Math.max(c.width, w);
      c.height = Math.max(c.height, h);
    }
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'source-over';
    q.globalAlpha = 1;
    q.clearRect(0, 0, c.width, c.height);
    return t;
  };
  const tex = () => {
    if (TX) return TX;
    const [c, q] = mk(256, 256, 1);
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    q.fillStyle = '#808080';
    q.fillRect(0, 0, 256, 256);
    q.lineCap = 'round';
    for (let i = 0; i < 900; i++) {
      const x = r() * 256,
        y = r() * 256,
        l = 8 + r() * 22,
        a = -0.5 + r() * 0.5,
        v = r() < 0.5 ? 255 : 0;
      q.strokeStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.13})`;
      q.lineWidth = 1 + r() * 4;
      for (const ox of [0, -256]) {
        q.beginPath();
        q.moveTo(x + ox, y);
        q.lineTo(x + ox + Math.cos(a) * l, y + Math.sin(a) * l);
        q.stroke();
      }
    }
    TX = c;
    return c;
  };
  // füst: színenként egy gomolygó, árnyalt felhőcske
  const PF = new Map();
  G2.puff = col => {
    let a = PF.get(col);
    if (a) return a;
    const m = DR.mix(col.slice(0, 7), '#5a4870', 0.42),
      o = DR.mix(col.slice(0, 7), '#2a1712', 0.62),
      l = DR.mix(col.slice(0, 7), '#ffffff', 0.6);
    a = [0, 1, 2].map(v => {
      const [c, q] = mk(72, 72),
        B = [
          [36, 38, 21],
          [22, 42, 13],
          [51, 42, 13],
          [29, 26, 13],
          [45, 26, 12]
        ].map(([x, y, r], i) => [x + Math.sin(v * 3 + i) * 3, y + Math.cos(v * 5 + i * 2) * 3, r]);
      const D = (dx, dy, k, f) => {
        q.fillStyle = f;
        for (const [x, y, r] of B) {
          q.beginPath();
          q.arc(x + dx, y + dy, Math.max(1, r + k), 0, 7);
          q.fill();
        }
      };
      D(0, 0, 2.6, o);
      D(0, 0, 0, m);
      D(-2.6, -3.6, -2.6, col);
      D(-5, -7, -7.5, l);
      return c;
    });
    if (PF.size > 60) PF.clear();
    PF.set(col, a);
    return a;
  };
  // robbanásnyom: csipkés szélű, lapos színű korom, közepén kis kráterrel
  const CR = [];
  G2.crater = i => {
    if (CR[i]) return CR[i];
    const [c, q] = mk(160, 80);
    let sd = i * 97 + 13;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      N = 13,
      R = Array.from({ length: N * 2 }, (_, k) => (k % 2 ? 0.62 + r() * 0.1 : 0.84 + r() * 0.16)),
      sp = (k, dy, col) => {
        q.fillStyle = col;
        q.beginPath();
        for (let j = 0; j <= N * 2; j++) {
          const a = (j / (N * 2)) * 6.283,
            v = R[j % (N * 2)] * k;
          q[j ? 'lineTo' : 'moveTo'](80 + Math.cos(a) * v, 80 + dy + Math.sin(a) * v);
        }
        q.fill();
      };
    q.scale(1, 0.5);
    sp(70, 0, 'rgba(58,34,30,.34)');
    sp(52, 0, 'rgba(44,26,28,.5)');
    q.fillStyle = 'rgba(30,18,24,.7)';
    q.beginPath();
    q.ellipse(80, 80, 25, 23, 0, 0, 7);
    q.fill();
    q.fillStyle = 'rgba(120,82,58,.75)';
    q.beginPath();
    q.ellipse(80, 90, 18, 10, 0, 0, 7);
    q.fill();
    // széthullott göröngyök
    for (let k = 0; k < 7; k++) {
      const a = r() * 6.283,
        l = 56 + r() * 18;
      q.fillStyle = 'rgba(44,26,28,.6)';
      q.beginPath();
      q.ellipse(80 + Math.cos(a) * l, 80 + Math.sin(a) * l, 2.5 + r() * 2, 3.5 + r() * 2, 0, 0, 7);
      q.fill();
    }
    return (CR[i] = c);
  };
  // izzás: összeadódó fényfolt robbanáshoz, torkolattűzhöz
  let GL;
  G2.glow = () => {
    if (GL) return GL;
    const [c, q] = mk(128, 128),
      e = q.createRadialGradient(64, 64, 2, 64, 64, 64);
    e.addColorStop(0, 'rgba(255,226,150,.95)');
    e.addColorStop(0.3, 'rgba(255,160,60,.5)');
    e.addColorStop(1, 'rgba(255,90,20,0)');
    q.fillStyle = e;
    q.fillRect(0, 0, 128, 128);
    return (GL = c);
  };
  return (o, kind) => {
    // kézzel árnyalt rajz (G2.soft-ot a rajzoló állítja): csak halvány fényt kap, különben az arcán foltos lenne az árnyék
    const sf = G2.soft ? 0.3 : 1;
    G2.soft = 0;
    if (!G2.on) return o;
    const c = o.c,
      W = c.width,
      H = c.height,
      k = W / o.w,
      q = c.getContext('2d');
    if (W < 8 || H < 8 || kind === 'flm' || kind === 'oil') return o;
    const S = 0.5,
      w = Math.ceil(o.w * S),
      h = Math.ceil(o.h * S),
      [sc, sq] = mk(w, h, 1);
    sq.imageSmoothingQuality = 'high';
    sq.drawImage(c, 0, 0, w, h);
    const im = sq.getImageData(0, 0, w, h),
      D = im.data,
      A = new Float32Array(w * h);
    let y0 = h,
      y1 = 0;
    for (let i = 0; i < A.length; i++) {
      const a = Math.max(0, Math.min(1, (D[i * 4 + 3] / 255 - 0.45) * 2.2));
      A[i] = a;
      if (a > 0.5) {
        const y = (i / w) | 0;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (y1 <= y0) return o;
    const B1 = box(A, w, h, 2),
      B2 = box(A, w, h, 7),
      li = sq.createImageData(w, h),
      da = sq.createImageData(w, h),
      sh = sq.createImageData(w, h),
      foot = kind === 'tow' || o.big ? o.t * S - 5 : h,
      gl = G2.light;
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x,
          a = A[i];
        sh.data[i * 4 + 3] = y < foot ? B1[i] * 255 : 0;
        if (a < 0.02) continue;
        const g1x = B1[i + 1] - B1[i - 1],
          g1y = B1[i + w] - B1[i - w],
          g2x = B2[i + 1] - B2[i - 1],
          g2y = B2[i + w] - B2[i - w],
          t = (y - y0) / (y1 - y0);
        let v = (g1x * 0.55 + g1y * 0.85) * 0.75 + (g2x * 0.55 + g2y * 0.85) * 3.1 + (0.42 - t) * 0.42;
        v *= gl;
        const j = i * 4;
        if (v > 0) {
          li.data[j] = 255;
          li.data[j + 1] = 240;
          li.data[j + 2] = 190;
          li.data[j + 3] = Math.min(1, v) * a * 215;
        } else {
          da.data[j] = 74;
          da.data[j + 1] = 30;
          da.data[j + 2] = 92;
          da.data[j + 3] = Math.min(1, -v) * a * 200;
        }
      }
    const [lc, lq] = mk(w, h, 1),
      [t1, p1] = tmp(1, W, H),
      put = (im, op, al) => {
        lq.clearRect(0, 0, w, h);
        lq.putImageData(im, 0, 0);
        p1.globalCompositeOperation = 'source-over';
        p1.clearRect(0, 0, W, H);
        p1.imageSmoothingQuality = 'high';
        p1.drawImage(lc, 0, 0, W, H);
        p1.globalCompositeOperation = 'destination-in';
        p1.drawImage(c, 0, 0);
        q.globalCompositeOperation = op;
        q.globalAlpha = al;
        q.drawImage(t1, 0, 0, W, H, 0, 0, W, H);
      };
    if (kind !== 'ai') {
      q.save();
      q.setTransform(1, 0, 0, 1, 0, 0);
      const fig = kind === 'man' || kind === 'lie' || kind === 'drone';
      put(li, 'overlay', (fig ? 1 : 0.8) * sf);
      put(li, 'screen', (fig ? 0.27 : 0.16) * sf);
      put(da, 'multiply', (fig ? 0.5 : 0.62) * sf);
      if (G2.tex) {
        p1.globalCompositeOperation = 'source-over';
        p1.clearRect(0, 0, W, H);
        p1.fillStyle = PTN = PTN || p1.createPattern(tex(), 'repeat');
        p1.fillRect(0, 0, W, H);
        p1.globalCompositeOperation = 'destination-in';
        p1.drawImage(c, 0, 0);
        q.globalCompositeOperation = 'soft-light';
        q.globalAlpha = 0.55;
        q.drawImage(t1, 0, 0, W, H, 0, 0, W, H);
      }
      if (G2.rim)
        for (const [s0, w0, col, op, al] of [
          [3.6, 2.3, '#fffbe2', 'overlay', 0.95],
          [3.6, 1.5, '#fff6cc', 'screen', 0.42],
          [-3.4, -3.2, '#2a1450', 'multiply', 0.38]
        ]) {
          p1.globalCompositeOperation = 'source-over';
          p1.clearRect(0, 0, W, H);
          p1.drawImage(c, s0 * k, s0 * k);
          p1.globalCompositeOperation = 'destination-out';
          p1.drawImage(c, (s0 + w0) * k, (s0 + w0 * 1.15) * k);
          p1.globalCompositeOperation = 'source-in';
          p1.fillStyle = col;
          p1.fillRect(0, 0, W, H);
          p1.globalCompositeOperation = 'destination-in';
          p1.drawImage(c, 0, 0);
          q.globalCompositeOperation = op;
          q.globalAlpha = al * (sf < 1 ? 0.15 : 1);
          q.drawImage(t1, 0, 0, W, H, 0, 0, W, H);
        }
      // élénkítés: a színtelített változat ráfedése
      p1.globalCompositeOperation = 'source-over';
      p1.clearRect(0, 0, W, H);
      p1.drawImage(c, 0, 0);
      q.globalCompositeOperation = 'soft-light';
      q.globalAlpha = fig ? 0.5 : 0.42;
      q.drawImage(t1, 0, 0, W, H, 0, 0, W, H);
      q.restore();
    }
    lq.clearRect(0, 0, w, h);
    lq.putImageData(sh, 0, 0);
    // vetett árnyék előre megdöntve, így képkockánként csak egy kis kép másolása
    const KX = 0.82,
      KY = 0.3,
      up = o.t,
      dn = 12,
      ml = 20, // bal margó: a talppont alatti részek árnyéka balra dől
      sw = Math.ceil((o.w + ml + up * KX) * S),
      hh = Math.ceil((up * KY + dn) * S),
      [cc, cq] = mk(sw, hh);
    cq.setTransform(1, 0, -KX, KY, (o.l + ml) * S, up * KY * S);
    cq.imageSmoothingQuality = 'high';
    cq.drawImage(lc, -o.l * S, -o.t * S);
    o.sh = cc;
    o.sl = o.l + ml;
    o.st = up * KY;
    o.sw = sw / S;
    o.shh = hh / S;
    return o;
  };
})();
