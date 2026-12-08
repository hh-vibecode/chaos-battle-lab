// 🌀 (anh 08/12) Trận "Normal Larry vs Wet Cat" — MỞ ĐẦU ĐẶC BIỆT (kịch bản riêng cho 1 video, KHÔNG đổi game):
//   Quay với --a evillarry --b wetcat. 0–5s Evil Larry vs Wet Cat đánh bình thường → giây 5 trận ĐỨNG HÌNH, 1 CỔNG KHÔNG GIAN mở cạnh Evil Larry,
//   1 TAY MÈO ĐEN đáng yêu (tools/x/lab/larry-paw.webp, GPT vẽ phông xanh) thò ra tóm Evil Larry kéo vào cổng → cổng đóng → NHIỄU TV 1 phát
//   → trận bắt đầu LẠI từ đầu: Normal Larry vs Wet Cat, chạy tự nhiên (chỉ lọc seed Larry thắng).
//   Dò:   node tools/x/sim.js evillarry --vs wetcat --n 10 --inject tools/x/lab/larry-portal.js --extra "__director()"
//   Quay: render-match --a evillarry --b wetcat --inject tools/x/lab/larry-portal.js (cùng seed, cùng --arena)
//   ⚠️ Vẽ KHÔNG dùng Math.random (đã gieo theo seed — dùng là lệch trận giữa lúc dò và lúc quay).
(() => {
  const T0 = 5.0, tReach = T0 + 0.45, tGrab = tReach + 0.42, tPull = tGrab + 0.18, tClose = tPull + 0.6, tEnd = tClose + 0.32, tRestart = tEnd + 0.14, tStatEnd = tEnd + 0.42;
  const paw = new Image(); paw.src = 'tools/x/lab/larry-paw.webp';
  const PAW_CX = 0.84, PAW_CY = 0.62;   // tâm bàn chân trong ảnh (tỉ lệ) — ảnh tay ÚP (anh 08/12: đệm phải úp xuống), nhìn ngang
  window.__loading = true;   // nạp sẵn Normal Larry (máy quay chờ, không chạy khung nào tới khi xong)
  Promise.resolve(window.ASSETS && ASSETS.loadChar ? ASSETS.loadChar('normallarry') : 0).then(() => { window.__loading = false; }, () => { window.__loading = false; });
  const log = window.__lpLog = { restart: null };
  let C = null, restarted = false;
  const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const E = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), Cl = k => k < 0 ? 0 : k > 1 ? 1 : k;
  const idx = k => roster.findIndex(c => c.charKey === k);

  // ── LOGIC (mọi khung, kể cả lúc tắt vẽ khi dò seed) ──
  function logic() {
    if (restarted) return; const t = __vt;
    if (!C) { if (t < T0) return; const e = fighters.find(f => f.type === 'evillarry' && !f.dead), o = fighters.find(f => f.type !== 'evillarry'); if (!e) return;
      const R = e.size * 1.25, d = e.size * 2.4, mg = R * 1.3, inX = x => x >= mg && x <= W - mg;
      const away = o ? (e.x < o.x ? -1 : 1) : (e.x < W / 2 ? -1 : 1);   // ưu tiên phía XA đối thủ; sát tường thì sang phía kia
      const sd = inX(e.x + away * d) ? away : -away;
      C = { e, R, px: Math.max(mg, Math.min(W - mg, e.x + sd * d)), py: Math.max(R * 1.5, Math.min(H - R * 1.5, e.y - e.size * 0.15)), spr: null, ex: e.x, ey: e.y, snd: {} };
      playSample('ep3_dark', 0.8); }
    if (t < tStatEnd) { battleFreezeTimer = Math.max(battleFreezeTimer, 2); for (const f of fighters) { f.vx = 0; f.vy = 0; } }
    const once = (k, fn) => { if (!C.snd[k]) { C.snd[k] = 1; fn(); } };
    if (t >= tReach) once('reach', () => playSample('se_whoosh_fast', 0.6));
    if (t >= tGrab) once('grab', () => { playSample('se_impact_stop', 0.7); addShake(4, 8); const e = C.e; C.spr = e._lastSprite ? { ...e._lastSprite } : null; C.ex = e.x; C.ey = e.y; C.eSize = e.size; e._bcGone = true; });   // ẩn tại chỗ (cờ ẩn có sẵn của game) — KHÔNG dời đi xa, máy quay bám theo sẽ lia mất sân
    if (t >= tPull) once('pull', () => playSample('se_whoosh_fast', 0.8));
    if (t >= tClose) once('close', () => playSample('se_teleport', 0.8));
    if (t >= tEnd) once('static', () => playSample('ltv_static', 0.8, 0.45));
    if (t >= tRestart) { restarted = true; log.restart = t.toFixed(2);
      setTimeout(() => { const keep = () => { if (fighters.length < 2) requestAnimationFrame(keep); }; requestAnimationFrame(keep);   // giữ vòng lặp sống lúc đổi trận (máy quay không tưởng hết trận)
        picks = [idx('normallarry'), idx('wetcat')]; window.__loading = true; startGame('instant');
        (async () => { for (let i = 0; i < 20000 && fighters.length < 2; i++) await new Promise(r => { const mc = new MessageChannel(); mc.port1.onmessage = () => r(); mc.port2.postMessage(0); }); window.__loading = false; })();   // máy quay / dò seed CHỜ ảnh trận mới nạp xong (đồng hồ ảo chạy nhanh hơn mạng)
      }, 0); }
  }
  // ── VẼ ──
  // 🌌 VẾT NỨT KHÔNG GIAN (anh 08/12: "cho cổng dạng vết nứt không gian, đẹp vào"): rãnh nứt răng cưa dọc, toác dần ra; trong là khoảng không tối có sao,
  //    viền tím → trắng phát sáng, vài vết nứt nhánh toả ra. Hình theo băm cố định (không Math.random).
  function crackPts(k) { const { px, py, R } = C, N = 10, Lc = R * 2.6, Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) { const q = i / N, y = py - Lc / 2 + Lc * q, cx = px + (i === 0 || i === N ? 0 : (hs(i * 3.7 + 11) - 0.5) * R * 0.42),
        w = R * 0.62 * k * Math.pow(Math.sin(Math.PI * q), 0.75) * (0.65 + 0.7 * hs(i * 5.1 + 3));
      Lp.push([cx - w * (0.8 + 0.4 * hs(i + 21)), y + (hs(i + 41) - 0.5) * R * 0.12]); Rp.push([cx + w * (0.8 + 0.4 * hs(i + 61)), y + (hs(i + 81) - 0.5) * R * 0.12]); }
    return Lp.concat(Rp.reverse()); }
  const pathPts = P => { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  function portal(k, t) { if (k <= 0.01) return; const { px, py, R } = C, P = crackPts(k), Lc = R * 2.6;
    ctx.save();
    // vết nứt nhánh toả ra trên "mặt không gian" (dài dần theo độ toác)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let j = 0; j < 7; j++) { const q = 0.12 + 0.76 * hs(j * 9.3 + 2), sd = j % 2 ? 1 : -1, y0 = py - Lc / 2 + Lc * q, x0 = px + sd * R * 0.25 * k, L = R * (0.5 + 0.9 * hs(j * 4.1 + 7)) * Math.min(1, k * 1.4), a = sd > 0 ? (hs(j + 33) - 0.5) * 1.4 : Math.PI + (hs(j + 33) - 0.5) * 1.4;
      ctx.beginPath(); ctx.moveTo(x0, y0); let x = x0, y = y0; for (let s2 = 1; s2 <= 3; s2++) { const aa = a + (hs(j * 7 + s2) - 0.5) * 0.9; x += Math.cos(aa) * L / 3; y += Math.sin(aa) * L / 3; ctx.lineTo(x, y); }
      ctx.strokeStyle = `rgba(190,120,255,${0.45 * k})`; ctx.lineWidth = Math.max(2, R * 0.07); ctx.stroke(); ctx.strokeStyle = `rgba(250,235,255,${0.9 * k})`; ctx.lineWidth = Math.max(1, R * 0.022); ctx.stroke(); }
    // lòng vết nứt: khoảng không tối + sao
    ctx.save(); pathPts(P); ctx.clip(); const g = ctx.createRadialGradient(px, py, 0, px, py, Lc / 2); g.addColorStop(0, '#12032a'); g.addColorStop(0.6, '#07010f'); g.addColorStop(1, '#2a0b4a');
    ctx.fillStyle = g; ctx.fillRect(px - R * 2, py - Lc, R * 4, Lc * 2);
    for (let j = 0; j < 26; j++) { const sx = px + (hs(j * 2.3) - 0.5) * R * 1.3, sy = py + (hs(j * 5.9 + 1) - 0.5) * Lc, tw = 0.5 + 0.5 * Math.sin(t * 9 + j * 1.7), r = Math.max(0.8, R * 0.025 * (0.6 + hs(j + 90)));
      ctx.fillStyle = `rgba(${j % 3 ? 255 : 200},${j % 3 ? 245 : 170},255,${0.85 * tw})`; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    // viền phát sáng: quầng tím rộng → viền tím sáng → chỉ trắng
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, col] of [[R * 0.26, `rgba(150,70,255,${0.28 * k})`], [R * 0.1, `rgba(200,130,255,${0.7 * k})`], [Math.max(1.5, R * 0.03), `rgba(255,250,255,${0.95 * k})`]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; pathPts(P); ctx.stroke(); }
    ctx.restore(); }
  function outsidePortal(k) { const B = Math.max(W, H) * 4; ctx.beginPath(); ctx.rect(-B, -B, B * 2 + W, B * 2 + H); crackPts(Math.max(k, 0.05)).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip('evenodd'); }
  function draw() {
    const t = __vt;
    if (C && !restarted || (C && t < tStatEnd)) {
      if (t < tEnd && !restarted) {
        const kOpen = t < tReach ? E((t - T0) / (tReach - T0)) : t < tClose ? 1 : 1 - E((t - tClose) / (tEnd - tClose)), tt = t - T0;
        portal(kOpen, tt);
        // tay mèo: gốc trong cổng, bàn chân vươn tới đúng chỗ Evil Larry (đuôi tay bị cổng che → như thò ra từ cổng)
        let ext = 0, sq = 0; if (t < tReach) ext = 0; else if (t < tGrab) { const k = (t - tReach) / (tGrab - tReach); ext = 1 - Math.pow(1 - k, 3) * (1 + 0.6 * k); } else if (t < tPull) { ext = 1; sq = Math.sin(Cl((t - tGrab) / (tPull - tGrab)) * Math.PI) * 0.1; } else ext = 1 - E((t - tPull) / (tClose - tPull));
        const tx = C.ex, ty = C.ey - (C.eSize || C.e.size) * 0.45, ang = Math.atan2(ty - C.py, tx - C.px), dist = Math.hypot(tx - C.px, ty - C.py);
        if (ext > 0.01 && paw.complete && paw.naturalWidth) {
          const ph = (C.eSize || C.e.size) * 2.0, s = ph / paw.naturalHeight, pw = paw.naturalWidth * s, reach = ext * dist;   // bàn chân to ~1.35 thân Larry
          ctx.save();
          ctx.translate(C.px, C.py); ctx.rotate(ang); { const B = Math.max(W, H) * 4; ctx.beginPath(); ctx.rect(0, -B, B, B * 2); ctx.clip(); }   // chỉ nửa phía TRƯỚC cổng (gốc tay nằm trong cổng, không lòi ra sau)
          ctx.translate(reach, 0);
          // Evil Larry bị tóm: vẽ TRƯỚC (bàn chân đè lên như đang nắm), nhỏ dần + lắc nhẹ khi bị kéo vào cổng
          if (t >= tGrab && C.spr && C.spr.img) { const L = C.spr, k = t < tPull ? 0 : (t - tPull) / (tClose - tPull), sc = 1 - 0.55 * E(k), img = L.img._noMask ? L.img : (window._stickerMask ? _stickerMask(L.img) : L.img);
            ctx.save(); ctx.rotate(-ang + Math.sin(tt * 30) * 0.08 * (1 - k)); ctx.translate(0, (C.eSize || C.e.size) * 0.4 * sc); ctx.scale(sc, sc); if (L.fl || L.flip) ctx.scale(-1, 1);
            try { ctx.drawImage(img, L.sx, L.sy, L.sw, L.sh, -L.dw / 2, -L.dh / 2, L.dw, L.dh); } catch (e) {} ctx.restore(); }
          ctx.scale(1 + sq, (1 - sq * 0.6) * (Math.cos(ang) < 0 ? -1 : 1)); ctx.drawImage(paw, -pw * PAW_CX, -ph * PAW_CY, pw, ph);   // vươn sang TRÁI: lật gương (không lộn ngược)
          ctx.restore(); }
        // 🕳️ CHIỀU SÂU: phần tay / Larry còn nằm TRONG lòng vết nứt chìm dần vào bóng tối về phía tâm → tay như chui ra từ trong cổng (không viền nào đè lên tay)
        if (kOpen > 0.02) { const dx = Math.cos(ang), dy = Math.sin(ang), R = C.R; ctx.save(); pathPts(crackPts(kOpen)); ctx.clip();
          const g = ctx.createLinearGradient(C.px - dx * R * 0.15, C.py - dy * R * 0.15, C.px + dx * R * 0.75, C.py + dy * R * 0.75);
          g.addColorStop(0, 'rgba(7,1,15,0.97)'); g.addColorStop(0.55, 'rgba(12,3,26,0.6)'); g.addColorStop(1, 'rgba(12,3,26,0)'); ctx.fillStyle = g; ctx.fillRect(C.px - R * 3, C.py - R * 3, R * 6, R * 6); ctx.restore(); }
      }
      // 📺 NHIỄU TV 1 phát (vắt qua lúc đổi trận) — vạch xám ngẫu nhiên theo băm, không đụng Math.random
      if (t >= tEnd && t < tStatEnd) { const k = (t - tEnd) / (tStatEnd - tEnd), a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3, B = Math.max(W, H) * 2, fr = Math.floor(t * 60), rows = 90, rh = (H + B) / rows;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#101010'; ctx.fillRect(-B / 2, -B / 2, W + B, H + B);
        for (let r = 0; r < rows; r++) { const v = Math.floor(40 + 200 * hs(fr * 13.1 + r * 7.7)); ctx.fillStyle = `rgb(${v},${v},${v})`; const sh = (hs(fr * 3.3 + r) - 0.5) * W * 0.3;
          for (let c = 0; c < 6; c++) { const w = W * (0.05 + 0.25 * hs(fr + r * 1.9 + c * 5.3)); ctx.fillRect(-B / 2 + sh + c * (W + B) / 6, -B / 2 + r * rh, w, rh * (0.6 + 0.4 * hs(r + c + fr))); } }
        ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; const by = H * hs(fr * 0.7); ctx.fillRect(-B / 2, by, W + B, H * 0.025);   // vạch sáng chạy dọc
        ctx.restore(); }
    }
  }
  const oL = window._cmDrawUnder; window._cmDrawUnder = function () { try { logic(); } catch (e) {} return oL.apply(this, arguments); };
  const oD = window._xcDrawOver; window._xcDrawOver = function () { const r = oD.apply(this, arguments); try { draw(); } catch (e) {} return r; };
  window.__director = () => 'đổi trận ' + (log.restart || '-') + ' | ' + fighters.map(f => f.type + ' ' + Math.max(0, Math.round(f.hp))).join(' / ');
})();
