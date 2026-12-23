(async () => {
  const R = (a, b, n) => Array.from({ length: n }, (_, i) => Math.round(a + (b - a) * i / (n - 1)));
  const L = [ // tên, id, dạng, cao thân px, vh = cao thân / cỡ quân, khung đánh, hit, phần
    ['TANK', 92, 0, 300, 2.5, [0,2,4,6,7,8,9,10,11,12,13,15], 5, null], ['TANK_2', 92, 2, 300, 2.6, [0,2,4,6,7,8,9,10,11,12,13,15], 5, null],
    ['COW', 95, 0, 300, 2.5, [0,1,2,3,4,5,6,7,8,9], 6, null], ['COW_2', 95, 2, 340, 3.0, [0,1,2,3,4,5,6,7,8,9], 6, null],
    ['UFO', 96, 1, 300, 2.1, [0,3,6,9,12,15,18,22,28,34,40], 5, 'b'], ['UFO_2', 96, 2, 360, 2.9, [0,3,6,9,12,15,18,22,28,34,40], 5, 'b'],
    ['DRAGON', 98, 1, 400, 2.75, [0,2,4,6,8,9,11,13,15,17,19,22,25,28], 5, 'b'], ['DRAGON_2', 98, 2, 400, 2.9, [0,2,4,6,8,9,11,13,15,17,19,22,25,28], 5, 'b'],
    ['TITAN', 99, 0, 460, 2.6, [0,12,25,31,37,43,46,49,52,55,58,62,66,70,75,80], 7, null], ['TITAN_2', 99, 2, 460, 2.7, [0,12,25,31,37,43,46,49,52,55,58,62,66,70,75,80], 7, null] ];
  const FX = [['BOOM', 96, 1, R(17, 37, 16), 2.4], ['BOOM_2', 96, 2, R(19, 39, 16), 2.2], ['FIRE', 98, 1, R(9, 24, 16), 2.4], ['FIRE_2', 98, 2, R(9, 24, 16), 2.4]];
  const bb = async (id, f, mode, ts, z, N, ox, oy, only) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const t of ts) { const q = await frame(id, f, mode, t, N, z, ox, oy, only), d = q.getContext('2d').getImageData(0, 0, N, N).data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 28) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return [x0 - ox, y0 - oy, x1 - ox, y1 - oy].map(v => v / z); };
  const out = [], meta = {}; const sheet = async (n, id, f, mode, ts, z, box, only) => { const cw = Math.ceil((box[2] - box[0]) * z), ch = Math.ceil((box[3] - box[1]) * z), cols = Math.min(ts.length, 8), c = document.createElement('canvas'); c.width = cw * cols; c.height = ch * Math.ceil(ts.length / cols); const g = c.getContext('2d'), N = Math.max(cw, ch) + 4;
    for (let i = 0; i < ts.length; i++) { const q = await frame(id, f, mode, ts[i], N, z, -box[0] * z, -box[1] * z, only); g.drawImage(q, 0, 0, cw, ch, (i % 8) * cw, Math.floor(i / 8) * ch, cw, ch); } out.push([n + '.webp', c.toDataURL('image/webp', 0.9)]); return { n: ts.length, c: cols, cw, ch }; };
  for (const [n, id, f, px, vh, at, hit, only] of L) { const len = (await open1(id, f)).len[0], wn = Math.min(12, len), wt = Array.from({ length: wn }, (_, i) => Math.round(i * len / wn)), W0 = await bb(id, f, 0, wt, 1, 700, 350, 500, only), A0 = await bb(id, f, 2, at, 1, 900, 500, 650, only);
    const bh = Math.max(W0[3], 0) - W0[1], hh = W0[3] - W0[1], z = px / hh, cx = (W0[0] + W0[2]) / 2, pad = bh * 0.05, sym = B => { const h = Math.max(cx - B[0], B[2] - cx) + 3; return [cx - h, B[1] - 3, cx + h, Math.max(pad, B[3] + 2)]; }, wb = sym(W0), ab = sym(A0); ab[3] = wb[3] = Math.max(ab[3], wb[3]);
    const w = await sheet(n + '_W', id, f, 0, wt, z, wb, only), a = await sheet(n + '_A', id, f, 2, at, z, ab, only), q = vh / hh;
    meta[n] = { walk: n + '_W', wn: w.n, wc: w.c, atk: n + '_A', an: a.n, ac: a.c, hit, h: +((wb[3] - wb[1]) * q).toFixed(3), ah: +((ab[3] - ab[1]) * q).toFixed(3), ft: +(1 + wb[3] * q).toFixed(3), vis: +(-W0[1] * q).toFixed(3), w: [w.cw, w.ch], a: [a.cw, a.ch] }; }
  for (const [n, id, f, ts, z] of FX) { const B = await bb(id, f, 2, ts, 1, 900, 700, 650, 'f'), s = await sheet(n, id, f, 2, ts, z, B, 'f'); meta[n] = { n: s.n, c: s.c, cell: [s.cw, s.ch], box: B.map(v => +v.toFixed(1)) }; }
  console.log(JSON.stringify(meta)); return out; })()
