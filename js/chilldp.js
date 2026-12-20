// ⚔️ KÈO ĐỊNH MỆNH: CHILL GUY × DEPRESSED CAT (anh 20/12) — khối CGD_* / _cgd*
// Gặp Chill Guy (1vs1), Depressed đủ 5 nấc thì LUÔN dùng SHINRA TENSEI (js/chibaku.js _dpPickFin). Diễn biến:
//   1. Lúc Depressed hô chiêu, Chill Guy lướt ra đứng CHẮN giữa tâm sóng và 1 mảng sân.
//   2. Sóng sắp chạm → cắt sang KHUNG NỘ ĐEN kiểu Gon (y Final 1 c6: cận mặt đen tuyệt đối, 2 mắt trắng tròn to, lửa trắng chạy dọc mọi nét)
//      phủ kín màn 1.2s (cả trận + sóng đứng yên).
//      Aura bùng CHỈ trong khung cutscene (anh 20/12 tối: "sai aura rồi" — bỏ tường aura + aura quanh thân trên sân).
//   3. Về sân: Chill Guy BẬT 1 MẢNG SÀN dựng đứng lên trước mặt để đỡ (chỗ mảng sàn bị nhấc lộ hố vũ trụ) → sóng Shinra đi qua,
//      mảng sân sau lưng nó KHÔNG tan (không cần thấy rõ cú đỡ), Chill Guy còn đúng 1 MÁU.
//   4. Hết Shinra: 2 con lấy đà rồi LAO VÀO NHAU → va chạm loé trắng → tối màn → hết trận (hoà, bỏ ngỏ — anh chốt).
// Móc vào game.js: _psStart (đánh dấu) · _psTick (đóng băng lúc khung nộ, giữ Chill 1 máu, hết Shinra → va chạm) · _psDrawUnder (sàn còn lại,
//   aura, vòng chắn) · _psDraw (không cắt mảnh / bụi trong vùng được che) · màn hình cuối (_cgdScreen). Đồng hồ: ms theo performance.now như Shinra, va chạm theo tick.
const CGD = { ON: false,   // ⛔ (anh 20/12 tối: "thôi làm trận bình thường, không cần gì kì lạ") TẮT kèo — code giữ lại, bật lại = true + bỏ chú thích dòng chillguy trong _dpPickFin (chibaku.js)
  GUARD: 0.27, MOVE0: 1100, MOVE1: 3500, RAGE: 1200, GROW: 260, LH: 0.2, RB: 1.95, SLAB: 1.5, LIFT: 170, TILT: 55,   // vị trí chắn = tâm + hướng × 27% cạnh ngắn sân · lướt ra 1.1–3.5s · khung nộ 1.2s · tường aura bung 0.26s · nửa bề ngang mảng sàn bật = 20% cạnh ngắn sân · mép trước mảng sàn cách Chill 1.95 size · mảng sàn sâu 1.5 size · bật nghiêng lên trong 170ms tới 55° (dựng thẳng thì màn nhìn chéo chỉ thấy 1 vạch)
  WIND: 26, FLY: 20, HOLD: 14, WHITE: 10, FADE: 40 };   // va chạm (tick): lấy đà · lao vào nhau · (sau chạm) giữ trắng · tối dần
const CGD_IMG = new Image(); CGD_IMG.src = 'assets/avatars/chillguy/avatarUrl.webp';   // ảnh gốc y khung nộ Final 1 (mắt đo trên ảnh này)
const CGD_EYES = [[0.54, 0.18], [0.673, 0.18]];
let cgdClash = null, cgdShield = null;   // cgdShield: vùng sân được che (giữ tới hết trận, kể cả sau khi Shinra xong)
const _cgdH = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const _cgdSS = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function _cgdReset() { cgdClash = null; cgdShield = null; }

// kèo bật khi: Depressed tung Shinra, đúng 1 địch còn sống và là Chill Guy
function _cgdMark(q) { if (!CGD.ON) return; const f = q.f, foes = fighters.filter(o => o.team !== f.team && !o.dead);
  if (foes.length !== 1 || foes[0].type !== 'chillguy') return;
  const c = foes[0], cx = q.cx, cy = q.cy; let dx = c.x - cx, dy = c.y - cy, d = Math.hypot(dx, dy);
  if (d < 8) { dx = cx - f.x; dy = cy - f.y; d = Math.hypot(dx, dy) || 1; }   // Chill đứng ngay tâm → chắn phía đối diện Depressed
  const th = Math.atan2(dy, dx), Dg = Math.min(W, H) * CGD.GUARD;
  q.hitSet.add(c);   // sóng không nghiền Chill Guy
  q.cgd = { c, th, gx: cx + Math.cos(th) * Dg, gy: cy + Math.sin(th) * Dg, x0: c.x, y0: c.y, rb: Dg - c.size * CGD.RB, rage: null, done: false, hpSet: false, last: q.t0 };
  _cgdPrep(); }

// gọi ĐẦU _psTick: true = đang khung nộ (đóng băng cả trận + sóng)
function _cgdPsTick(q, now) { const G = q.cgd; if (!G) return false; const c = G.c;
  if (G.rage && !G.done) { q.t0 += now - G.last; G.last = now; battleFreezeTimer = Math.max(battleFreezeTimer, 3);
    if (now - G.rage >= CGD.RAGE) { G.done = true; G.doneAt = now; cgdShield = { cx: q.cx, cy: q.cy, ux: Math.cos(G.th), uy: Math.sin(G.th), d: G.rb, Lh: Math.min(W, H) * CGD.LH, doneAt: now }; playPrioritySample('chillguy_uppercut', 0.95, 1, 0.8); playSample('kn_boom_low', 0.7, 0.6); addShake(6, 30); }   // 💥 aura BÙNG
    return true; }
  G.last = now; const ms = now - q.t0;
  // 🧍 lướt ra chỗ chắn (trận đang đóng băng → tự đặt vị trí)
  const k = _cgdSS((ms - CGD.MOVE0) / (CGD.MOVE1 - CGD.MOVE0)); c.x = G.x0 + (G.gx - G.x0) * k; c.y = G.y0 + (G.gy - G.y0) * k; c.vx = 0; c.vy = 0;
  c._lastFacingLeft = q.cx < c.x;
  if (!G.rage && q.blast && q.maxR) { const u = Math.min(1, (ms - PS_T.blast) / PS_T.waveDur), R = q.maxR * (1 - Math.pow(1 - u, 1.7));
    if (R >= G.rb - c.size * 0.6) { G.rage = now; G.last = now; G.flip = q.f.x > c.x; playPrioritySample('l2p_riser', 0.7, 1, CGD.RAGE / 1000); return true; } }   // 🖤 sóng sắp chạm → khung nộ
  if (G.done && !G.hpSet && q.R >= G.rb) { G.hpSet = true; c.hp = 1; addShake(5, 24); }   // sóng đập vào vòng chắn: Chill Guy còn đúng 1 máu
  return false; }

// Chill Guy được che: không bị giết lúc sóng kết thúc
function _cgdSpare(q, u) { return !!(q.cgd && q.cgd.c === u); }
// điểm (x,y) nằm trong vùng được che (sau vòng chắn)?
// TƯỜNG aura thẳng, vuông góc hướng sóng, cách tâm Z.d · vùng được che = BÓNG ĐỔ của tường (tâm sóng là nguồn)
function _cgdSafe(x, y) { const Z = cgdShield; if (!Z) return false; const rx = x - Z.cx, ry = y - Z.cy, a = rx * Z.ux + ry * Z.uy; if (a < Z.d) return false;
  const b = -rx * Z.uy + ry * Z.ux; return Math.abs(b) < Z.Lh * _cgdGrow(Z) * a / Z.d; }
function _cgdEnds(Z) { const h = Z.Lh * _cgdGrow(Z), wx = Z.cx + Z.ux * Z.d, wy = Z.cy + Z.uy * Z.d, px = -Z.uy, py = Z.ux; return [wx - px * h, wy - py * h, wx + px * h, wy + py * h, px, py, h]; }
function _cgdGrow(Z) { return Z && Z.doneAt ? 1 : 0; }
// đường viền vùng được che (đa giác: cung vòng chắn → ra xa)
function _cgdSector(Z) { const [x1, y1, x2, y2] = _cgdEnds(Z), k = 60; ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineTo(x2 + (x2 - Z.cx) * k, y2 + (y2 - Z.cy) * k); ctx.lineTo(x1 + (x1 - Z.cx) * k, y1 + (y1 - Z.cy) * k); ctx.closePath(); }
// clip "mọi chỗ TRỪ vùng được che" (gọi trong ctx.save)
function _cgdClipOut() { const Z = cgdShield; if (!Z) return; const C = _fxCoverRect(2);
  ctx.beginPath(); ctx.rect(C[0], C[1], C[2], C[3]); _cgdSector(Z); ctx.clip('evenodd'); }
// sàn bị sóng xoá: hình tròn sóng TRỪ vùng được che
function _cgdWipePath() { ctx.beginPath(); ctx.arc(psWipe.cx, psWipe.cy, psWipe.R, 0, Math.PI * 2);
  if (!cgdShield) return; ctx.clip(); _cgdClipOut(); const C = _fxCoverRect(2); ctx.beginPath(); ctx.rect(C[0], C[1], C[2], C[3]); }

// ───────── VẼ dưới nhân vật: MẢNG SÀN bật dựng lên trước mặt Chill Guy (cắt từ chính mặt sân, chỗ cũ lộ hố vũ trụ)
function _cgdUnder() { const Z = cgdShield; if (!Z) return; const c = (psCine && psCine.cgd && psCine.cgd.c) || (cgdClash && cgdClash.c); const s = c ? c.size : 40;
  const [x1, y1, x2, y2, px, py] = _cgdEnds(Z), D = s * CGD.SLAB, ux = Z.ux, uy = Z.uy;
  const foot = () => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x2 + ux * D, y2 + uy * D); ctx.lineTo(x1 + ux * D, y1 + uy * D); ctx.closePath(); };
  _skyRepaint(foot);   // 🕳️ chỗ mảng sàn bị nhấc lên → hố (trời / vũ trụ lộ ra)
  if (!_floorCache || _floorCache.th !== ARENA_THEME) _floorCache = _floorBuild(); const F = _floorCache;
  const k = _cgdSS((performance.now() - Z.doneAt) / CGD.LIFT), a = CGD.TILT * Math.PI / 180 * k, vx = ux * Math.cos(a), vy = uy * Math.cos(a) - Math.sin(a) * 0.95;   // mép trước làm bản lề, mép sau dựng lên (màn nhìn chéo: cao = lên trên màn)
  const tx1 = x1 + vx * D, ty1 = y1 + vy * D, tx2 = x2 + vx * D, ty2 = y2 + vy * D, th = s * 0.35;
  ctx.save();   // bề dày mảng đá (mặt cắt tối) dưới mép trên
  ctx.beginPath(); ctx.moveTo(tx1, ty1); ctx.lineTo(tx2, ty2); ctx.lineTo(tx2 + ux * th, ty2 + uy * th + th * 0.6); ctx.lineTo(tx1 + ux * th, ty1 + uy * th + th * 0.6); ctx.closePath(); ctx.fillStyle = '#2a2236'; ctx.fill();
  // mặt mảng sàn: chép đúng hoạ tiết sân tại chỗ cũ, biến đổi affine (bản lề ở mép trước) — M = p·pᵀ + v·uᵀ
  const M00 = px * px + vx * ux, M01 = px * py + vx * uy, M10 = py * px + vy * ux, M11 = py * py + vy * uy;
  ctx.save(); ctx.transform(M00, M10, M01, M11, x1 - (M00 * x1 + M01 * y1), y1 - (M10 * x1 + M11 * y1)); foot(); ctx.clip();
  ctx.drawImage(F.c, -F.ML, -F.MT, W + F.ML * 2, H + F.MT + F.MB); ctx.fillStyle = `rgba(20,10,40,${0.12 + 0.18 * k})`; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore();   // dựng lên thì tối đi chút
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(tx2, ty2); ctx.lineTo(tx1, ty1); ctx.closePath(); ctx.strokeStyle = 'rgba(16,8,30,0.85)'; ctx.lineWidth = Math.max(1, s * 0.05); ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore(); }

// ───────── HẾT SHINRA → VA CHẠM (theo tick)
function _cgdClashStart(q) { const G = q.cgd; cgdClash = { c: G.c, d: q.f, t: 0, cx: G.c.x, cy: G.c.y, dx: q.f.x, dy: q.f.y, hit: false };
  playSample('l2p_riser', 0.55, 0.9); }
function _cgdTick() { const K = cgdClash; if (!K) return; K.t++; const c = K.c, d = K.d;
  if (!K.hit) { battleFreezeTimer = Math.max(battleFreezeTimer, 3); d._dpFloat = true;
    const mx = (K.cx + K.dx) / 2, my = (K.cy + K.dy) / 2, wu = Math.min(1, K.t / CGD.WIND), fu = Math.max(0, (K.t - CGD.WIND) / CGD.FLY), e = fu * fu;   // lấy đà (lùi nhẹ, khuỵu) → lao vào nhau nhanh dần
    const back = Math.sin(Math.PI * Math.min(1, wu)) * 0.12 * (1 - fu);
    c.x = K.cx + (mx - K.cx) * e - (mx - K.cx) * back; c.y = K.cy + (my - K.cy) * e - (my - K.cy) * back;
    d.x = K.dx + (mx - K.dx) * e - (mx - K.dx) * back; d.y = K.dy + (my - K.dy) * e - (my - K.dy) * back;
    c.vx = c.vy = d.vx = d.vy = 0; c._lastFacingLeft = d.x < c.x; d._lastFacingLeft = c.x < d.x;
    if (K.t === CGD.WIND) { addShake(3, 10); }
    if (K.t >= CGD.WIND + CGD.FLY) { K.hit = true; K.ht = K.t;   // 💥 CHẠM → trắng xoá → hết trận (hoà)
      playPrioritySample('kn_boom_low', 1.0, 1, 1.2); playSample('se_impact_stop', 1.0); addShake(9, 40);
      for (const u of [c, d]) { _stopFighterSfx(u); u.hp = 0; u.dead = true; u._deathTick = tick; u._mwErased = true; }
      battleFreezeTimer = 0; } }
}
function _cgdSpeed() { const K = cgdClash; if (!K || K.hit || K.t < CGD.WIND) return;   // vệt tốc độ sau lưng 2 con lúc lao
  ctx.save(); ctx.lineCap = 'round';
  for (const [u, col] of [[K.c, 'rgba(10,6,12,0.7)'], [K.d, 'rgba(190,150,255,0.6)']]) { const a = Math.atan2(u.y - (K.c.y + K.d.y) / 2, u.x - (K.c.x + K.d.x) / 2);
    for (let i = 0; i < 7; i++) { const off = (i - 3) * u.size * 0.22, L = u.size * (1.5 + 2.5 * _cgdH(i + K.t * 3)), px = -Math.sin(a) * off, py = Math.cos(a) * off;
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, u.size * 0.06); ctx.beginPath(); ctx.moveTo(u.x + px + Math.cos(a) * u.size * 0.5, u.y + py + Math.sin(a) * u.size * 0.5); ctx.lineTo(u.x + px + Math.cos(a) * (u.size * 0.5 + L), u.y + py + Math.sin(a) * (u.size * 0.5 + L)); ctx.stroke(); } }
  ctx.restore(); }

// ───────── MÀN HÌNH CUỐI (toạ độ màn, vẽ SAU CÙNG, không có gì của trận): khung nộ đen · trắng xoá lúc chạm
function _cgdScreen() { const cw = ctx.canvas.width, ch = ctx.canvas.height, q = psCine, G = q && q.cgd;
  if (G && G.rage && !G.done) _cgdRage(cw, ch, (performance.now() - G.rage) / 1000, G.flip);
  const K = cgdClash; if (K && K.hit) { const t = K.t - K.ht; let col = null;
    if (t < CGD.HOLD) col = '#ffffff'; else { const u = Math.min(1, (t - CGD.HOLD) / CGD.FADE), v = Math.round(255 * (1 - u)); col = `rgb(${v},${v},${v})`; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = col; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
}

// 🖤 KHUNG NỘ KIỂU GON — chép y bản Final 1 (js/film-fin1c6.js gonRage), đổi sang khổ màn dọc: cận mặt choán khung, nền + mặt đen tuyệt đối,
//    2 mắt tròn trắng to có quầng, LỬA TRẮNG lởm chởm chạy dọc mọi nét, lưỡi lửa liếm lên, đốm trắng li ti, hình đổi 10 lần / giây.
let _cgdCk = null, _cgdLines = null, _cgdFL = null;
function _cgdPrep() { if (_cgdLines || !CGD_IMG.complete || !CGD_IMG.naturalWidth) return;
  const im = CGD_IMG, sw = im.naturalWidth, sh = im.naturalHeight, c = document.createElement('canvas'); c.width = sw; c.height = sh; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const id = x.getImageData(0, 0, sw, sh), d = id.data; let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
  for (let i = 3; i < d.length; i += 4) { if (d[i] < 40) d[i] = 0; else if (d[i] < 90) d[i] = (d[i] - 40) * 255 / 50 | 0; }
  x.putImageData(id, 0, 0);
  for (let yy = 0; yy < sh; yy += 2) for (let xx = 0; xx < sw; xx += 2) if (d[(yy * sw + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  if (x1 < x0) return; _cgdCk = { src: c, sx: x0, sy: y0, sw: x1 - x0 + 1, sh: y1 - y0 + 1 };
  const W2 = _cgdCk.sw, H2 = _cgdCk.sh, dd = x.getImageData(x0, y0, W2, H2).data;
  const A = (i, j) => i < 0 || j < 0 || i >= W2 || j >= H2 ? 0 : dd[(j * W2 + i) * 4 + 3] / 255, Lm = (i, j) => { if (i < 0 || j < 0 || i >= W2 || j >= H2) return 1; const k = (j * W2 + i) * 4, a = dd[k + 3] / 255; return a < 0.5 ? 1 : (dd[k] * 0.3 + dd[k + 1] * 0.59 + dd[k + 2] * 0.11) / 255; };
  const Lz = []; for (let j = 1; j < H2 - 1; j++) for (let i = 1; i < W2 - 1; i++) { const gx = Lm(i + 1, j - 1) + 2 * Lm(i + 1, j) + Lm(i + 1, j + 1) - Lm(i - 1, j - 1) - 2 * Lm(i - 1, j) - Lm(i - 1, j + 1), gy = Lm(i - 1, j + 1) + 2 * Lm(i, j + 1) + Lm(i + 1, j + 1) - Lm(i - 1, j - 1) - 2 * Lm(i, j - 1) - Lm(i + 1, j - 1), m = Math.hypot(gx, gy);
    const ax = A(i + 1, j) - A(i - 1, j), ay = A(i, j + 1) - A(i, j - 1), out = A(i, j) > 0.5 && Math.hypot(ax, ay) > 0.3;
    if (m > 0.9 || out) { const ux = out ? -ax : gx, uy = out ? -ay : gy, ul = Math.hypot(ux, uy) || 1; Lz.push([i / W2, j / H2, -uy / ul, ux / ul, out ? 1 : 0, ux / ul, uy / ul]); } }
  _cgdLines = Lz; }
function _cgdRage(VW, VH, t, flip) { _cgdPrep(); const c = _cgdCk, L = _cgdLines; const g = ctx;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, VW, VH);
  if (!c || !L) { g.restore(); return; }
  const S = Math.min(VW, VH), u = Math.min(1, t / (CGD.RAGE / 1000)), fr = Math.floor(t * 10), TAU = Math.PI * 2, hash = _cgdH;
  const sp = S * 0.19, sc = sp / ((CGD_EYES[1][0] - CGD_EYES[0][0]) * c.sw) * (1 + 0.06 * u), mx = (CGD_EYES[0][0] + CGD_EYES[1][0]) / 2, my = CGD_EYES[0][1];
  const jx = (hash(fr * 3 + 1) - 0.5) * S * 0.008, jy = (hash(fr * 3 + 2) - 0.5) * S * 0.008, cx = VW * 0.5 + jx, cy = VH * (VH > VW ? 0.36 : 0.36) + jy, sgn = flip ? -1 : 1;
  const X = fx => cx + sgn * (fx - mx) * c.sw * sc, Y = fy => cy + (fy - my) * c.sh * sc;   // flip = nhìn sang PHẢI (ảnh gốc quay TRÁI)
  for (let i = 0; i < 3; i++) { const sd = Math.floor(fr / 3) * 7 + i * 31; if (hash(sd) > 0.5) continue; const px = VW * hash(sd + 1), py = VH * hash(sd + 2), R = S * (0.12 + 0.2 * hash(sd + 3)), an = hash(sd + 4) * TAU;   // mảnh vỡ xám mờ trôi qua
    g.fillStyle = 'rgba(150,150,150,' + (0.04 + 0.05 * hash(sd + 5)) + ')'; g.beginPath(); for (let k = 0; k < 4; k++) { const a = an + k * TAU / 4 + (hash(sd + k + 6) - 0.5) * 0.9, rr = R * (0.5 + 0.6 * hash(sd + k + 10)); k ? g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.5) : g.moveTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.5); } g.closePath(); g.fill(); }
  if (!_cgdFL || _cgdFL.width !== VW || _cgdFL.height !== VH) { _cgdFL = document.createElement('canvas'); _cgdFL.width = VW; _cgdFL.height = VH; }   // lớp lửa dùng lại (không tạo canvas mới mỗi khung)
  const fg = _cgdFL.getContext('2d'); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, VW, VH); fg.globalCompositeOperation = 'lighter'; fg.lineCap = 'round'; fg.lineJoin = 'round'; const ps = sc;
  const qa = a => Math.round(a * 8) / 8, WQ = S * 0.0015, qw = w => Math.max(2.5, Math.round(w / WQ) * WQ), SB = new Map(), TB = new Map(), bk = (M, k) => M.get(k) || (M.set(k, []), M.get(k));
  for (let i = 0; i < L.length; i++) { const [fx, fy, tx0, ty, out, nx0, ny] = L[i], tx = -sgn * tx0, nx = -sgn * nx0, cell = hash(Math.floor(fx * 26) * 73 + Math.floor(fy * 26) * 151 + fr * 977); if (cell < 0.3) continue;   // cụm tắt khung này
    const sd = fr * 7919 + i * 31; if (hash(sd) < 0.25) continue; const x0 = X(fx), y0 = Y(fy); if (x0 < -80 || x0 > VW + 80 || y0 < -80 || y0 > VH + 80) continue;
    const len = ps * (2.2 + 3.5 * hash(sd + 1)), w = Math.max(2.5, S * (0.006 + 0.01 * hash(sd + 2)) * (0.7 + 0.6 * cell));
    bk(SB, qw(w) + '|' + qa(0.75 + 0.25 * hash(sd + 3))).push(x0 + tx * len * 0.5, y0 - ty * len * 0.5, x0 + (hash(sd + 4) - 0.5) * ps, y0 + (hash(sd + 5) - 0.5) * ps, x0 - tx * len * 0.5, y0 + ty * len * 0.5);
    if (out && hash(sd + 6) < 0.22 + 0.14 * u) { let sx = -tx, sy = ty; if (sy > 0) { sx = -sx; sy = -sy; } let dx = sx * 0.75 - nx * 0.25, dy = sy * 0.75 + ny * 0.25 - 0.6;   // lưỡi lửa vuốt dọc nét + hướng lên
      const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; const LL = S * (0.05 + 0.14 * hash(sd + 7)) * (0.8 + 0.5 * u), bw = S * (0.012 + 0.02 * hash(sd + 8)), px = -dy, py = dx;
      const bend = (hash(sd + 9) - 0.5) * LL * 0.5, mx2 = x0 + dx * LL * 0.5 + px * bend, my2 = y0 + dy * LL * 0.5 + py * bend, tx2 = x0 + dx * LL + px * bend * 1.6, ty2 = y0 + dy * LL + py * bend * 1.6;
      bk(TB, qa(0.7 + 0.3 * hash(sd + 10))).push(x0 - px * bw / 2, y0 - py * bw / 2, mx2 - px * bw * 0.35, my2 - py * bw * 0.35, tx2, ty2, mx2 + px * bw * 0.35, my2 + py * bw * 0.35, x0 + px * bw / 2, y0 + py * bw / 2); }
    if (out && hash(sd + 11) < 0.04 + 0.32 * u * u) { let dx = -nx * 0.8, dy = ny * 0.8 - 0.45; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;   // 🔥 AURA BÙNG (anh 20/12): lưỡi lửa trắng TOẢ RA khỏi viền thân, dài dần tới cuối khung
      const LL = S * (0.08 + 0.3 * hash(sd + 12)) * (0.3 + 0.9 * u), bw = S * (0.015 + 0.025 * hash(sd + 13)), px = -dy, py = dx, bend = (hash(sd + 14) - 0.5) * LL * 0.4;
      const mx2 = x0 + dx * LL * 0.5 + px * bend, my2 = y0 + dy * LL * 0.5 + py * bend, tx2 = x0 + dx * LL + px * bend * 1.5, ty2 = y0 + dy * LL + py * bend * 1.5;
      bk(TB, qa(0.55 + 0.45 * hash(sd + 15))).push(x0 - px * bw / 2, y0 - py * bw / 2, mx2 - px * bw * 0.35, my2 - py * bw * 0.35, tx2, ty2, mx2 + px * bw * 0.35, my2 + py * bw * 0.35, x0 + px * bw / 2, y0 + py * bw / 2); } }
  for (const [k, A] of SB) { const [w, a] = k.split('|').map(Number); fg.strokeStyle = 'rgba(255,255,255,' + a + ')'; fg.lineWidth = w; fg.beginPath();
    for (let j = 0; j < A.length; j += 6) { fg.moveTo(A[j], A[j + 1]); fg.lineTo(A[j + 2], A[j + 3]); fg.lineTo(A[j + 4], A[j + 5]); } fg.stroke(); }
  for (const [a, A] of TB) { fg.fillStyle = 'rgba(255,255,255,' + a + ')'; fg.beginPath();
    for (let j = 0; j < A.length; j += 10) { fg.moveTo(A[j], A[j + 1]); fg.quadraticCurveTo(A[j + 2], A[j + 3], A[j + 4], A[j + 5]); fg.quadraticCurveTo(A[j + 6], A[j + 7], A[j + 8], A[j + 9]); fg.closePath(); } fg.fill(); }
  for (let i = 0; i < 70; i++) { const sd = fr * 331 + i * 17, x = VW * hash(sd), y = VH * hash(sd + 1); fg.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * hash(sd + 2)) + ')'; fg.fillRect(x, y, Math.max(1.5, S * 0.004), Math.max(2, S * (0.006 + 0.012 * hash(sd + 3)))); }   // đốm trắng li ti
  g.globalCompositeOperation = 'lighter'; g.shadowColor = 'rgba(255,255,255,0.55)'; g.shadowBlur = S * 0.012; g.drawImage(_cgdFL, 0, 0);   // quầng sáng nhẹ — 1 lần cho cả lớp
  g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0;
  for (const [fx, fy] of CGD_EYES) { const ex = X(fx), ey = Y(fy), R = sp * 0.3 * (1 + 0.03 * Math.sin(t * 40));   // 2 MẮT tròn trắng TO, mép hơi rung, có quầng
    const gr = g.createRadialGradient(ex, ey, R * 0.85, ex, ey, R * 1.5); gr.addColorStop(0, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(ex - R * 1.6, ey - R * 1.6, R * 3.2, R * 3.2);
    g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU, rr = R * (1 + 0.035 * (hash(fr * 41 + k) - 0.5)); k ? g.lineTo(ex + Math.cos(a) * rr, ey + Math.sin(a) * rr) : g.moveTo(ex + Math.cos(a) * rr, ey + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  g.restore(); }
