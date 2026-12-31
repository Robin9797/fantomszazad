// ===== FESTETT TÁJAK: 3. Romváros, 4. Reptér, 5. Buldó erődje ===== (közös ecsetek: ground2.js és ground3.js, MAP.GP)
'use strict';
(() => {
  const { O, F, L, X, E, Q, RR, at, mix, dk, lt, OUT, C } = DR,
    { mk, H2, nz, fb, dab, tuft, blob, stone, grass, meadow, turf, bridge, rr, rn, seed, ribbon, dune, block, butte, road, bank } = MAP.GP;
  const over = (o, k, ok, f) => {
      const old = o[k];
      o[k] = (i, T) => (G2.on && T && ok(T) ? f(i || 0, T) : old(i, T));
    },
    ruin = T => T.asphalt,
    snow = T => T.ice;
  // lágy színfoltok, aztán ecsetvonások a foltosság szerint
  function base(c, W, H, g, blobs, n) {
    c.fillStyle = g.mid;
    c.fillRect(-W / 2, -H / 2, W, H);
    for (let i = 0; i < 90; i++) {
      const x = rn(W / 2),
        y = rn(H / 2),
        r = 170 + rr() * 290,
        q = c.createRadialGradient(0, 0, 0, 0, 0, r),
        col = blobs[Math.max(0, Math.min(blobs.length - 1, Math.floor((fb(x / 560, y / 430) * 1.6 - 0.3) * blobs.length)))];
      q.addColorStop(0, `rgba(${col},.4)`);
      q.addColorStop(1, `rgba(${col},0)`);
      c.save();
      c.translate(x, y);
      c.scale(1, 0.52);
      c.fillStyle = q;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let i = 0; i < n; i++) {
      const x = rn(W / 2 + 40),
        y = rn(H / 2 + 20),
        k = fb(x / 420, y / 290) + rn(0.08);
      dab(
        c,
        x,
        y,
        80 + rr() * 110,
        15 + rr() * 20,
        rn(0.3),
        k < 0.38 ? g.deep : k < 0.47 ? g.dark : k < 0.56 ? g.mid : k < 0.66 ? g.lit : g.sun,
        0.26 + rr() * 0.2
      );
    }
  }
  // napfény balról fentről, hűvös szélek
  function light(c, W, H, sun, rim, top) {
    let q = c.createRadialGradient(-W * 0.24, -H * 0.32, 60, -W * 0.1, -H * 0.1, W * 0.68);
    q.addColorStop(0, `rgba(${sun},.32)`);
    q.addColorStop(0.45, `rgba(${sun},.05)`);
    q.addColorStop(1, `rgba(${rim},.3)`);
    c.fillStyle = q;
    c.fillRect(-W / 2, -H / 2, W, H);
    for (const [y0, y1] of [
      [-H / 2, -H / 2 + 230],
      [H / 2, H / 2 - 170]
    ]) {
      q = c.createLinearGradient(0, y0, 0, y1);
      q.addColorStop(0, `rgba(${top},.4)`);
      q.addColorStop(1, `rgba(${top},0)`);
      c.fillStyle = q;
      c.fillRect(-W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0));
    }
  }
  // hol szabad a hely (díszletnek, apróságnak)
  const room = (L0, cen, hw, rc) => (x, y, r) =>
    !(L0.slabs || []).some(f => Math.abs(f[0] * 100 - x) < f[2] * 100 + r && Math.abs(f[1] * 100 - y) < f[3] * 100 + r) &&
    !(L0.runway && Math.abs(y - L0.runway[0] * 100) < L0.runway[1] * 100 + 24 + r) &&
    !(L0.cliffs || []).some(q => Math.abs(q[0] * 100 - x) < q[2] * 100 + r && y > q[1] * 100 - 90 - r * 0.3 && y < q[1] * 100 + 24 + r) &&
    (rc || []).every(v => Math.hypot(v[0] - x, v[1] - y) > 88 + r) &&
    cen.every(o => o.every(q => Math.hypot(q.x - x, q.y - y) > hw + r)) &&
    (L0.id < 4 ||
      (!(L0.gim || []).some(q => Math.abs(q.x * 100 - x) < 105 + r && y > q.z * 100 - 90 && y < q.z * 100 + 150 + r) &&
        !(L0.tnt || []).some(q => Math.abs(q[0] * 100 - x) < 40 + r && y > q[1] * 100 - 50 && y < q[1] * 100 + 110 + r))) &&
    L0.pads.every(p => Math.hypot(p[0] * 100 - x, p[1] * 100 - y) > (L0.id < 4 ? 96 : 112) + r * 0.6);
  // az út felülete: sávok és ecsetnyomok (bands: [félszélesség, szín, erő], ed/in: szélső és belső színek)
  function roadPaint(c, cen, side, bands, ed, inn) {
    for (const [d, col, al] of bands)
      for (const o of cen)
        ribbon(
          c,
          side(o, -d, 7).map(v => [v.x, v.y]),
          side(o, d, 9).map(v => [v.x, v.y]),
          col,
          al
        );
    for (const o of cen)
      for (let i = 0; i < o.length; i++) {
        const q = o[i],
          A = Math.atan2(q.ty, q.tx);
        for (let k = 0; k < 3; k++) {
          const d = rn(102);
          dab(c, q.x - q.ty * d + rn(6), q.y + q.tx * d, 50 + rr() * 70, 8 + rr() * 13, A + rn(0.13), (Math.abs(d) > 64 ? ed : inn)[(i + k) % 4], 0.3);
        }
      }
  }
  // a túlsó szél árnyéka az úton
  function roadShade(c, runs, col, k) {
    c.lineCap = 'butt';
    for (const [r, sg] of runs)
      for (const [lw, al] of [
        [96, 0.07],
        [62, 0.1],
        [34, 0.15]
      ]) {
        let on = 0;
        c.strokeStyle = `rgba(${col},${al * k})`;
        c.lineWidth = lw * k;
        c.beginPath();
        r.forEach(v => {
          if (v.ny * sg < -0.05 || v.nx * sg < -0.6) {
            on ? c.lineTo(v.x, v.y + 8) : c.moveTo(v.x, v.y + 8);
            on = 1;
          } else on = 0;
        });
        c.stroke();
      }
    c.lineCap = 'round';
  }
  const crack = (x, y, s, w, col) => {
    let d = `M${x} ${y}`,
      a = rr() * 6.28;
    for (let i = 0; i < 4; i++) {
      a += rn(0.8);
      d += `l${Math.cos(a) * s} ${Math.sin(a) * s * 0.6}`;
      if (i === 1) L(`${d}l${Math.cos(a + 1) * s} ${Math.sin(a + 1) * s * 0.6}`, w * 0.8, col);
    }
    L(d, w, col);
  };
  const puddle = (x, y, a, sd, sky) => {
    F(blob(x, y + 2, a + 5, 0.4, sd), '#2b2738', 0.4);
    F(blob(x, y, a, 0.38, sd), sky[0]);
    F(blob(x - a * 0.12, y - a * 0.05, a * 0.72, 0.32, sd), sky[1], 0.85);
    F(E(x - a * 0.3, y - a * 0.1, a * 0.36, a * 0.06), '#ffffff', 0.7);
  };
  // úttengely mentén ismétlődő rajz: f(i, x, y)
  const along = (o, from, step, f) => {
    for (let i = from; i < o.length; i += step) {
      const q = o[i];
      at(q.x, q.y, () => f(i), Math.atan2(q.ty, q.tx));
    }
  };

  // ======================= 3. ROMVÁROS =======================
  const RU = { deep: '#7a705f', dark: '#918771', mid: '#a89d84', lit: '#bcb195', sun: '#d2c6a8' },
    MOSS = [
      ['#6c7a38', '#8d9a48', '#aab35c'],
      ['#7a6f3a', '#a39550', '#c2b36c']
    ];
  const chunk = (x, y, a, k) => {
    // törmelék: beton vagy tégla
    if (k % 3) block(x, y, a, a * 0.85, k % 2 ? '#a79f97' : '#8f8890');
    else
      at(
        x,
        y - a * 0.3,
        () => {
          O(RR(-a * 0.8, -a * 0.35, a * 1.6, a * 0.75, 1.5), '#b85e42', { w: 2, x: 2, y: 3, h: 1.4 });
        },
        H2(x, y) * 1.6 - 0.8
      );
  };
  function ruins(c, L0, T, paths, K) {
    const W = L0.w * 200,
      H = L0.h * 200,
      hw = 104;
    seed(43);
    base(c, W, H, RU, ['112,124,62', '120,104,84', '214,186,142', '236,200,150'], 2300);
    // régi kövezet: soronként eltolt lapok, ahol a zaj engedi; a többit benőtte a gaz
    const TW = 58,
      TH = 30;
    for (let r = -Math.ceil(H / 2 / TH); r < H / 2 / TH; r++)
      for (let q = -Math.ceil(W / 2 / TW) - 1; q < W / 2 / TW; q++) {
        const x = q * TW + (r & 1 ? TW / 2 : 0),
          y = r * TH,
          n = fb(x / 430 + 3, y / 300 + 8),
          h = H2(q + 60, r + 60);
        if (n < 0.5 + h * 0.08 || h > 0.93) continue;
        const e = Math.min(1, (n - 0.5) * 9),
          j = (a, b) => (H2(q * 3 + a, r * 5 + b) - 0.5) * 5,
          p = [
            [x + 2 + j(1, 1), y + 2 + j(1, 2)],
            [x + TW - 2 + j(2, 1), y + 2 + j(2, 2)],
            [x + TW - 2 + j(3, 1), y + TH - 3 + j(3, 2)],
            [x + 2 + j(4, 1), y + TH - 3 + j(4, 2)]
          ],
          col = mix(['#b7ad9b', '#a89f92', '#c4b9a2', '#9d9692'][Math.floor(h * 4)], RU.mid, 0.25);
        c.globalAlpha = 0.35 + e * 0.6;
        F(Q(...p.map(v => [v[0] + 1.5, v[1] + 4])), '#5a5048');
        F(Q(...p), col);
        L(`M${p[3][0] + 1} ${p[3][1] - 2}L${p[0][0] + 1} ${p[0][1] + 1}L${p[1][0] - 2} ${p[1][1] + 1}`, 2, lt(col, 0.36));
        c.globalAlpha = 1;
        if (h > 0.8) crack(x + TW * 0.5, y + TH * 0.4, 9, 1.5, '#6d6358');
        else if (h < 0.05) tuft(c, x, y + TH, 9 + h * 90, 4, MOSS[0]);
      }
    const { cen, side, fill, runs } = road(c, paths, hw),
      free = room(L0, cen, hw);
    // járda: az út íve mentén futó lapok, itt-ott hiányzik egy
    c.globalAlpha = 0.14;
    for (let i = 4; i > 0; i--) fill(66 + i * 7, '#4a4048', 4);
    c.globalAlpha = 1;
    for (const [r, sg] of runs) {
      const at2 = (v, d) => [v.x + v.nx * sg * d, v.y + v.ny * sg * d];
      ribbon(c, r.map(v => at2(v, 4)), r.map(v => at2(v, 70)), '#5c524c');
      for (let i = 0; i + 4 < r.length; i += 4)
        for (const [d0, d1] of [
          [15, 40],
          [42, 67]
        ]) {
          const k = H2(i, d0 + sg * 7);
          if (k > 0.88) {
            if (k > 0.95) tuft(c, ...at2(r[i + 2], d0 + 14), 15, 5, MOSS[0]);
            continue;
          }
          const p = [at2(r[i], d0), at2(r[i + 4], d0), at2(r[i + 4], d1), at2(r[i], d1)],
            mx = (p[0][0] + p[2][0]) / 2,
            my = (p[0][1] + p[2][1]) / 2,
            z = p.map(v => [mx + (v[0] - mx) * 0.93, my + (v[1] - my) * 0.93]),
            col = ['#b9b0a6', '#aaa29c', '#c6bcad'][Math.floor(k * 3.4) % 3];
          F(Q(...z), col);
          const t = z.slice().sort((a, b) => a[1] - b[1]);
          L(`M${t[0][0]} ${t[0][1] + 1}L${t[1][0]} ${t[1][1] + 1}`, 2, lt(col, 0.42));
          if (k > 0.76) crack(mx, my, 8, 1.5, '#7a7068');
        }
    }
    // úttest
    fill(8, OUT);
    const rp = fill(3, '#4f4c5b');
    c.save();
    c.clip(rp);
    roadPaint(
      c,
      cen,
      side,
      [
        [88, '#5a5766', 0.6],
        [66, '#646170', 0.6],
        [40, '#6e6b79', 0.5]
      ],
      ['#474453', '#55525f', '#3f3c4b', '#5f5b69'],
      ['#6a6775', '#777382', '#5f5c6a', '#726e7a']
    );
    for (const o of cen) {
      // foltozott aszfalt
      for (let i = 12; i < o.length; i += 23) {
        const q = o[i],
          d = rn(58),
          a = 26 + rr() * 26;
        at(
          q.x - q.ty * d,
          q.y + q.tx * d,
          () => {
            F(RR(-a, -a * 0.5, a * 2, a, 5), '#403d4b', 0.75);
            L(RR(-a, -a * 0.5, a * 2, a, 5), 1.8, '#7d7988');
          },
          Math.atan2(q.ty, q.tx) + rn(0.1)
        );
      }
      // kopott felezővonal és szélső vonal
      along(o, 5, 1, i => {
        if (i % 12 < 6 && H2(i, 5) > 0.12) F(`M-7 ${-4 + H2(i, 2) * 2}h13.500v${6 + H2(i, 3) * 2}h-13.500Z`, '#efe3bd', 0.5 + H2(i, 4) * 0.42);
        for (const y of [-84, 81]) if (nz(i * 0.16, y) > 0.36) F(`M-7 ${y}h13.500v4h-13.500Z`, '#d8d0bd', 0.3 + H2(i, y) * 0.35);
      });
      for (let i = 8; i < o.length; i += 9) {
        const q = o[i],
          d = rn(88);
        if (rr() < 0.75) crack(q.x - q.ty * d, q.y + q.tx * d, 13 + rr() * 12, 2, '#34313f');
      }
      for (let i = 30; i < o.length; i += 47) {
        const q = o[i],
          d = (i % 2 ? 1 : -1) * (34 + rr() * 26),
          x = q.x - q.ty * d,
          y = q.y + q.tx * d;
        if (i % 3 === 0) {
          O(E(x, y, 16, 10), '#5d5a67', { w: 2.4, x: 0, y: 3, h: 1.4 });
          L(`M${x - 10} ${y - 3}h20M${x - 11} ${y + 1}h22M${x - 8} ${y + 5}h16`, 1.8, '#35323f');
        } else puddle(x, y, 26 + rr() * 16, i, ['#56708a', '#8fb0c0']);
      }
    }
    // gyalogátkelő a főút két pontján
    for (const t of [0.34, 0.72]) {
      const o = cen[0],
        q = o[Math.floor(o.length * t)];
      at(
        q.x,
        q.y,
        () => {
          for (let y = -88; y < 84; y += 29) {
            F(RR(-34, y, 68, 17, 2), '#efe6d2', 0.66);
            for (let k = 0; k < 4; k++) F(E(rn(30), y + 8 + rn(7), 5 + rr() * 9, 2 + rr() * 3), '#5f5c6a', 0.6);
          }
        },
        Math.atan2(q.ty, q.tx)
      );
    }
    roadShade(c, runs, '34,24,58', 0.7);
    c.restore();
    // szegélykő: a túlsó oldalon a homloklapja is látszik
    for (const [r, sg] of runs) {
      const up = v => Math.max(0, -v.ny * sg),
        ln = (d, dy) => r.map(v => [v.x + v.nx * sg * d, v.y + v.ny * sg * d + dy * up(v)]);
      ribbon(c, ln(-1, 13), ln(15, 0), OUT);
      ribbon(c, ln(2, 10), ln(5, 0), '#6b6272');
      ribbon(c, ln(3, 1), ln(14, -1), '#cfc6b6');
      ribbon(c, ln(8, -1), ln(13, -1), '#ece4d2');
      r.forEach((v, i) => {
        if (i % 5) return;
        const [a, b] = [ln(1, 11)[i], ln(14, 0)[i]];
        L(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 1.9, '#5a5058');
      });
      r.forEach((v, i) => {
        const k = rr(),
          x = v.x + v.nx * sg * (22 + rr() * 44),
          y = v.y + v.ny * sg * (22 + rr() * 44);
        if (k < 0.07) chunk(x, y, 6 + rr() * 9, i);
        else if (k < 0.17) tuft(c, v.x + v.nx * sg * 15, v.y + v.ny * sg * 15, 9 + rr() * 8, 4, MOSS[i & 1], rn(0.2));
      });
    }
    // törmelék, gaz, kráterek
    const dt = [];
    for (let i = 0; i < 1050; i++) {
      const x = rn(W / 2),
        y = rn(H / 2);
      if (free(x, y, 72)) dt.push([x, y, i]);
    }
    for (let n = 0, i = 0; n < 7 && i < dt.length; i += 9) {
      const [x, y] = dt[i];
      if (!free(x, y, 130)) continue;
      n++;
      const cr = G2.crater(n % 3);
      c.globalAlpha = 0.8;
      c.drawImage(cr, x - 110, y - 55, 220, 110);
      c.globalAlpha = 1;
      for (let k = 0; k < 9; k++) chunk(x + Math.cos(k * 0.7) * (66 + rn(20)), y + Math.sin(k * 0.7) * (30 + rn(8)), 5 + rr() * 8, k);
    }
    dt.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of dt) {
      const k = i % 10;
      if (k < 4) {
        F(E(x + 3, y + 1, 11, 3), '#3a3046', 0.24);
        tuft(c, x, y, 10 + rr() * 11, 4 + (i % 3), MOSS[k === 3 ? 1 : 0], rn(0.25));
      } else if (k < 7) chunk(x, y, 4 + rr() * rr() * 12, i);
      else if (k === 7) for (let n = 0; n < 6; n++) chunk(x + rn(24), y + rn(12), 3 + rr() * 5, i + n);
      else if (k === 8 && i % 3 === 0) {
        // szétszórt papír
        at(x, y, () => {
          F('M-7 -4l12 -2l3 9l-12 3Z', '#3a3046', 0.3);
          O('M-8 -6l12 -2l3 9l-12 3Z', '#f3ead6', { w: 1.4, flat: 1 });
          L('M-5 -4l8 -1M-4 -1l8 -1', 1, '#8a8290');
        });
      } else if (i % 4 === 1) {
        // pipacs a romok közt
        for (let n = 0; n < 3; n++) {
          const a = x + rn(15),
            b = y + rn(7);
          L(`M${a} ${b}v-10`, 1.8, '#6c7a38');
          F(E(a, b - 12, 5, 3.8), '#d9432e');
          F(E(a - 1, b - 13, 3, 2), '#ff8a5e');
          F(E(a, b - 11.5, 1.5), OUT);
        }
      } else crack(x, y, 12, 1.8, '#6d6358');
    }
    light(c, W, H, '255,206,130', '44,34,92', '34,24,58');
    return { free, bridges: [] };
  }
  // romos ház: homlokzat és oldalfal, omlott tető, kilátszó tégla, borostyán
  function wreckHouse(w, d, h, col, v) {
    seed(61 + v * 13);
    const s = dk(col, 0.34),
      x0 = -w,
      x1 = w * 0.4,
      x2 = x1 + d,
      N = 9,
      top = [],
      tp2 = [];
    for (let i = 0; i <= N; i++) top.push([x0 + ((x1 - x0) * i) / N, -h * (0.78 + 0.26 * H2(i, v + 3)) - (i % 3 === 1 ? 7 : 0)]);
    for (let i = 0; i <= 4; i++) tp2.push([x1 + (d * i) / 4, top[N][1] + (i / 4) * 16 + H2(i, v + 9) * 14 * (i ? 1 : 0)]);
    F(E(12, 6, w * 1.35, 21), '#33284a', 0.36);
    O(Q([x1, 13], ...tp2, [x2, -3]), s, { w: 3, x: 0, y: 0, h: 0, flat: 1 });
    O(Q([x0, 6], ...top, [x1, 13]), col, { w: 3, x: 0, y: 0, h: 0, flat: 1 });
    const g = DR.g,
      front = DR.P(Q([x0, 6], ...top, [x1, 13]));
    g.save();
    g.clip(front);
    for (let i = 0; i < 46; i++) dab(g, x0 + rr() * (x1 - x0), -rr() * h, 40, 11, 1.45 + rn(0.2), [lt(col, 0.2), dk(col, 0.14), lt(col, 0.34)][i % 3], 0.3);
    // lepergett vakolat alatt tégla
    for (let n = 0; n < 4; n++) {
      const bx = x0 + 8 + rr() * (x1 - x0 - 16),
        by = -10 - rr() * h * 0.85,
        r = 13 + rr() * 11;
      g.save();
      F(blob(bx, by, r + 2, 0.8, n), dk(col, 0.42));
      g.clip(DR.P(blob(bx, by, r, 0.8, n)));
      F(blob(bx, by, r + 3, 1, n), '#6d3a30');
      for (let a = -4; a < 5; a++)
        for (let b = -4; b < 5; b++) F(`M${bx + b * 11 + (a & 1 ? 5 : 0)} ${by + a * 6}h9.500v4.500h-9.500Z`, (a + b) % 3 ? '#b8644a' : '#cf7c5c');
      g.restore();
    }
    g.restore();
    L(top.map((p, i) => (i ? 'L' : 'M') + (p[0] + 1) + ' ' + (p[1] + 2)).join(''), 2.6, lt(col, 0.5));
    const win = (x, y, a, b, k, sk) => {
      const lit = k % 7 === 2;
      at(x, y, () => {
        if (sk) DR.g.transform(1, 0.36, 0, 1, 0, 0);
        O(RR(-a - 2, -b - 2, a * 2 + 4, b * 2 + 4, 1), sk ? dk(col, 0.12) : lt(col, 0.22), { w: 1.8, flat: 1 });
        F(RR(-a, -b, a * 2, b * 2, 1), lit ? '#ffb84f' : '#2a2438');
        if (lit) F(RR(-a, -b * 0.1, a * 2, b * 1.1, 1), '#ffe29a', 0.75);
        else {
          F(Q([-a, -b], [a * 0.2, -b], [-a, b * 0.4]), '#6f8aa8', 0.7);
          if (k % 3 === 0) L(`M${-a} ${b}L${a * 0.4} ${-b * 0.4}M${a} ${b * 0.6}L${-a * 0.2} ${-b}`, 1.2, '#dfeaf2');
        }
        L(`M0 ${-b}V${b}M${-a} 0H${a}`, 1.8, dk(col, 0.42));
        F(`M${-a - 4} ${b + 1}h${a * 2 + 8}v4h${-a * 2 - 8}Z`, lt(col, 0.42));
        F(`M${-a - 3} ${b + 5}h${a * 2 + 6}v3h${-a * 2 - 6}Z`, '#33284a', 0.4);
      });
    };
    const cw = (x1 - x0) / 3;
    for (let r = 0; r < 3; r++)
      for (let q = 0; q < 3; q++) {
        const x = x0 + cw * (q + 0.5),
          y = -h * 0.74 + r * h * 0.29;
        if (r === 2 && (v % 3 === 1 || q === 1)) continue;
        if ((r * 3 + q * 2 + v) % 8 === 5) {
          O(blob(x, y, 11, 1, q), '#1f1a2c', { w: 2.4, flat: 1 });
          continue;
        }
        win(x, y, cw * 0.26, h * 0.085, r * 3 + q * 4 + v);
      }
    for (let r = 0; r < 3; r++) for (const q of [0.28, 0.72]) win(x1 + d * q, -h * 0.68 + r * h * 0.27 + q * 4, d * 0.12, h * 0.07, r + v * 2 + 1, 1);
    if (v % 3 === 1) {
      // boltportál csíkos ponyvával
      O(RR(x0 + 6, -29, x1 - x0 - 14, 34, 2), '#2f3a4c', { w: 2.4, flat: 1 });
      F(Q([x0 + 9, -26], [x0 + 34, -26], [x0 + 14, 2], [x0 + 9, 2]), '#8fb0c8', 0.6);
      O(`M${x0 - 1} -46H${x1 - 2}L${x1 + 5} -28H${x0 - 7}Z`, '#d3472f', { w: 2.4, x: 0, y: 3, h: 0 });
      for (let i = 0; i < 4; i++) {
        const a = x0 + 6 + ((x1 - x0) * i) / 4;
        F(`M${a} -45h10l1.500 16h-13Z`, '#fff3dc');
      }
    } else {
      O(RR(x0 + cw * 1.5 - 12, -28, 23, 36, 2), '#5d3a28', { w: 2.4, x: 3, y: 2, h: 1.2 });
      L(`M${x0 + cw * 1.5 - 12} -20l23 15M${x0 + cw * 1.5 + 11} -22l-23 15`, 5, OUT);
      L(`M${x0 + cw * 1.5 - 12} -20l23 15M${x0 + cw * 1.5 + 11} -22l-23 15`, 2.8, '#b98a52');
    }
    // betonvasak, borostyán, törmelék
    for (const [i, a] of [
      [2, 5],
      [5, -6],
      [7, 4]
    ])
      L(`M${top[i][0]} ${top[i][1] + 2}q${a * 0.3} -9 ${a} -17`, 2, '#6d4a3a');
    const ix = v & 1 ? x0 + 5 : x1 - 7;
    for (let i = 0; i < 42; i++) {
      const t = H2(i, v),
        X = ix + (H2(i, 8) - 0.5) * 26 * (1.2 - t),
        Y = 6 - t * h * 0.72;
      F(E(X + 1, Y + 1.5, 5, 4), '#2f3a22', 0.55);
      F(E(X, Y, 4.6, 3.6), ['#5f7a34', '#7f9a42', '#a3b85a'][i % 3]);
    }
    for (let i = 0; i < 9; i++) chunk(x0 - 6 + (i / 8) * (x2 - x0 + 14), 11 + H2(i, 5) * 7, 6 + H2(i, v) * 8, i + v);
    for (const x of [x0 - 4, x1 * 0.4, x2 - 3]) tuft(g, x, 18, 13, 4, MOSS[0]);
  }
  over(MAP.PROPS, 'bld', ruin, i => wreckHouse(68, 48, 122, ['#c9a988', '#b9908a', '#9aa8a8'][i % 3], i));
  over(MAP.TREES, 'facade', ruin, i => {
    if (i % 2) {
      at(-72, -4, () => wreckHouse(70, 44, 124, '#a88f92', 3));
      at(72, 2, () => wreckHouse(66, 42, 92, '#c0a184', 4));
    } else {
      at(66, -6, () => wreckHouse(72, 44, 132, '#98a0a6', 5));
      at(-66, 2, () => wreckHouse(70, 42, 98, '#b8987e', 6));
    }
  });
  over(MAP.TREES, 'dead', ruin, i => {
    F(E(8, 3, 34, 9), '#33284a', 0.34);
    const br = [
        ['M0 2Q-5 -30 2 -60', 11],
        ['M0 -26Q-16 -40 -24 -66M1 -42Q14 -52 24 -78', 6.5],
        ['M2 -56Q-4 -72 -10 -92M2 -56Q10 -70 9 -94M-16 -46Q-27 -46 -37 -56M15 -58Q26 -58 35 -68', 4.4],
        ['M-22 -60l-12 -10M22 -72l12 -14M-8 -84l-10 -8M9 -84l9 -9M-30 -51l-2 -12M29 -63l9 -1', 2.8]
      ],
      c = '#6d5344';
    for (const [d, w] of br) L(d, w + 5.5, OUT);
    O('M-14 5Q-5 -8 0 -18Q7 -7 16 4Q8 8 4 2Q0 9 -5 3Q-9 8 -14 5Z', c, { w: 2.8, x: 3, y: 2, h: 0 });
    for (const [d, w] of br) L(d, w, c);
    DR.g.save();
    DR.g.translate(-1.6, -0.6);
    for (const [d, w] of br) L(d, w * 0.36, '#b08e72');
    DR.g.restore();
    L('M3 -8q-1 -12 1 -24M-2 -14q-2 -8 0 -16', 1.5, '#40302e');
    if (i % 3 !== 1)
      // pár megmaradt őszi levél
      for (let k = 0; k < (i % 3 ? 26 : 12); k++) {
        const [x, y] = [
            [-24, -66],
            [24, -78],
            [-10, -92],
            [9, -94],
            [-37, -56],
            [35, -68]
          ][k % 6],
          X = x + (H2(k, 2) - 0.5) * 26,
          Y = y + (H2(k, 7) - 0.5) * 20;
        F(E(X + 0.8, Y + 1.2, 5, 3.8), OUT);
        F(E(X, Y, 4, 2.9), ['#e08a34', '#c8582c', '#f0b44e'][k % 3]);
      }
    else {
      O('M14 -82q6 -8 13 -3l6 1l-6 4q-4 6 -13 4l-6 3Z', '#332f42', { w: 2, x: 2, y: 2, h: 1 });
      F(E(25, -83, 1.4), '#fff');
    }
    tuft(DR.g, -13, 7, 13, 4, MOSS[0]);
  });
  // körvonalas fűcsomó
  const bush = (h, n, cols, sp, sd) => {
    const g = DR.g;
    for (const [x, y] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
      [0, 0]
    ]) {
      seed(sd);
      g.save();
      g.translate(x, y);
      tuft(g, 0, 3, h, n, x || y ? [OUT] : cols, 0, sp);
      g.restore();
    }
  };
  over(MAP.TREES, 'weed', ruin, i => {
    F(E(5, 3, 28, 8), '#33284a', 0.28);
    bush(34, 12, ['#66783a', '#88994a', '#abb862', '#55662f'], 17, 41 + i);
    if (i === 2)
      for (const [x, y] of [
        [-14, -27],
        [3, -38],
        [17, -24]
      ]) {
        O(E(x, y, 5.4, 4.4), '#dd4830', { w: 1.8, h: 0, x: 1, y: 1 });
        F(E(x, y, 1.7), OUT);
      }
    chunk(17, 6, 7, i);
  });
  over(MAP.TREES, 'rock', ruin, i => {
    if (i % 3 !== 1) block(17, 0, 17, 18, '#8f8890');
    block(-4, 4, 25, 29, i % 2 ? '#a79f97' : '#9a93a0', 1);
    L('M6 -24q8 -8 17 -7M-2 -26q0 -9 6 -14', 4.4, OUT);
    L('M6 -24q8 -8 17 -7M-2 -26q0 -9 6 -14', 2, '#b5684a');
    chunk(-26, 8, 8, 3);
    tuft(DR.g, 22, 9, 12, 4, MOSS[0]);
  });

  // ======================= 4. REPTÉR =======================
  const G4 = { deep: '#5c9626', dark: '#6fa82c', mid: '#82b936', lit: '#96c844', sun: '#b0d85a' };
  // betontábla-mező: x, y a bal felső sarok
  function slab(c, x, y, w, h, sd) {
    F(RR(x - 8, y - 6, w + 18, h + 18, 12), '#33500f', 0.35);
    O(RR(x, y, w, h, 8), '#6f727c', { w: 4, flat: 1 });
    const nx = Math.max(1, Math.round(w / 96)),
      ny = Math.max(1, Math.round(h / 66));
    c.save();
    c.clip(DR.P(RR(x, y, w, h, 8)));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const a = x + (i * w) / nx,
          b = y + (j * h) / ny,
          k = H2(i + sd, j + sd * 3),
          col = mix('#b4b5b8', k > 0.5 ? '#cfc9b8' : '#969aa6', 0.45);
        F(RR(a + 2, b + 2, w / nx - 4, h / ny - 4, 3), col);
        L(`M${a + 4} ${b + h / ny - 5}V${b + 4}H${a + w / nx - 5}`, 2, lt(col, 0.5));
        if (k > 0.72) crack(a + w / nx / 2, b + h / ny / 2, 12, 1.7, '#787a84');
        if (k < 0.24) F(blob(a + w / nx / 2, b + h / ny / 2, 20 + k * 40, 0.42, k * 9), '#4a4858', 0.42);
        if (k > 0.4 && k < 0.5) tuft(c, a + 4, b + h / ny + 3, 11, 4, ['#6fa82c', '#5c9626', '#96c844']);
      }
    for (let i = 0; i < (w * h) / 2600; i++) dab(c, x + rr() * w, y + rr() * h, 70, 10, rn(0.1), i % 2 ? '#8a8d98' : '#dcd8cb', 0.2);
    F(`M${x} ${y}h${w}v9h${-w}Z`, '#2c2a48', 0.13);
    c.restore();
    for (let i = 0; i < w / 21; i++) {
      const X = x + rr() * w;
      tuft(c, X, y + h + 6 + rn(3), 10 + rr() * 8, 4, [G4.deep, G4.dark, G4.mid]);
      if (i % 2) tuft(c, X + 9, y + 3, 8 + rr() * 5, 3, [G4.mid, G4.lit, G4.dark]);
    }
  }
  function runway(c, W, y, h) {
    const x0 = -W / 2 - 30,
      w = W + 60;
    for (let i = 4; i > 0; i--) F(`M${x0} ${y - h - 8 - i * 7}h${w}v${h * 2 + 16 + i * 14}h${-w}Z`, '#33500f', 0.1);
    F(`M${x0} ${y - h - 11}h${w}v${h * 2 + 22}h${-w}Z`, OUT);
    F(`M${x0} ${y - h - 7}h${w}v${h * 2 + 14}h${-w}Z`, '#a39f94');
    c.save();
    c.beginPath();
    c.rect(x0, y - h, w, h * 2);
    c.clip();
    F(`M${x0} ${y - h}h${w}v${h * 2}h${-w}Z`, '#54566a');
    for (let i = 0; i < 620; i++) dab(c, rn(W / 2), y + rn(h), 110 + rr() * 150, 10 + rr() * 16, rn(0.03), ['#4a4c5f', '#5f6174', '#686a7c', '#525468'][i % 4], 0.34);
    for (let x = -W / 2 + 190; x < W / 2; x += 236) L(`M${x} ${y - h}V${y + h}`, 2.2, '#3f4153');
    L(`M${x0} ${y - 1}h${w}`, 1.6, '#474a5c');
    const P = '#f6f0df';
    L(`M${x0} ${y - h + 13}h${w}M${x0} ${y + h - 13}h${w}`, 5.5, P);
    for (let x = -W / 2 + 330; x < W / 2 - 330; x += 150) F(RR(x, y - 6, 86, 12, 2), P);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) F(RR(s * (W / 2 - 200) - 60, y - h + 24 + (i * (h * 2 - 48)) / 6, 120, (h * 2 - 48) / 6 - 9, 2), P);
    c.fillStyle = P;
    c.font = '700 74px Barlow, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [x, t, a] of [
      [-W / 2 + 290, '09', Math.PI / 2],
      [W / 2 - 290, '27', -Math.PI / 2]
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(1, 0.9);
      c.fillText(t, 0, 0);
      c.restore();
    }
    // keréknyomok a festésen is átmennek, kopott felület
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * (W / 2 - 420 - rr() * 620),
        yy = y + rn(46);
      dab(c, x, yy, 300 + rr() * 260, 11, rn(0.015), '#2c2d3c', 0.5);
      dab(c, x + 20, yy + 26, 280 + rr() * 200, 9, rn(0.015), '#2c2d3c', 0.4);
    }
    for (let i = 0; i < 190; i++) dab(c, rn(W / 2), y + rn(h), 60 + rr() * 60, 7, rn(0.05), i % 3 ? '#5f6174' : '#787a8a', 0.42);
    for (let i = 0; i < 16; i++) crack(rn(W / 2), y + rn(h - 20), 20, 2, '#383a4a');
    F(`M${x0} ${y - h}h${w}v16h${-w}Z`, '#1f1d3a', 0.2);
    c.restore();
    for (let x = -W / 2 + 10; x < W / 2; x += 19) {
      if (rr() < 0.8) tuft(c, x + rn(8), y + h + 15 + rn(3), 11 + rr() * 9, 4, [G4.deep, G4.dark, G4.mid]);
      if (rr() < 0.5) tuft(c, x + rn(8), y - h - 7, 9 + rr() * 6, 3, [G4.mid, G4.lit, G4.dark]);
    }
    for (let x = -W / 2 + 60; x < W / 2; x += 190)
      for (const s of [-1, 1]) {
        const Y = y + s * (h + 18),
          col = s < 0 ? '#ffd76a' : '#7fdcff';
        for (const r of [30, 19, 11]) F(E(x, Y, r, r * 0.6), col, 0.13);
        O(E(x, Y, 6.5, 5.4), col, { w: 2.4, h: 0, x: 1, y: 1 });
        F(E(x - 1.5, Y - 1.5, 2.2, 1.8), '#fff');
      }
  }
  function airport(c, L0, T, paths, K) {
    const W = L0.w * 200,
      H = L0.h * 200,
      hw = 104,
      ry = L0.runway[0] * 100,
      rh = L0.runway[1] * 100;
    seed(57);
    c.fillStyle = G4.mid;
    c.fillRect(-W / 2, -H / 2, W, H);
    grass(c, W, H, G4);
    (L0.slabs || []).forEach(([x, z, a, b], i) => slab(c, (x - a) * 100, (z - b) * 100, a * 200, b * 200, i + 2));
    const skip = (x, y) => Math.abs(y - ry) < rh + 34,
      { cen, side, fill, runs } = road(c, paths, hw, skip),
      free = room(L0, cen, hw);
    c.globalAlpha = 0.11;
    for (let i = 5; i > 0; i--) fill(6 + i * 6, '#33500f', 2);
    c.globalAlpha = 1;
    fill(9, OUT, -4);
    fill(6, '#6a5b48', -2);
    const rp = fill(-1, '#9c9da6', 5);
    c.save();
    c.clip(rp);
    roadPaint(
      c,
      cen,
      side,
      [
        [88, '#a8a9b0', 0.6],
        [64, '#b4b4b8', 0.6],
        [38, '#bebdbe', 0.5]
      ],
      ['#8c8e9a', '#9c9da6', '#83858f', '#aaa9a8'],
      ['#b4b4b8', '#c6c4c0', '#a9aab0', '#d0ccc2']
    );
    for (const o of cen) {
      along(o, 7, 14, i => {
        L('M0 -112V112', 3, '#7b7d88');
        L('M3 -112V112', 1.7, '#dad7cd');
        if (i % 3 === 0) F(blob(40, i % 2 ? 40 : -38, 26, 0.5, i), '#454358', 0.36);
      });
      for (const d of [-36, 36]) {
        const v = side(o, d, 3);
        L(v.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(''), 2.2, '#868893');
      }
      for (let i = 9; i < o.length; i += 13) {
        const q = o[i],
          d = rn(84);
        if (rr() < 0.6) crack(q.x - q.ty * d, q.y + q.tx * d, 13, 1.8, '#70727e');
        else if (rr() < 0.4) tuft(c, q.x - q.ty * d, q.y + q.tx * d, 9, 4, [G4.dark, G4.mid, G4.lit]);
      }
      for (let i = 40; i < o.length; i += 61) {
        const q = o[i],
          d = (i % 2 ? 1 : -1) * 58;
        puddle(q.x - q.ty * d, q.y + q.tx * d, 25, i, ['#6f94ac', '#a9d2e0']);
      }
      // sárga vezetővonal, sötét szegéllyel, kopással
      along(o, 0, 1, i => F('M-8 -7h16v14h-16Z', '#4a4a58', 0.5));
      along(o, 0, 1, i => F('M-7 -4h14.500v8h-14.500Z', '#f5c02c', 0.72 + H2(i, 1) * 0.28));
    }
    roadShade(c, runs, '34,30,66', 0.62);
    c.restore();
    turf(c, runs, G4);
    for (const [r, sg] of runs)
      r.forEach((v, i) => {
        if (i % 13 !== 6) return;
        const x = v.x - v.nx * sg * 14,
          y = v.y - v.ny * sg * 14 + 3;
        for (const q of [22, 13]) F(E(x, y, q, q * 0.6), '#58b8ff', 0.17);
        O(E(x, y, 5.4, 4.6), '#4fb4ff', { w: 2.2, h: 0, x: 1, y: 1 });
        F(E(x - 1.4, y - 1.3, 1.8, 1.5), '#fff');
      });
    runway(c, W, ry, rh);
    for (const o of cen)
      o.forEach((q, i) => {
        const A = Math.atan2(q.ty, q.tx),
          d = Math.abs(q.y - ry);
        if (d < rh + 14 && i % 3) at(q.x, q.y, () => F('M-6 -4h12v8h-12Z', '#f5c02c', 0.92), A);
        else if (d < rh + 60 && d > rh + 47)
          at(
            q.x,
            q.y,
            () => {
              F('M-9 -84h15v168h-15Z', '#4a4a58', 0.7);
              F('M-7 -82h4v164h-4Z', '#f5c02c');
              for (let y = -80; y < 78; y += 22) F(`M0 ${y}h4v13h-4Z`, '#f5c02c');
            },
            A
          );
      });
    meadow(c, W, H, G4, T, (x, y, r) => free(x, y, r + 4));
    light(c, W, H, '255,240,160', '26,34,92', '20,28,60');
    return { free, bridges: [] };
  }

  // ======================= 5. BULDÓ ERŐDJE =======================
  const SN = { deep: '#b3c9e6', dark: '#cbdbf0', mid: '#dfe9f6', lit: '#eff5fb', sun: '#fffaf0' },
    ICE = '#4c5f9c',
    DRIFT = ['255,252,244', '104,134,196', '138,166,218', '170,194,232', '112,136,190'],
    PINE = [
      ['#5a6c96', '#8193b8', '#b0bdd4'],
      ['#8a7a5e', '#b3a27e', '#d6c7a2']
    ];
  // hósapka egy kőre vagy rönkre
  const cap = (x, y, a, h) => {
      const d = `M${x - a} ${y + h * 0.4}Q${x - a} ${y - h} ${x - a * 0.2} ${y - h}Q${x + a * 0.9} ${y - h * 1.1} ${x + a} ${y + h * 0.3}Q${x + a * 0.72} ${y + h * 0.9} ${x + a * 0.45} ${y + h * 0.35}Q${x + a * 0.15} ${y + h} ${x - a * 0.2} ${y + h * 0.4}Q${x - a * 0.6} ${y + h} ${x - a} ${y + h * 0.4}Z`;
      O(d, '#e9f1fb', { w: 2.2, x: a * 0.16, y: 2, h: 0, oc: '#3d4a78' });
      F(E(x - a * 0.2, y - h * 0.45, a * 0.5, h * 0.3), '#ffffff');
    },
    srock = (x, y, a, k) => {
      block(x, y, a, a * 0.95, ['#8a93ac', '#79829e', '#9aa0b4'][k % 3], a > 18);
      cap(x - a * 0.1, y - a * 0.72, a * 0.72, a * 0.32);
    };
  const SBANK = {
    h: 31,
    cl: ['#f4f9ff', '#bcd4f0', '#94b4e0', '#7393c8', '#5570a8'],
    crack: '#5570a8',
    glow: '#ffffff',
    lip: '#ffffff',
    sd: [SN.mid, SN.lit, SN.sun],
    stone: (x, y, a) => srock(x, y, a, (x | 0) & 1),
    tuft: PINE
  };
  function fortress(c, L0, T, paths, K) {
    const W = L0.w * 200,
      H = L0.h * 200,
      hw = 104;
    seed(71);
    base(c, W, H, SN, ['140,170,220', '186,206,238', '255,250,238', '255,244,224'], 2300);
    // hóbuckák és szélfútta fodrok
    const du = [];
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 7; i++)
        if (rr() < 0.75) du.push([-W / 2 + ((i + 0.5 + (j % 2) * 0.5) / 7) * W + rn(150), -H / 2 + ((j + 0.7) / 9) * H + rn(50), 220 + rr() * 260, 32 + rr() * 38]);
    du.sort((a, b) => a[1] - b[1]);
    du.forEach((d, i) => {
      for (const m of [1, 0.84, 0.66]) {
        c.globalAlpha = 0.4;
        dune(c, d[0], d[1], d[2] * m, d[3], i * 1.7, 0.4, DRIFT);
      }
      c.globalAlpha = 1;
    });
    for (let i = 0; i < 210; i++) {
      const x = rn(W / 2),
        y = rn(H / 2),
        l = 40 + rr() * 90;
      L(`M${x} ${y + 3}q${l * 0.3} -8 ${l * 0.55} -1t${l * 0.45} -1`, 2.4, 'rgba(116,146,204,.4)');
      L(`M${x} ${y}q${l * 0.3} -8 ${l * 0.55} -1t${l * 0.45} -1`, 2.2, 'rgba(255,255,255,.9)');
    }
    // befagyott patak
    const riv = S.smooth(L0.river),
      rc = [];
    for (let s = 0; s < riv.len; s += 0.1) {
      const q = S.at(riv, s, {});
      rc.push([q.x * 100, q.z * 100, q.a]);
    }
    const wob = (k, sd) => 1 + 0.1 * Math.sin(k * 0.18 + sd) + 0.07 * Math.sin(k * 0.42) + 0.03 * Math.sin(k * 0.9 + sd * 2),
      ed = (w, sd) => rc.map((v, k) => [v[0] - Math.sin(v[2]) * w * wob(k, sd) * sd, v[1] + Math.cos(v[2]) * w * wob(k, sd) * sd]),
      rb = (w, col, dx, al) =>
        ribbon(
          c,
          ed(w, -1).map(v => [v[0] + (dx || 0), v[1]]),
          ed(w, 1).map(v => [v[0] + (dx || 0), v[1]]),
          col,
          al
        );
    for (let i = 5; i > 0; i--) rb(82 + i * 6, '#6f8fce', 0, 0.12);
    rb(84, '#ffffff');
    rb(76, OUT);
    rb(73, '#5b78b4');
    rb(69, '#87a8dc', 3);
    rb(63, '#b8d2f0', 4);
    rb(56, '#1f5f8c');
    rb(52, '#3f93bc');
    c.save();
    {
      const p = new Path2D(),
        a = ed(47, -1),
        b = ed(47, 1).reverse();
      [...a, ...b].forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1])));
      c.clip(p);
    }
    rb(60, '#8fd3e6');
    for (let w = 40; w > 6; w -= 8) rb(w, '#c4eef4', 3, 0.2);
    rc.forEach((v, i) => {
      for (let k = 0; k < 2; k++) {
        const d = rn(44);
        dab(c, v[0] - Math.sin(v[2]) * d, v[1] + Math.cos(v[2]) * d, 50 + rr() * 40, 10, -0.5 + rn(0.2), ['#a9e2ee', '#6fbdd8', '#e2f8fb', '#8fd3e6'][(i + k) % 4], 0.4);
      }
    });
    for (let i = 5; i < rc.length; i += 8) {
      const v = rc[i],
        x = v[0] + rn(30),
        y = v[1];
      if (i % 3 === 0) {
        // olvadt lék
        F(blob(x, y, 21, 0.55, i), '#f4fdff');
        F(blob(x + 1, y + 2, 17, 0.52, i), '#1f5f8c');
        F(blob(x + 3, y + 5, 12, 0.4, i), '#3f93bc');
        F(E(x - 4, y - 2, 5, 1.6), '#d6f4fb', 0.9);
      } else {
        const d = `M${x - 26} ${y - 8}l16 5l9 -11l15 7l16 -6M${x - 10} ${y - 3}l-4 17l-11 7M${x + 14} ${y - 7}l6 15l14 5`;
        c.save();
        c.translate(1.5, 2);
        L(d, 2.4, '#4f9cbe');
        c.restore();
        L(d, 2, '#ffffff');
      }
    }
    {
      const e = ed(46, -1),
        e2 = ed(46, 1),
        left = e[4][0] < e2[4][0] ? e : e2;
      for (const [w, al] of [
        [34, 0.12],
        [18, 0.18]
      ])
        L(left.map((v, i) => `${i ? 'L' : 'M'}${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(''), w, `rgba(24,58,120,${al})`);
    }
    c.restore();
    for (const sd of [-1, 1]) {
      const e = ed(74, sd);
      for (let i = 2; i < e.length; i++) {
        const [x, y] = e[i];
        if (rr() < 0.5) {
          F(E(x + 3, y + 5, 19, 8), '#7f9cd2', 0.5);
          F(E(x, y, 18, 9), '#f8fbff');
        }
        if (rr() < 0.13) srock(x + rn(6), y + 5, 8 + rr() * 9, i);
        else if (rr() < 0.1) tuft(c, x, y + 6, 17, 5, PINE[1]);
      }
    }
    // út: letaposott, jeges hó
    const { cen, side, fill, runs } = road(c, paths, hw, (x, y) => rc.some(v => Math.hypot(v[0] - x, v[1] - y) < 74)),
      free = room(L0, cen, hw, rc);
    c.globalAlpha = 0.12;
    for (let i = 5; i > 0; i--) fill(12 + i * 7, '#5f7fc0', 3);
    c.globalAlpha = 1;
    fill(13, OUT);
    fill(10, '#5570a8');
    fill(5, '#8f92b4', 2);
    const rp = fill(0, '#8f8aa4', 3);
    c.save();
    c.clip(rp);
    roadPaint(
      c,
      cen,
      side,
      [
        [90, '#9a94ac', 0.6],
        [74, '#a7a1b6', 0.6],
        [56, '#b6b0c1', 0.55],
        [36, '#c7c1cd', 0.5]
      ],
      ['#7f7a98', '#918ca8', '#a5a6c4', '#8a8199'],
      ['#b6b0c1', '#cfcad6', '#a59eb0', '#dcdce8']
    );
    for (const o of cen) {
      for (let i = 10; i < o.length; i += 19) {
        // jégfolt
        const q = o[i],
          d = rn(66),
          x = q.x - q.ty * d,
          y = q.y + q.tx * d,
          a = 20 + rr() * 20;
        if (rr() < 0.35) continue;
        F(blob(x, y + 2, a + 4, 0.42, i), '#6a7cae', 0.55);
        F(blob(x, y, a, 0.4, i), '#b4dcee');
        F(blob(x - 3, y - 2, a * 0.66, 0.34, i), '#e0f6fc', 0.9);
        L(`M${x - a * 0.5} ${y + 2}l${a * 0.4} ${-a * 0.2}M${x - a * 0.1} ${y + 4}l${a * 0.5} ${-a * 0.24}`, 2, '#ffffff');
      }
      for (const d0 of [-34, 30])
        for (let i = 1; i < o.length; i++) {
          const n = nz(i * 0.06, d0 * 0.3);
          if (n < 0.38) continue;
          const q = o[i],
            d = d0 + Math.sin(i * 0.05) * 9;
          at(
            q.x - q.ty * d,
            q.y + q.tx * d,
            () => {
              F('M-6 -7h12v14h-12Z', '#6f6a8c', 0.16 + n * 0.14);
              F('M-4 -7l4 5l-4 9h4l4 -9l-4 -5Z', '#565278', 0.2 + n * 0.22);
              F('M-6 7h12v2.500h-12Z', '#ffffff', 0.6);
            },
            Math.atan2(q.ty, q.tx)
          );
        }
      for (let i = 0; i < o.length; i++) {
        const q = o[i];
        if (rr() < 0.3) {
          const d = rn(92),
            a = 1.6 + rr() * 4;
          F(E(q.x - q.ty * d, q.y + q.tx * d, a * 1.6, a), '#f6fbff', 0.9);
        }
        if (rr() < 0.08) {
          const d = (rr() < 0.5 ? -1 : 1) * (70 + rr() * 22);
          srock(q.x - q.ty * d, q.y + q.tx * d, 5 + rr() * 7, i);
        }
      }
    }
    roadShade(c, runs, '38,48,120', 1);
    c.restore();
    for (const [r, sg] of runs) {
      bank(c, r, sg, SBANK);
      // jégcsapok a hófal peremén
      r.forEach((v, i) => {
        const u = Math.max(0, -v.ny * sg);
        if (u < 0.45 || i % 2 || rr() < 0.42) return;
        const x = v.x + v.nx * sg * 9,
          y = v.y + v.ny * sg * 9 + 9 * u - 15 * u + 2,
          h = 9 + rr() * 13;
        F(`M${x - 4.5} ${y}h9L${x} ${y + h + 2}Z`, '#3d4a78');
        F(`M${x - 3} ${y}h6L${x} ${y + h}Z`, '#d9f1fb');
        F(`M${x - 2.4} ${y}h2l1 ${h * 0.7}Z`, '#ffffff');
      });
    }
    // a hófalak végét (útelágazás, patak) buckák és kövek takarják
    for (const [r, sg] of runs)
      for (const [v, w] of [
        [r[0], r[Math.min(6, r.length - 1)]],
        [r[r.length - 1], r[Math.max(0, r.length - 7)]]
      ]) {
        if (Math.abs(v.x) > W / 2 - 60 || Math.abs(v.y) > H / 2 - 40) continue;
        const x = v.x + v.nx * sg * 20 + (w.x - v.x) * 0.35,
          y = v.y + v.ny * sg * 20 + (w.y - v.y) * 0.35 + 6;
        F(E(x + 5, y + 7, 52, 19), '#7f9cd2', 0.55);
        F(E(x, y + 1, 50, 19), '#c3d5ef');
        F(E(x - 3, y - 2, 46, 16), '#e9f1fb');
        F(E(x - 9, y - 5, 34, 10), '#ffffff');
        srock(x + 30, y + 15, 12, Math.abs(v.x | 0));
        tuft(c, x - 34, y + 15, 18, 5, PINE[1]);
      }
    // híd
    const bridges = [];
    cen.forEach(o => {
      let b = { d: 1e9 };
      for (const q of o)
        for (const v of rc) {
          const d = Math.hypot(q.x - v[0], q.y - v[1]);
          if (d < b.d) b = { d, x: q.x, y: q.y, a: Math.atan2(q.ty, q.tx) };
        }
      if (b.d < 40 && !bridges.some(q => Math.hypot(q.x - b.x, q.y - b.y) < 60)) bridges.push(b);
    });
    for (const b of bridges) {
      bridge(c, b, ['#1f4f86', '#8fd3e6', '#3f7fae']);
      at(
        b.x,
        b.y,
        () => {
          for (let i = 0; i < 15; i++) F(blob(rn(92), rn(74), 9 + rr() * 17, 0.5, i), '#f4f9ff', 0.72);
          for (const y of [-100, 86])
            for (let x = -112; x < 116; x += 26) {
              F(E(x + 2, y + 1, 17, 7), '#8fabd8');
              F(E(x, y - 2, 17, 7), '#ffffff');
            }
        },
        b.a
      );
    }
    for (const [fx, fz, a] of L0.cliffs || []) {
      const x = fx * 100,
        y = fz * 100,
        w = a * 100;
      butte(x + w * 0.42, y - 12, w * 0.58, 62, a, SMESA);
      butte(x - w * 0.24, y + 4, w * 0.74, 84, a + 3, SMESA);
    }
    // apróságok: kövek hósapkával, száraz fű, lábnyomok, csillanás
    const dt = [];
    for (let i = 0; i < 820; i++) {
      const x = rn(W / 2),
        y = rn(H / 2);
      if (free(x, y, 26)) dt.push([x, y, i]);
    }
    dt.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of dt) {
      const k = i % 10;
      if (k < 2) {
        F(E(x + 4, y + 1, 12, 3.4), ICE, 0.2);
        tuft(c, x, y, 12 + rr() * 11, 5, PINE[k], rn(0.25));
        F(E(x, y + 1, 9, 3), '#ffffff');
      } else if (k < 4) srock(x, y, 5 + rr() * rr() * 11, i);
      else if (k < 6) {
        const a = 15 + rr() * 22;
        F(E(x + a * 0.2, y + a * 0.16, a, a * 0.34), '#88a4da', 0.42);
        F(E(x, y, a, a * 0.33), '#f9fcff');
      } else if (k === 6 && i % 3 === 0) {
        const s = i % 2 ? 1 : -1;
        for (let n = 0; n < 9; n++) {
          const a = x + n * 15 * s,
            b = y + (n % 2) * 9 + n * 3;
          if (!free(a, b, 10)) break;
          F(E(a, b, 4.6, 3), '#7f9cd2', 0.75);
          F(E(a, b + 2.6, 4.2, 1.3), '#ffffff', 0.9);
        }
      } else if (k === 7) {
        const s = 3 + rr() * 4;
        F(`M${x} ${y - s * 2}Q${x} ${y} ${x + s * 2} ${y}Q${x} ${y} ${x} ${y + s * 2}Q${x} ${y} ${x - s * 2} ${y}Q${x} ${y} ${x} ${y - s * 2}Z`, '#ffffff');
      } else if (k === 8 && i % 4 === 0) {
        L(`M${x - 14} ${y}l22 -7M${x - 3} ${y - 3}l3 -9`, 5, OUT);
        L(`M${x - 14} ${y}l22 -7M${x - 3} ${y - 3}l3 -9`, 2.6, '#8a6a52');
        F(E(x - 2, y - 5, 7, 2), '#ffffff');
      }
    }
    light(c, W, H, '255,232,190', '40,44,124', '30,38,96');
    return { free, bridges: bridges.map(b => [b.x / 100, b.y / 100]) };
  }
  const SMESA = {
    cl: ['#c3cbe0', '#a3acc8', '#8b94b4', '#6f789c', '#515a80'],
    sd: { lit: '#ffffff' }
  };
  over(MAP.TREES, 'spine', snow, i => {
    F(E(12, 4, 42, 12), ICE, 0.34);
    O('M-8 4V-22H8V4Q0 8 -8 4Z', '#7d5a48', { x: 5, y: 2 });
    const c0 = ['#3b7b74', '#2f6c70', '#478a78'][i % 3];
    for (const [y, w, h] of [
      [-12, 45, 44],
      [-37, 37, 42],
      [-62, 28, 40],
      [-86, 18, 34]
    ]) {
      const n = 7;
      let d = `M0 ${y - h}Q${w * 0.45} ${y - h * 0.42} ${w} ${y - 1}`;
      for (let k = 1; k <= n; k++) {
        const x = w - (k / n) * 2 * w;
        d += `L${x + w / n} ${y + (k % 2 ? 8 : 3)}L${x} ${y - 4}`;
      }
      O(d + `Q${-w * 0.45} ${y - h * 0.42} 0 ${y - h}Z`, c0, { x: 9, y: 7, h: 0 });
      for (let k = 0; k < 6; k++) {
        const x = (H2(k, w) * 2 - 1) * w * 0.7;
        L(`M${x} ${y - 11}l${x > 0 ? 4 : -4} 9`, 1.9, x < 0 ? lt(c0, 0.4) : dk(c0, 0.35));
      }
      // hópárna az ágakon
      const s = `M0 ${y - h - 2}Q${w * 0.44} ${y - h * 0.45} ${w * 0.94} ${y - 5}Q${w * 0.78} ${y + 1} ${w * 0.62} ${y - 8}Q${w * 0.46} ${y - 2} ${w * 0.3} ${y - 13}Q${w * 0.1} ${y - 5} ${-w * 0.1} ${y - 14}Q${-w * 0.3} ${y - 3} ${-w * 0.5} ${y - 10}Q${-w * 0.74} ${y + 1} ${-w * 0.94} ${y - 5}Q${-w * 0.44} ${y - h * 0.45} 0 ${y - h - 2}Z`;
      DR.g.save();
      DR.g.translate(1, 3.5);
      F(s, '#22485e', 0.6);
      DR.g.restore();
      F(s, '#c4d6f0');
      DR.g.save();
      DR.g.clip(DR.P(s));
      DR.g.translate(-w * 0.17, -3);
      F(s, '#fbfdff');
      DR.g.restore();
    }
    F(E(-14, 6, 18, 6), '#ffffff');
    F(E(12, 8, 15, 5), '#dbe7f7');
  });
  over(MAP.TREES, 'mound', snow, i => {
    F(E(8, 4, 40, 10), ICE, 0.3);
    if (i % 3 === 0) {
      bush(33, 9, ['#8a7a5e', '#b3a27e', '#d6c7a2'], 13, 51 + i);
    }
    const d = 'M-37 5Q-36 -13 -17 -15Q-8 -27 9 -20Q27 -21 35 -4Q40 5 31 7Q0 11 -37 5Z';
    if (i % 3) O(d, '#c9daf2', { w: 2.6, x: 0, y: 0, h: 0, flat: 1, oc: '#5570a8' });
    else F('M-30 6Q-26 -5 -8 -6Q14 -9 28 6Q0 11 -30 6Z', '#e6effa');
    if (i % 3) {
      F('M-34 1Q-32 -12 -16 -13Q-8 -25 8 -18Q18 -18 24 -11Q12 -12 6 -6Q-6 -12 -14 -3Q-26 -6 -34 1Z', '#ffffff');
      F(E(14, 2, 17, 4), '#94b4e0', 0.5);
    }
    if (i % 3 === 1) srock(24, 8, 10, 1);
  });
  over(MAP.TREES, 'srock', snow, i => {
    if (i % 3 !== 1) srock(18, 0, 16, 1);
    srock(-4, 4, 26, i);
    F(E(-22, 7, 15, 5), '#ffffff');
    F(E(16, 9, 13, 4), '#e6effa');
  });
  over(MAP.TREES, 'peak', snow, i => {
    // sziklás csúcsok: napos bal, kék jobb oldal, hósapka
    F(E(16, 8, 156, 26), ICE, 0.3);
    const pk = (x, y, w, h, sd) => {
      const t = [x + w * 0.06, y - h],
        l = [x - w, y + 6],
        r = [x + w, y + 6],
        k = [x + w * 0.1, y + 10],
        jl = [x - w * 0.42, y - h * 0.5 - H2(sd, 1) * 14],
        jr = [x + w * 0.5, y - h * 0.52 + H2(sd, 2) * 14],
        z = [x + w * 0.16, y - h * 0.5];
      O(Q(l, jl, t, jr, r, k), '#8f9abc', { w: 4, flat: 1 });
      F(Q(t, jr, r, k, z), '#6472a4');
      F(Q(jl, [x - w * 0.14, y - h * 0.42], [x - w * 0.3, y + 8], l), '#aab4d0');
      F(Q(z, [x + w * 0.42, y - h * 0.2], [x + w * 0.3, y + 8], k), '#56639a');
      for (let q = 0; q < 5; q++) {
        const a = x - w * 0.6 + H2(q, sd) * w * 1.2,
          b = y - h * (0.08 + H2(q, sd + 3) * 0.3);
        L(`M${a} ${b}l${5 + q} 8l-4 9`, 2.4, a > x ? '#434e82' : '#6a7698');
      }
      const s = [t, [x + w * 0.29, y - h * 0.76], [x + w * 0.42, y - h * 0.5], [x + w * 0.27, y - h * 0.57], [x + w * 0.2, y - h * 0.38], [x + w * 0.07, y - h * 0.58], [x - w * 0.08, y - h * 0.36], [x - w * 0.18, y - h * 0.55], [x - w * 0.36, y - h * 0.36], jl];
      F(Q(...s), '#fdfeff');
      F(Q(t, s[1], s[2], s[3], s[4], [x + w * 0.07, y - h * 0.58]), '#b4cbee');
    };
    if (i % 2) {
      pk(-74, 0, 74, 108, 1);
      pk(76, 2, 70, 96, 2);
      pk(0, 6, 84, 156, 3);
    } else {
      pk(68, 0, 78, 126, 4);
      pk(-84, 4, 66, 88, 5);
      pk(-14, 6, 78, 146, 6);
    }
    O('M-150 16Q-122 -10 -86 2Q-50 -14 -14 2Q30 -16 66 2Q110 -10 148 16Q0 34 -150 16Z', '#e2ecf9', { x: 0, y: 6, w: 3, h: 0, oc: '#3d4a78' });
    F('M-138 12Q-118 -4 -86 7Q-50 -8 -14 7Q30 -10 64 7Q100 -4 128 9Q60 14 0 14Q-80 16 -138 12Z', '#ffffff');
  });

  // ---- BEKÖTÉS ----
  const PAINTED = { 3: ruins, 4: airport, 5: fortress },
    prev = MAP.ground;
  MAP.ground = function (c, L0, T, paths, K) {
    const f = G2.on && PAINTED[L0.id];
    if (!f) return prev(c, L0, T, paths, K);
    DR.use(c);
    c.save();
    c.scale(K / 100, K / 100);
    c.translate(L0.w * 100, L0.h * 100);
    c.lineCap = c.lineJoin = 'round';
    c.imageSmoothingQuality = 'high';
    const r = f(c, L0, T, paths, K);
    c.restore();
    return r;
  };
})();
