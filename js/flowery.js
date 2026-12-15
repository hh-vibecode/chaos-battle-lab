// ==================== 🌼 FLOWERY (Deltarune Chapter 5) — đồng hành của Flower Cat (anh 14–15/12) ====================
// (anh 15/12 tối) Flowery SỐNG TRÊN PHẦN TÊN (tiêu đề trên sân): bình thường đi lại / leo trên dòng chữ tên.
//   · HẾT HOA → đi tới chỗ ngay trên điểm rơi, giơ hoa rồi THẢ từ trên tên xuống 1 chỗ NGẪU NHIÊN trên sân: thả giây 2.5, hoa chạm sân ĐÚNG giây 3 (anh 15/12 tối: giãn cách 2 → 3s, `FW_CD`).
//   · Cứ 4s mới NHẢY XUỐNG SÂN 1 lần: bông hoa trôi tới gần Flower Cat → lao xuống (hô "Jarona!") ĐÁ hoa như đá banh về Flower Cat,
//     rồi nhảy ngược lên tên. Hoa đang bay vướng ĐỊCH → địch ăn FW_HIT dame (mỗi cú đá 1 lần / 1 địch).
// ⛔ (anh 15/12 "lấy hình chuẩn, chỉ điều khiển nó đá, không cần vẽ tư thế") ảnh = sprite GỐC của game (wiki Deltarune):
//   FW_IDLE = battle idle 5 khung (áo choàng bay) · FW_RUN = overworld running 8 khung · FW_LEAP / FW_KICK = 2 khung tách từ chiêu Jarona.
// Hiệu ứng tấn công = đúng kiểu chiêu Jarona trong game: BÓNG ẢNH XANH DƯƠNG ĐẶC (#003ce5) đuổi theo thân lúc lao / đá + vệt cung xanh ở cú đá.
// Logic chạy theo tick (_fwTick trong world tick), CHỈ dùng toạ độ cố định (không đọc chữ đã vẽ) → sim.js / render-match ra cùng trận.
const FW_IMG = {}; for (const k of ['IDLE', 'RUN', 'KICK', 'LEAP']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/flowercat/FW_' + k + '.webp'; FW_IMG[k] = im; }
// mỗi ảnh: số khung · điểm neo (điểm ảnh gốc, = bàn chân chạm sàn / giữa thân lúc bay) · ảnh gốc quay mặt về phải (+1) hay trái (-1)
const FW_SPR = { IDLE: { n: 5, ax: 22, ay: 114, face: -1, fps: 5 }, RUN: { n: 8, ax: 46, ay: 84, face: 1, fps: 16 }, LEAP: { n: 1, ax: 40, ay: 60, face: 1 }, KICK: { n: 1, ax: 48, ay: 82, face: 1 } };
const FW_TIP = { x: 90, y: 38 };      // mũi chân đá trong FW_KICK (điểm ảnh gốc)
const FW_H = 2.7;                     // cao battle idle (114px) = FW_H × size Flower Cat
const FW_TRIG = 0.42;                 // hoa cách Flower Cat < 42% cạnh ngắn sân → Flowery xuống đá
const FW_KICK_SPD = 13, FW_KICK_T = 18, FW_HIT = 69, FW_WALK = 2.2;
const FW_CD = 180;                    // hết hoa → 3s sau có hoa mới chạm sân
const FW_KICK_CD = 240;               // (anh 15/12) 4s mới xuống đá 1 lần
const FW_BACK_L = 22;                 // nhảy ngược lên tên 0.37s
const FW_BLUE = '0,60,229';
function _fwK(fc) { return fc.size * FW_H / 114; }
// 🏷️ dòng tên Flowery đứng: dòng tên DƯỚI của tiêu đề (y = -W·0.11, gần sân nhất — đứng dòng trên thì đầu tràn khỏi khung hình).
//    Logic dùng đúng y tâm dòng chữ; lúc vẽ mới nâng chân lên mặt chữ (_fwTitleLift, đọc cỡ chữ thật) → không ảnh hưởng seed.
function _fwRow() { return { y: -W * 0.11, x0: W * 0.2, x1: W * 0.8 }; }
let _uiNameFs = 0;   // cỡ chữ tên thật (ghi lúc dựng tiêu đề, js/game.js _camPaintWorldUI) — CHỈ dùng để vẽ
const FW_TITLE_SC = 0.6;   // đứng trên tên thì nhỏ lại (như ở xa) — cỡ thật che mất chữ tên Flower Cat (soát 15/12)
function _fwSc(F) { return 1 - (1 - FW_TITLE_SC) * (F.ty || 0); }
function _fwTitleLift() { return _uiNameFs ? _uiNameFs * 0.46 : W * 0.035; }
function _fwReset() { for (const f of (typeof fighters !== 'undefined' ? fighters : [])) if (f) f._fw = null; }

// ---------- logic (mỗi tick, KHÔNG chạy lúc trận đứng hình) ----------
// ⏱️ Jotaro đang DỪNG THỜI GIAN (15/12): hoa + Flowery cũng đứng im, không nở / hồi máu giữa lúc thế giới ngừng
function _fwFrozen() { return typeof jtStop !== 'undefined' && !!jtStop && jtStop.t >= 3; }
function _fwTick() {
  if (_fwFrozen()) return;
  for (const fc of fighters) {
    if (fc.type !== 'flowercat') continue;
    let F = fc._fw;
    if (fc.dead) { if (F && !F.gone) { F.gone = 1; spawnParticles(F.x, F.y - fc.size, '#ffe082', 10, true, false); } continue; }
    const R = _fwRow();
    if (!F) F = fc._fw = { x: fc.x < W / 2 ? R.x0 + (R.x1 - R.x0) * 0.25 : R.x1 - (R.x1 - R.x0) * 0.25, y: R.y, st: 'title', t: 0, fr: 0, face: 1, hop: 0, lean: 0, ty: 1, kcd: 0, wx: null, wait: 30, ghost: [] };
    F.t++; F.fr++; if (F.kcd > 0) F.kcd--;
    const k = _fwK(fc), fl = flowers.find(o => o.owner === fc && !o.kick && !o.drop);
    if (F.st === 'title') {
      F.y = R.y; F.ty = 1; F.lean = 0; F.hop = 0;
      if (fl && F.kcd <= 0) {   // 🌸 hoa tới gần Flower Cat + đã đủ 4s → nhảy xuống đá
        const d = Math.hypot(fl.x - fc.x, fl.y - fc.y);
        if (d < Math.min(W, H) * FW_TRIG && d > fc.size * 2.6) { _fwLeap(fc, F, fl, k); continue; }
      }
      // đi lại trên dòng tên: tới 1 điểm, đứng ngó 0.5–1.3s, đi tiếp (băm theo tick, không Math.random)
      if (F.wx === null) { if (--F.wait <= 0) F.wx = R.x0 + (R.x1 - R.x0) * _fbH(((tick * 31) ^ (fc.size * 7)) >>> 0); }
      else { const dx = F.wx - F.x; if (Math.abs(dx) <= FW_WALK) { F.x = F.wx; F.wx = null; F.wait = 30 + Math.floor(_fbH((tick * 17) >>> 0) * 50); } else { F.x += Math.sign(dx) * FW_WALK; F.face = dx > 0 ? 1 : -1; } }
      F.walk = F.wx !== null;
      if (!F.walk) { const tg = fl || fc; F.face = tg.x >= F.x ? 1 : -1; }
    } else if (F.st === 'leap') {
      const L = F.L, u = Math.min(1, F.t / L), e = 1 - Math.pow(1 - u, 2);
      F.x = F.x0 + (F.x1 - F.x0) * e; F.y = F.y0 + (F.y1 - F.y0) * e; F.hop = Math.sin(u * Math.PI) * fc.size * 1.1; F.ty = F.ty0 * (1 - e);
      if (F.t % 2 === 0) F.ghost.push({ x: F.x, y: F.y - F.hop - F.ty * _fwTitleLift(), sp: 'LEAP', face: F.face, lean: 0, a: 1, sc: _fwSc(F) });
      if (F.t >= L) _fwKick(fc, F, k);
    } else if (F.st === 'kick') {
      if (F.t >= FW_KICK_T) _fwJump(fc, F, 'back', Math.max(R.x0, Math.min(R.x1, F.x)), R.y, FW_BACK_L);
    } else if (F.st === 'back' || F.st === 'fetch') {
      const u = Math.min(1, F.t / F.L), e = 1 - Math.pow(1 - u, 2);
      F.x = F.x0 + (F.x1 - F.x0) * e; F.y = F.y0 + (F.y1 - F.y0) * e; F.hop = Math.sin(u * Math.PI) * fc.size * (F.st === 'back' ? 1.2 : 0.5); F.ty = F.ty0 + (1 - F.ty0) * e;
      if (F.t % 2 === 0 && (F.st === 'back' || Math.abs(F.x1 - F.x0) > fc.size)) F.ghost.push({ x: F.x, y: F.y - F.hop - F.ty * _fwTitleLift(), sp: 'LEAP', face: F.face, lean: 0, a: 1, sc: _fwSc(F) });
      if (u >= 1) { F.hop = 0; F.ty = 1; if (F.st === 'back') { F.st = 'title'; F.t = 0; F.wx = null; F.wait = 20; } else F.face = F.dropFace; }
    } else if (F.st === 'drop') {
      if (F.t >= 16) { F.st = 'title'; F.t = 0; F.wx = null; F.wait = 24; }
    }
    for (const g of F.ghost) g.a -= 0.12; F.ghost = F.ghost.filter(g => g.a > 0);
  }
}
function _fwJump(fc, F, st, x1, y1, L) { Object.assign(F, { st, t: 0, L, x0: F.x, y0: F.y, x1, y1, ty0: F.ty, lean: 0, hop: 0, face: Math.abs(x1 - F.x) > 3 ? (x1 > F.x ? 1 : -1) : F.face }); }
function _fwLeap(fc, F, fl, k) {
  const d0 = Math.hypot(fl.x - F.x, fl.y - F.y), L = Math.round(Math.max(14, Math.min(28, 14 + d0 / 40)));
  const m = fl.size + 4, px = Math.max(m, Math.min(W - m, fl.x + fl.vx * L)), py = Math.max(m, Math.min(H - m, fl.y + fl.vy * L));   // chỗ hoa SẼ tới lúc chạm chân
  const dx = fc.x - px, dy = fc.y - py, face = Math.abs(dx) > 4 ? (dx > 0 ? 1 : -1) : (F.face || 1);
  const lean = Math.max(-0.4, Math.min(0.4, Math.atan2(dy, Math.abs(dx) + 1e-6))) * face;   // nghiêng thân theo hướng sút (có giới hạn)
  const tx = face * (FW_TIP.x - FW_SPR.KICK.ax) * k, ty = (FW_TIP.y - FW_SPR.KICK.ay) * k, c = Math.cos(lean), s = Math.sin(lean);
  Object.assign(F, { st: 'leap', t: 0, L, x0: F.x, y0: F.y, ty0: F.ty, x1: px - (tx * c - ty * s), y1: py - (tx * s + ty * c), face: (px - F.x) >= 0 ? 1 : -1, kFace: face, kLean: lean, fl, px, py });
  F.kcd = FW_KICK_CD;
  fl.fwHold = 1;   // hoa đang bị nhắm: thôi nảy vào người (đi thẳng tới chỗ chân Flowery)
  playSample('flower_jarona', 1.0);   // 🗣️ "Jarona!"
}
function _fwKick(fc, F, k) {
  const fl = F.fl; F.st = 'kick'; F.t = 0; F.face = F.kFace; F.lean = F.kLean; F.hop = 0; F.ty = 0;
  const c = Math.cos(F.lean), s = Math.sin(F.lean), tx = F.face * (FW_TIP.x - FW_SPR.KICK.ax) * k, ty = (FW_TIP.y - FW_SPR.KICK.ay) * k;
  const fx = F.x + tx * c - ty * s, fy = F.y + tx * s + ty * c;   // mũi chân
  F.ghost.push({ x: F.x, y: F.y, sp: 'KICK', face: F.face, lean: F.lean, a: 1.2, off: -F.face * fc.size * 0.5 });
  F.arc = { x: fx, y: fy, a: Math.atan2(fc.y - fy, fc.x - fx), t: 0 };
  if (!fl || !flowers.includes(fl) || fl.kick) return;
  fl.x = fx; fl.y = fy; fl.fwHold = 0;
  const dx = fc.x - fx, dy = fc.y - fy, d = Math.hypot(dx, dy) || 1;
  fl.vx = dx / d * FW_KICK_SPD; fl.vy = dy / d * FW_KICK_SPD; fl.kick = { t: 0, hit: [] };
  playSample('se_kick', 0.6, 0.35);
  addShake(4, 6); hitStopFrames = Math.max(hitStopFrames || 0, 2);
  _hitParticles(fx, fy, '#ff8ec3', 10, false, true);
}
// 🌸 hoa đã bị đá: bay thẳng (bám chủ) — gọi từ vòng vật lý hoa trong game.js thay cho nảy tường / nảy người. Trả true = đã lo di chuyển.
function _fwFlowerFly(fl) {
  const K = fl.kick; if (!K) return false;
  const o = fl.owner; K.t++;
  const dx = o.x - fl.x, dy = o.y - fl.y, d = Math.hypot(dx, dy) || 1, sp = FW_KICK_SPD + Math.min(6, K.t * 0.25);
  fl.vx += (dx / d * sp - fl.vx) * 0.3; fl.vy += (dy / d * sp - fl.vy) * 0.3;
  fl.x += fl.vx; fl.y += fl.vy; fl.rot = (fl.rot || 0) + 0.55;
  // 💥 vướng ĐỊCH trên đường bay → gây dame (mỗi địch 1 lần / cú đá), hoa bay tiếp
  const foes = fighters.concat(...(_hpSummonArrays()));
  for (const u of foes) {
    if (!u || u.dead || u.team === fl.team || (u.hp !== undefined && u.hp <= 0) || K.hit.includes(u)) continue;
    if (Math.hypot(u.x - fl.x, u.y - fl.y) < fl.size + (u.size || 20) * 0.75) {
      K.hit.push(u);
      if (fighters.includes(u)) u.takeDamage(FW_HIT, o); else _summonTakeDamage(u, FW_HIT, o);
      _hitParticles(fl.x, fl.y, '#ff8ec3', 12, false, true); addShake(5, 6); playSample('se_kick', 0.45, 0.3);
      K.blue = { x: u.x, y: u.y, t: 0, a: Math.atan2(fl.vy, fl.vx) };
    }
  }
  return true;
}

// ---------- vẽ ----------
function _fwSprite(key, fr, face, x, y, k, lean, tint) {
  const im = FW_IMG[key], S = FW_SPR[key]; if (!im.naturalWidth) return;
  const w = im.naturalWidth / S.n, h = im.naturalHeight, i = S.n > 1 ? Math.floor(fr * (S.fps || 8) / 60) % S.n : 0;
  ctx.save(); ctx.translate(x, y); if (lean) ctx.rotate(lean); ctx.scale(face * S.face * k, k);
  ctx.imageSmoothingEnabled = false;
  if (tint) ctx.drawImage(_fwTinted(key), i * w, 0, w, h, -S.ax, -S.ay, w, h);
  else ctx.drawImage(im, i * w, 0, w, h, -S.ax, -S.ay, w, h);
  ctx.restore();
}
const _fwTintC = {};
function _fwTinted(key) {   // bản tô XANH ĐẶC của sprite (bóng ảnh kiểu chiêu Jarona)
  if (_fwTintC[key]) return _fwTintC[key];
  const im = FW_IMG[key], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${FW_BLUE})`; g.fillRect(0, 0, c.width, c.height);
  return (_fwTintC[key] = c);
}
function _fwDraw() {
  for (const fc of fighters) {
    const F = fc && fc.type === 'flowercat' ? fc._fw : null; if (!F || F.gone) continue;
    const k = _fwK(fc);
    // bóng ảnh xanh (sau thân)
    for (const g of F.ghost) { ctx.save(); ctx.globalAlpha = Math.min(1, g.a) * 0.85; _fwSprite(g.sp, 0, g.face, g.x + (g.off || 0) * (1.2 - Math.min(1.2, g.a)), g.y, k * (g.sc || 1), g.lean, true); ctx.restore(); }
    const fy = F.y - F.ty * _fwTitleLift(), sc = _fwSc(F), ks = k * sc;   // chân: đứng trên MẶT CHỮ tên (ty=1, nhỏ lại) ↔ mặt sân (ty=0)
    // bóng chân
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(F.x, fy, sc * fc.size * 0.55 * (1 - Math.min(0.5, F.hop / (fc.size * 2.2))), sc * fc.size * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const mv = F.t < F.L;
    const sp = (F.st === 'leap' || F.st === 'back' || (F.st === 'fetch' && mv && Math.abs(F.x1 - F.x0) > fc.size)) ? 'LEAP' : F.st === 'kick' ? 'KICK' : ((F.st === 'title' && F.walk) || (F.st === 'fetch' && mv)) ? 'RUN' : 'IDLE';
    const fr = F.st === 'kick' && F.t > FW_KICK_T * 0.6 ? 0 : F.fr;
    _fwSprite(sp, fr, F.face, F.x, fy - F.hop, ks, F.st === 'kick' ? F.lean : 0, false);
    _fwHandFlower(fc, F, ks);
    // vệt cung xanh ở cú đá
    if (F.arc && F.arc.t < 14) { const A = F.arc, u = A.t / 14; A.t++;
      ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = `rgb(${FW_BLUE})`; ctx.lineCap = 'round';
      for (const [r, w] of [[fc.size * 1.1, 7], [fc.size * 1.5, 4]]) { ctx.lineWidth = w * (1 - u * 0.6); ctx.beginPath(); ctx.arc(A.x, A.y, r * (0.7 + 0.5 * u), A.a - 1.1, A.a + 1.1); ctx.stroke(); }
      ctx.restore(); }
  }
}
// 🌸 vệt bay của hoa đã bị đá: bóng xanh + cánh hoa (gọi trước khi vẽ hoa)
function _fwFlowerTrail(fl) {
  const K = fl.kick; if (!K) return;
  const v = Math.hypot(fl.vx, fl.vy) || 1, ux = fl.vx / v, uy = fl.vy / v;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 1; i <= 4; i++) { ctx.globalAlpha = 0.5 - i * 0.1; ctx.fillStyle = `rgb(${FW_BLUE})`; ctx.beginPath(); ctx.arc(fl.x - ux * v * i * 0.9, fl.y - uy * v * i * 0.9, fl.size * (1 - i * 0.15), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  if (K.blue && K.blue.t < 12) { const B = K.blue, u = B.t / 12; B.t++;
    ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = `rgb(${FW_BLUE})`; ctx.lineWidth = 6 * (1 - u) + 1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(B.x, B.y, 30 + 40 * u, B.a - 1.2, B.a + 1.2); ctx.stroke(); ctx.restore(); }
}

// ---------- 🌼 Flowery THẢ HOA từ trên tên (anh 15/12): giây 1.5 thả, giây 2 hoa chạm sân (hồi 2s) ----------
const FW_DROP_T = 30, FW_FETCH_L = 24;   // hoa rơi 0.5s · Flowery đi / nhảy dọc dòng tên tới chỗ thả 0.4s (bắt đầu trước lúc thả)
// gọi mỗi tick từ khối hồi hoa của Flower Cat (game.js) với cd = số tick còn lại tới lúc hoa CHẠM SÀN, P = chỗ hoa chạm sân (được kéo về ngay dưới dòng tên)
function _fwDropPlan(fc, cd, P) {
  const F = fc._fw; if (!F || F.gone) return false;
  const R = _fwRow(), k = _fwK(fc);
  if (cd === FW_DROP_T + FW_FETCH_L) {   // đi tới chỗ ngay trên điểm rơi, tay giơ hoa
    P.x = Math.max(R.x0, Math.min(R.x1, P.x));
    const face = P.x >= F.x ? 1 : -1, sx = P.x - face * fc.size * 0.6 * FW_TITLE_SC;
    _fwJump(fc, F, 'fetch', sx, R.y, FW_FETCH_L); F.carry = 1; F.dropFace = face; F.sx = sx;
  }
  if (cd === FW_DROP_T) {   // thả: hoa rời tay, rơi thẳng từ tên xuống sân trong 0.5s
    const face = F.dropFace || (P.x >= F.x ? 1 : -1), sx = P.x - face * fc.size * 0.6 * FW_TITLE_SC;
    Object.assign(F, { st: 'drop', t: 0, carry: 0, face, x: sx, y: R.y, ty: 1, hop: 0, lean: 0 });
    return { z0: Math.max(fc.size, P.y - (R.y - _fwTitleLift() - k * FW_TITLE_SC * 55)), T: FW_DROP_T, t: 0 };   // z0 chỉ để VẼ (độ cao tay so với chỗ chạm)
  }
  return false;
}
// hoa đang rơi (gọi từ vòng hoa game.js): true = còn đang rơi (chưa tương tác)
function _fwFlowerDrop(fl) {
  const D = fl.drop; if (!D) return false;
  const fz = _fwFrozen(); if (!fz) D.t++; const u = Math.min(1, D.t / D.T), z = D.z0 * (1 - u * u);   // rơi nhanh dần
  ctx.save(); ctx.globalAlpha = 0.15 + 0.4 * u; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(fl.x, fl.y + fl.size * 0.6, fl.size * (0.4 + 0.6 * u), fl.size * 0.22 * (0.4 + 0.6 * u), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (!fz) fl.rot = (fl.rot || 0) + 0.18;
  const y0 = fl.y; fl.y = y0 - z; _flDrawFlower(fl); fl.y = y0;
  if (u >= 1 && !fz) { fl.drop = null; _hitParticles(fl.x, fl.y, '#f8bbd0', 10, false, true); addShake(2, 4); }
  return true;
}
function _fwHandFlower(fc, F, k) {   // hoa trên tay lúc đang mang tới chỗ thả
  if (!F.carry) return; if (!_flSpr) _flBuildSprites();
  const x = F.x + F.face * fc.size * 0.6 * _fwSc(F), y = F.y - F.hop - F.ty * _fwTitleLift() - k * 55, S = 23 * 1.3225 * _fwSc(F);
  ctx.save(); ctx.translate(x, y); ctx.drawImage(_flSpr, -S * 1.25, -S * 1.25, S * 2.5, S * 2.5); ctx.restore();
}

// ==================== 🌸✨ TRANSCENDENCE mới (anh 14/12: nhanh, uy lực, flowery, KHÔNG giống JoJo) ====================
// Chạm hoa → (anh 15/12 tối) trận VẪN CHẠY, hiệu ứng TOÀN MÀN (anh 15/12 tối "không đủ hoành tráng, muốn toàn màn"): cả màn ửng hồng, bông hoa KHỔNG LỒ nở
// từ chân Flower Cat tràn kín khung hình + cánh hoa từ mép màn xoáy hút vào → 0.55s BÙNG: loé cả màn, bão cánh hoa phủ kín màn,
// MỖI địch nở 1 bông hoa trên người + FB_DMG dame (khớp tiếng nổ trong flower_transcend ở 0.55s) → mưa cánh hoa rơi khắp màn rồi tan.
// Bỏ hẳn cảnh vũ trụ / ∞ / đường hầm / bóp méo + xoay khung (chất JoJo cũ).
const FB_SEQ = 60, FB_BURST = 33, FB_DMG = 200;   // (anh 15/12 "vẫn đứng 1s") nở 1s (trận KHÔNG đứng hình nữa, anh 15/12 tối), bùng ở 0.55s khớp tiếng nổ ·   // (15/12) 350 → 200: Flowery đá hoa về nhanh + hồi 2s nên nổ ~5 lần / 25s — đo vs Pop Cat ~1867 → về chuẩn 1000–1200
let fcBloom = null;
function _fbH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function _fcBloomStart(fc) {
  flowerSeqT = FB_SEQ; flowerSeqFC = fc; flowerSeqT0 = performance.now(); flowerZoom = 0; flowerSpotlight = 0;
  fc._flowerCD = 999;   // (anh 15/12 "flower không đóng băng thời gian nữa") trận vẫn chạy lúc hoa nở → khoá thả hoa mới tới khi nở xong (đặt lại FW_CD)
  fc.actionState = 'attack'; fc.attackAvatarTimer = FB_SEQ + 10;
  playSample('flower_transcend', 1.0);
  addShake(4, 8);
  fcBloom = { f: fc, x: fc.x, y: fc.y, u: 0, burstU: -1, hits: [], sd: (tick * 2654435761) >>> 0 };
}
function _fcBloomTick() {   // = _flowerSeqTick (gọi ở tầng loop, kể cả lúc đứng hình)
  if (flowerSeqT <= 0) return;
  if (!flowerSeqFC || flowerSeqFC.dead) { flowerSeqT = 0; flowerSeqFC = null; return; }
  if (_fwFrozen()) { flowerSeqT0 = performance.now() - (FB_SEQ - flowerSeqT) * 1000 / 60; return; }   // Jotaro dừng thời gian: hoa đang nở cũng dừng
  const tgt = Math.max(0, FB_SEQ - Math.floor((performance.now() - flowerSeqT0) / (1000 / 60)));
  do { flowerSeqT--; _fcBloomStep(); } while (flowerSeqT > tgt && flowerSeqT > 0 && flowerSeqFC);
}
function _fcBloomStep() {
  const fc = flowerSeqFC; if (!fc) return; const t = FB_SEQ - flowerSeqT;
  if (t === FB_BURST) {   // 💥 bùng hoa — AOE toàn sân (quân triệu hồi TRƯỚC, fighters SAU: xem ghi chú cú hú Calm Dog)
    const B = fcBloom;
    for (const arr of _hpSummonArrays()) for (const s of arr) { if (s.team !== fc.team && !s.dead && s.hp > 0) { if (B) B.hits.push({ o: s, x: s.x, y: s.y, s: s.size || 20 }); s.takeDamage(FB_DMG, fc); } }
    fighters.forEach(f => { if (f.team !== fc.team && !f.dead) { if (B) B.hits.push({ o: f, x: f.x, y: f.y, s: f.size }); f.takeDamage(FB_DMG, fc); } });
    if (B) B.burstU = B.u;
    addShake(14, 16); hitStopFrames = Math.max(hitStopFrames || 0, 3);
  }
  if (flowerSeqT <= 0) { fc.actionState = 'attack'; fc.attackAvatarTimer = 16; fc._flowerCD = FW_CD; flowerSeqFC = null; }   // hoa mới sau 3s
}
// cánh hoa phẳng (tô cel + viền), gốc ở (0,0) mọc theo trục +x, dài L
function _fbPetal(L, w, fill, line) {
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(L * 0.3, -w, L * 0.8, -w * 0.9, L, -w * 0.18); ctx.quadraticCurveTo(L * 0.93, 0, L, w * 0.18);
  ctx.bezierCurveTo(L * 0.8, w * 0.9, L * 0.3, w, 0, 0); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function _fbBloomFlower(x, y, R, rot, open, alpha, sq) {   // 1 bông hoa nhìn từ trên xuống (nghiêng theo sàn sq)
  if (R < 1 || alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(1, sq);
  for (const [n, rr, w, fill, a0] of [[8, 1, 0.42, '#ff8ec3', 0], [8, 0.72, 0.36, '#ffc1dc', Math.PI / 8]]) {
    for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(rot + a0 + i * Math.PI * 2 / n); ctx.scale(0.35 + 0.65 * open, 1); _fbPetal(R * rr, R * rr * w, fill, 'rgba(194,24,91,0.55)'); ctx.restore(); }
  }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.3); g.addColorStop(0, '#fff8c4'); g.addColorStop(1, '#ffd54f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(230,140,20,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}
function _fcBloomBG() {   // = _flCosBG (dưới nhân vật): (anh 15/12 "muốn hiệu ứng TOÀN MÀN") cả màn ửng hồng + bông hoa KHỔNG LỒ nở tràn kín khung hình
  const B = fcBloom; if (!B) return; if (!_fwFrozen()) B.u++;
  if (B.burstU < 0) { B.x = B.f.x; B.y = B.f.y; }   // trận không đứng hình → tâm hoa bám theo Flower Cat tới lúc bùng
  for (const H of B.hits) if (H.o && !H.o.dead) { H.x = H.o.x; H.y = H.o.y; }   // hoa trên người địch đi theo địch
  const f = B.f, u = B.u, s = f.size, bu = B.burstU, cv = _fxCoverRect(1.05), diag = Math.hypot(cv[2], cv[3]);
  if (bu >= 0 && u - bu > 70) { fcBloom = null; return; }
  const grow = Math.min(1, u / FB_BURST), e = 1 - Math.pow(1 - grow, 3);
  const after = bu >= 0 ? (u - bu) : 0, fade = bu >= 0 ? Math.max(0, 1 - after / 34) : 1;
  // 🌸 màn ửng hồng + mép tối tím (gom 1 lớp tô + 1 dải chuyển màu / khung)
  ctx.save();
  ctx.globalAlpha = 0.34 * e * fade; ctx.fillStyle = '#ff9ccb'; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]);
  const vg = ctx.createRadialGradient(B.x, B.y, diag * 0.12, B.x, B.y, diag * 0.62);
  vg.addColorStop(0, 'rgba(120,10,70,0)'); vg.addColorStop(1, 'rgba(120,10,70,0.55)');
  ctx.globalAlpha = e * fade; ctx.fillStyle = vg; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]);
  ctx.restore();
  // 🌺 bông hoa khổng lồ: từ chân Flower Cat nở tràn ra quá mép màn · lớp trong xoay ngược → có chiều sâu
  const R = (s + (diag * 0.62 - s) * e) * (1 + 0.22 * Math.min(1, after / 10));
  _fbBloomFlower(B.x, B.y, R, u * 0.018, e, 0.72 * fade, 0.86);
  _fbBloomFlower(B.x, B.y, R * 0.52, -u * 0.03 + 0.4, e, 0.8 * fade, 0.86);
  if (bu >= 0 && after < 10) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - after / 8); _fbBloomFlower(B.x, B.y, R * 0.52, -u * 0.03 + 0.4, 1, 0.6, 0.86); ctx.restore(); }   // loé sáng lúc bùng
}
function _fcBloomFG() {   // = _flCosFG (trên nhân vật): cánh hoa từ KHẮP MÉP MÀN xoáy hút vào → BÙNG: loé cả màn + bão cánh hoa phủ kín khung hình → mưa cánh hoa
  const B = fcBloom; if (!B) return;
  const f = B.f, u = B.u, s = f.size, bu = B.burstU, cv = _fxCoverRect(1.05), diag = Math.hypot(cv[2], cv[3]);
  ctx.save();
  if (bu < 0) {   // 🌀 cánh hoa từ mép màn xoáy hút vào Flower Cat
    for (let i = 0; i < 36; i++) {
      const h = _fbH(B.sd + i * 7), q = ((u / 26 + h) % 1), r = diag * 0.62 * (1 - q) + s * 0.6, a = h * 6.283 + u * 0.1 + q * 2.6;
      const x = B.x + Math.cos(a) * r, y = B.y + Math.sin(a) * r * 0.85;
      ctx.save(); ctx.globalAlpha = Math.min(1, q * 4) * 0.95; ctx.translate(x, y); ctx.rotate(a + 1.9 + u * 0.2); _fbPetal(s * (0.5 + 0.25 * h), s * 0.2, i % 3 ? '#ff8ec3' : '#fff0f6', 'rgba(194,24,91,0.55)'); ctx.restore();
    }
    const gl = Math.min(1, u / 20); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(B.x, B.y, 0, B.x, B.y, s * 2.6);
    g.addColorStop(0, `rgba(255,190,225,${0.6 * gl})`); g.addColorStop(1, 'rgba(255,190,225,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(B.x, B.y, s * 2.6, 0, Math.PI * 2); ctx.fill();
  } else {
    const a = u - bu;
    if (a < 8) { ctx.globalAlpha = 0.6 * (1 - a / 8); ctx.fillStyle = '#fff0f8'; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]); ctx.globalAlpha = 1; }   // loé cả màn (≤0.7: thanh máu vẫn thấy)
    // 🌸 bão cánh hoa: nổ toả từ Flower Cat ra TRÀN QUA MÉP màn, rồi rơi lả tả
    for (let i = 0; i < 90; i++) {
      const h = _fbH(B.sd + 991 + i * 13), h2 = _fbH(B.sd + 37 + i * 29), ang = i / 90 * 6.283 + h * 0.5, D = diag * (0.15 + 0.6 * h2);
      const out = 1 - Math.pow(1 - Math.min(1, a / 22), 3), x = B.x + Math.cos(ang) * D * out, y = B.y + Math.sin(ang) * D * out * 0.9 + Math.max(0, a - 16) * (0.7 + h);
      const al = a < 38 ? 1 : Math.max(0, 1 - (a - 38) / 30); if (al <= 0) break;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(ang + a * (0.08 + 0.1 * h)); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(a * 0.15 + i))); _fbPetal(s * (0.45 + 0.45 * h), s * (0.17 + 0.08 * h), i % 4 ? '#ff8ec3' : '#ffffff', 'rgba(194,24,91,0.5)'); ctx.restore();
    }
    // 🌧️ mưa cánh hoa rơi khắp khung hình (từ mép trên màn xuống) sau cú bùng
    if (a > 6) for (let i = 0; i < 40; i++) {
      const h = _fbH(B.sd + 5003 + i * 17), h2 = _fbH(B.sd + 211 + i * 41), al = Math.min(1, (a - 6) / 8) * Math.max(0, 1 - Math.max(0, a - 44) / 24); if (al <= 0) break;
      const x = cv[0] + cv[2] * h + Math.sin(a * 0.07 + i) * s * 0.6, y = cv[1] + cv[3] * (h2 * 0.5 - 0.1) + (a - 6) * (2.2 + 2 * h);
      ctx.save(); ctx.globalAlpha = al * 0.9; ctx.translate(x, y); ctx.rotate(a * (0.05 + 0.06 * h2) + i); ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(a * 0.12 + i))); _fbPetal(s * (0.32 + 0.2 * h2), s * 0.13, i % 3 ? '#ffb3d6' : '#ffffff', 'rgba(194,24,91,0.45)'); ctx.restore();
    }
    // 🌺 mỗi địch trúng: 1 bông hoa bung nở trên người + sao lấp lánh
    for (const H of B.hits) {
      const k = Math.min(1, a / 10), al = Math.max(0, 1 - Math.max(0, a - 10) / 16);
      _fbBloomFlower(H.x, H.y + H.s * 0.35, H.s * (0.35 + 0.4 * (1 - Math.pow(1 - k, 3))), a * 0.06, k, al * 0.6, 1);   // (soát 15/12) nhỏ + trong, nở ở NGỰC — không che mặt meme
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) { const aa = j * 1.047 + 0.3, d = H.s * (0.8 + 1.8 * k); _arStar(H.x + Math.cos(aa) * d, H.y + Math.sin(aa) * d * 0.8, 4 * al + 0.5, `rgba(255,255,255,${al})`); } ctx.restore();
    }
  }
  ctx.restore();
}
