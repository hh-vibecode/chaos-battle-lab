// 👁️🔺 (anh 23/12) Trận "Battle Cat vs Crazy Dave Cat" — 2 LẦN GLITCH 0.5s nhá hàng Crazed Battle Cat (kịch bản riêng cho 1 video, KHÔNG đổi game):
//   giây 6: Battle Cat đứng ở 1 sàn khác (Upside Down × Gravity Falls), tay Bill Cipher thò ra từ cổng · giây 16: Crazed Battle Cat + 5 quân Crazed.
//   Trận đứng hình đúng 0.5s rồi chạy tiếp ở nguyên chỗ cũ. Vẽ KHÔNG dùng Math.random (lệch seed). Dò + quay cùng --inject này, cùng --arena.
(() => {
  const AT = [6, 16], D = 0.5, IN = 0.085, OUT = 0.085;
  const mk = s => { const im = new Image(); im.src = 'tools/x/lab/' + s; return im; }, BG = mk('ud-bg.webp'), FL = mk('ud-floor.webp');
  window.__loading = true; Promise.resolve(window.ASSETS && ASSETS.loadChar ? ASSETS.loadChar('crazedbattlecat') : 0).then(() => { window.__loading = false; }, () => { window.__loading = false; });
  try { const a = new Audio('tools/x/lab/ud-glitch.mp3'); a.preload = 'auto'; AUDIO_SAMPLES.ud_glitch = a; } catch (e) {}
  const CAT = new Image(); CAT.src = 'assets/avatars/crazedbattlecat/avatarUrl.webp';
  const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, did = {}, E = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3);
  const now = () => { for (let i = 0; i < AT.length; i++) { const t = __vt - AT[i]; if (t >= 0 && t < D) return { i, t }; } return null; };
  const alive = () => fighters.filter(f => !f.dead).length > 1;
  function logic() { const q = now(); if (!q || !(did[q.i] || alive())) return; if (!did[q.i]) { did[q.i] = __vt; playSample('ud_glitch', 1); } battleFreezeTimer = Math.max(battleFreezeTimer, 2); }

  let A = null, B = null; const cv = (o, w, h) => { if (!o || o.width !== w || o.height !== h) { o = document.createElement('canvas'); o.width = w; o.height = h; } return o; };
  const fit = (g, im, x, y, w, h) => { const r = Math.max(w / im.width, h / im.height), W2 = im.width * r, H2 = im.height * r; g.drawImage(im, x + (w - W2) / 2, y + (h - H2) / 2, W2, H2); };
  const shadow = (g, x, y, r) => { g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.ellipse(x, y, r, r * 0.22, 0, 0, 7); g.fill(); };
  // 1 quân: chân đặt đúng (x, y), s = cỡ quân
  function unit(g, k, x, y, s, t, fl) { const a = CBC_ART.units[k][0], im = a.wi; if (!im || !im.naturalWidth) return; const n = a.wc, w0 = im.naturalWidth / n, h0 = im.naturalHeight / Math.ceil(a.wn / n), i = Math.floor(t * 24) % a.wn, h = s * a.h, w = h * w0 / h0;
    shadow(g, x, y, s * 1.05); g.save(); g.translate(x, y); if (fl) g.scale(-1, 1); g.drawImage(im, (i % n) * w0, Math.floor(i / n) * h0, w0, h0, -w / 2, -h, w, h); g.restore(); }
  // khung cảnh bên kia (cw × ch)
  function scene(g, cw, ch, q) { const t = q.t, z = 1.03 + 0.09 * t / D;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#190005'; g.fillRect(0, 0, cw, ch);
    g.save(); g.translate(cw / 2, ch * 0.55); g.scale(z, z); g.translate(-cw / 2, -ch * 0.55);
    fit(g, BG, 0, 0, cw, ch);
    // sàn khác: cùng chỗ sàn trận, nằm nghiêng theo phối cảnh nhẹ (vẽ từng dải ngang)
    const fy0 = ch * 0.45, fy1 = ch * 0.86, N = 60; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, w = cw * (0.78 + 0.26 * a); g.drawImage(FL, 0, FL.height * a, FL.width, FL.height / N, (cw - w) / 2, fy0 + (fy1 - fy0) * a, w, (fy1 - fy0) / N + 1.5); }
    if (q.i === 0) { // 🔺 cổng trên trời, tay Bill thò xuống ngay trên đầu Battle Cat
      const P = CBC_PORTAL_IMG, H1 = ch * 0.36, w1 = H1 * P.naturalWidth / P.naturalHeight, px = cw * 0.5, py = ch * 0.235; g.drawImage(P, px - w1 / 2, py - H1 / 2, w1, H1);
      const bc = fighters.find(f => f.type === 'battlecat'), S = bc && bc._lastSprite, by = ch * 0.76, bh = ch * 0.17;
      shadow(g, px, by, bh * 0.62); if (S && S.img) { const w = bh * S.sw / S.sh, dy = Math.sin(t * 60) * cw * 0.002; g.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, px - w / 2 + dy, by - bh, w, bh); }
      const k = E(t / 0.34), hw = ch * 0.031 * (0.35 + 0.65 * k), a = [px + cw * 0.005, py + H1 * 0.10], ex = px - cw * 0.012 + Math.sin(t * 22) * cw * 0.004, ey = a[1] + (by - bh * 1.02 - ch * 0.128 - a[1]) * k, b1 = [a[0] - cw * 0.11 * k, a[1] + (ey - a[1]) * 0.30], b2 = [ex - cw * 0.03 * k, a[1] + (ey - a[1]) * 0.62], Q = [];   // 1 cánh liền chui ra từ lòng cổng (hàm dùng chung với game)
      for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u; Q.push([0, 1].map(j => v * v * v * a[j] + 3 * v * v * u * b1[j] + 3 * v * u * u * b2[j] + u * u * u * [ex, ey][j])); } if (k > 0.02) _cbcArmDraw(g, Q, hw * 0.3, hw, true, H1 * 0.27);
    } else { const s = cw * 0.098;   // 5 quân đứng sau, con chính đứng trước
      unit(g, 'bomb', cw * 0.5, ch * 0.535, s * 0.95, t); unit(g, 'spit', cw * 0.79, ch * 0.625, s * 1.05, t); unit(g, 'slam', cw * 0.21, ch * 0.625, s * 1.05, t, 1);
      unit(g, 'block', cw * 0.17, ch * 0.79, s * 0.95, t, 1); unit(g, 'rush', cw * 0.83, ch * 0.79, s * 0.95, t);
      const h = ch * 0.21, w = h * CAT.naturalWidth / CAT.naturalHeight; shadow(g, cw / 2, ch * 0.795, w * 0.5); g.drawImage(CAT, cw / 2 - w / 2, ch * 0.797 - h, w, h); }
    g.restore();
    // tro bay kiểu Upside Down
    for (let i = 0; i < 70; i++) { const sp = 0.03 + 0.09 * hs(i), x = (hs(i * 3.1) + t * 0.05 * (hs(i + 5) - 0.3)) * cw, y = ((hs(i * 7.7) + t * sp) % 1) * ch, r = cw * (0.0016 + 0.0042 * hs(i + 40)); g.fillStyle = `rgba(255,${190 + 50 * hs(i + 9) | 0},${180 + 60 * hs(i + 3) | 0},${0.35 + 0.5 * hs(i + 70)})`; g.beginPath(); g.ellipse(x, y, r * 1.7, r, hs(i) * 3 + t * 4, 0, 7); g.fill(); }
    if ((t > 0.16 && t < 0.2) || (t > 0.24 && t < 0.26)) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,40,30,0.22)'; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; }   // chớp đỏ trong mây
    const v = g.createRadialGradient(cw / 2, ch * 0.55, cw * 0.45, cw / 2, ch * 0.55, ch * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = v; g.fillRect(0, 0, cw, ch); }
  function draw() { const q = now(); if (!q || !did[q.i] || !BG.naturalWidth || !FL.naturalWidth) return;
    const c = ctx.canvas, cw = c.width, ch = c.height, t = q.t, fr = Math.floor(t * 30), edge = t < IN ? 1 - t / IN : t > D - OUT ? (t - D + OUT) / OUT : 0;
    A = cv(A, cw, ch); B = cv(B, cw, ch); const a = A.getContext('2d'), b = B.getContext('2d'); a.globalCompositeOperation = 'copy'; a.drawImage(c, 0, 0); scene(b, cw, ch, q);   // A = khung trận, B = bên kia
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(B, 0, 0);
    if (edge > 0) { let y = 0, i = 0; while (y < ch) { const h = ch * (0.012 + 0.07 * hs(fr * 17 + i * 3.7)), r = hs(fr * 5.3 + i * 9.1), dx = (hs(fr * 2.9 + i * 6.1) - 0.5) * cw * 0.34 * (0.3 + edge); ctx.drawImage(r < edge ? A : B, 0, y, cw, h, dx, y, cw, h); if (Math.abs(dx) > 2) ctx.drawImage(r < edge ? A : B, 0, y, cw, h, dx + (dx > 0 ? -cw : cw), y, cw, h); y += h; i++; } }   // 2 thế giới xé dải lẫn nhau
    else for (let i = 0; i < 3; i++) if (hs(fr * 3.3 + i * 8) > 0.45) { const y = hs(fr * 7.1 + i) * ch, h = ch * (0.008 + 0.02 * hs(fr + i)); if (q.i === 0 && y + h > ch * 0.22 && y < ch * 0.61) continue; /* không cắt ngang cánh tay Bill */ ctx.drawImage(B, 0, y, cw, h, (hs(fr + i * 4) - 0.5) * cw * 0.09, y, cw, h); }
    // tách màu: bản đỏ + xanh lệch nhau, mạnh lúc xé, nhẹ ở giữa
    const sp = cw * (0.004 + 0.02 * edge); b.setTransform(1, 0, 0, 1, 0, 0);
    for (const [col, dx] of [['#ff0030', -sp], ['#00d8ff', sp]]) { b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(c, 0, 0); b.globalCompositeOperation = 'multiply'; b.fillStyle = col; b.fillRect(0, 0, cw, ch); b.globalCompositeOperation = 'source-over'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.34 * edge; ctx.drawImage(B, dx, 0); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,0.13)'; const lh = Math.max(3, ch / 320); for (let y = 0; y < ch; y += lh * 2) ctx.fillRect(0, y, cw, lh);   // dòng quét
    ctx.restore(); }
  const oL = window._cmDrawUnder; window._cmDrawUnder = function () { try { logic(); } catch (e) {} return oL.apply(this, arguments); };
  const oD = window._nlScreenPost; window._nlScreenPost = function () { const r = oD.apply(this, arguments); try { draw(); } catch (e) { window.__glErr = e.message; } return r; };
  window.__director = () => 'glitch ' + AT.map((_, i) => did[i] ? did[i].toFixed(2) : '-').join(' / ') + (window.__glErr ? ' LỖI ' + __glErr : '') + ' | ' + fighters.map(f => f.type + ' ' + Math.max(0, Math.round(f.hp))).join(' / ');
})();
