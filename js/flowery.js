// ==================== 🌼 FLOWERY (Deltarune Chapter 5) — đồng hành của Flower Cat (anh 14–15/12) ====================
// Flowery đứng cạnh Flower Cat suốt trận (không máu, không bị đánh, không va chạm). Bông hoa trôi tới GẦN Flower Cat → Flowery lao tới
// (hô "Jarona!" = flower_jarona) và ĐÁ bông hoa như đá banh → hoa vút thẳng về Flower Cat (nhanh, bám theo chủ, xuyên qua mọi thứ).
// Hoa đang bay mà vướng ĐỊCH trên đường → địch ăn FW_HIT dame (mỗi cú đá 1 lần / 1 địch), hoa bay tiếp về chủ.
// ⛔ (anh 15/12 "lấy hình chuẩn, chỉ điều khiển nó đá, không cần vẽ tư thế") ảnh = sprite GỐC của game (wiki Deltarune):
//   FW_IDLE = battle idle 5 khung (áo choàng bay) · FW_RUN = overworld running 8 khung · FW_LEAP / FW_KICK = 2 khung tách từ chiêu Jarona.
// Hiệu ứng tấn công = đúng kiểu chiêu Jarona trong game: BÓNG ẢNH XANH DƯƠNG ĐẶC (#003ce5) đuổi theo thân lúc lao / đá + vệt cung xanh ở cú đá.
// Logic chạy theo tick (_fwTick trong world tick), vẽ không dùng Math.random → sim.js / render-match ra cùng trận.
const FW_IMG = {}; for (const k of ['IDLE', 'RUN', 'KICK', 'LEAP']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/flowercat/FW_' + k + '.webp'; FW_IMG[k] = im; }
// mỗi ảnh: số khung · điểm neo (điểm ảnh gốc, = bàn chân chạm sàn / giữa thân lúc bay) · ảnh gốc quay mặt về phải (+1) hay trái (-1)
const FW_SPR = { IDLE: { n: 5, ax: 22, ay: 114, face: -1, fps: 5 }, RUN: { n: 8, ax: 46, ay: 84, face: 1, fps: 16 }, LEAP: { n: 1, ax: 40, ay: 60, face: 1 }, KICK: { n: 1, ax: 48, ay: 82, face: 1 } };
const FW_TIP = { x: 90, y: 38 };      // mũi chân đá trong FW_KICK (điểm ảnh gốc)
const FW_H = 2.7;                     // cao battle idle (114px) = FW_H × size Flower Cat
const FW_TRIG = 0.42;                 // hoa cách Flower Cat < 42% cạnh ngắn sân → Flowery đi đá
const FW_KICK_SPD = 13, FW_KICK_T = 18, FW_HIT = 69, FW_RUN_SPD = 5.5;
const FW_BLUE = '0,60,229';
function _fwK(fc) { return fc.size * FW_H / 114; }
function _fwHome(fc) {   // đứng SAU lưng Flower Cat (phía xa địch); sát tường không đủ chỗ thì sang phía bên kia — không đè lên mèo
  const e = fc.enemy, d = e && !e.dead ? (e.x >= fc.x ? 1 : -1) : 1, m = fc.size * 1.2, off = fc.size * 2.3;
  let x = fc.x - d * off; if (x < m || x > W - m) x = fc.x + d * off;
  return { x: Math.max(m, Math.min(W - m, x)), y: Math.max(m, Math.min(H - 6, fc.y + fc.size * 0.85)) };
}
function _fwReset() { for (const f of (typeof fighters !== 'undefined' ? fighters : [])) if (f) f._fw = null; }

// ---------- logic (mỗi tick, KHÔNG chạy lúc trận đứng hình) ----------
function _fwTick() {
  for (const fc of fighters) {
    if (fc.type !== 'flowercat') continue;
    let F = fc._fw;
    if (fc.dead) { if (F && !F.gone) { F.gone = 1; spawnParticles(F.x, F.y - fc.size, '#ffe082', 10, true, false); } continue; }
    if (!F) { const h = _fwHome(fc); F = fc._fw = { x: h.x, y: h.y, st: 'idle', t: 0, fr: 0, face: 1, hop: 0, lean: 0, ghost: [] }; }
    F.t++; F.fr++;
    const k = _fwK(fc), fl = flowers.find(o => o.owner === fc && !o.kick);
    if (F.st === 'idle' || F.st === 'run') {
      if (fl) {   // 🌸 hoa tới gần → lao ra đá
        const d = Math.hypot(fl.x - fc.x, fl.y - fc.y);
        if (d < Math.min(W, H) * FW_TRIG && d > fc.size * 2.6) { _fwLeap(fc, F, fl, k); continue; }
      }
      const h = _fwHome(fc), dx = h.x - F.x, dy = h.y - F.y, dd = Math.hypot(dx, dy);
      if (dd > 8) { const v = Math.min(dd, FW_RUN_SPD); F.x += dx / dd * v; F.y += dy / dd * v; F.st = 'run'; if (Math.abs(dx) > 2) F.face = dx > 0 ? 1 : -1; }
      else { F.st = 'idle'; const tg = fl || fc.enemy; if (tg) F.face = tg.x >= F.x ? 1 : -1; }
      F.lean = 0; F.hop = 0;
    } else if (F.st === 'leap') {
      const L = F.L, u = Math.min(1, F.t / L), e = 1 - Math.pow(1 - u, 2);
      F.x = F.x0 + (F.x1 - F.x0) * e; F.y = F.y0 + (F.y1 - F.y0) * e; F.hop = Math.sin(u * Math.PI) * fc.size * 1.1;
      if (F.t % 2 === 0) F.ghost.push({ x: F.x, y: F.y - F.hop, sp: 'LEAP', face: F.face, lean: 0, a: 1 });
      if (F.t >= L) _fwKick(fc, F, k);
    } else if (F.st === 'kick') {
      if (F.t >= FW_KICK_T) { F.st = 'run'; F.t = 0; F.lean = 0; }
    } else if (F.st === 'fetch') {
      _fwFetchStep(fc, F);
    } else if (F.st === 'drop') {
      if (F.t >= FW_DROP_T + 6) { F.st = 'run'; F.t = 0; }
    }
    for (const g of F.ghost) g.a -= 0.12; F.ghost = F.ghost.filter(g => g.a > 0);
  }
}
function _fwLeap(fc, F, fl, k) {
  const d0 = Math.hypot(fl.x - F.x, fl.y - F.y), L = Math.round(Math.max(10, Math.min(22, 10 + d0 / 30)));
  const m = fl.size + 4, px = Math.max(m, Math.min(W - m, fl.x + fl.vx * L)), py = Math.max(m, Math.min(H - m, fl.y + fl.vy * L));   // chỗ hoa SẼ tới lúc chạm chân
  const dx = fc.x - px, dy = fc.y - py, face = Math.abs(dx) > 4 ? (dx > 0 ? 1 : -1) : (F.face || 1);
  const lean = Math.max(-0.4, Math.min(0.4, Math.atan2(dy, Math.abs(dx) + 1e-6))) * face;   // nghiêng thân theo hướng sút (có giới hạn)
  const tx = face * (FW_TIP.x - FW_SPR.KICK.ax) * k, ty = (FW_TIP.y - FW_SPR.KICK.ay) * k, c = Math.cos(lean), s = Math.sin(lean);
  Object.assign(F, { st: 'leap', t: 0, L, x0: F.x, y0: F.y, x1: px - (tx * c - ty * s), y1: py - (tx * s + ty * c), face: (px - F.x) >= 0 ? 1 : -1, kFace: face, kLean: lean, fl, px, py });
  fl.fwHold = 1;   // hoa đang bị nhắm: thôi nảy vào người (đi thẳng tới chỗ chân Flowery)
  playSample('flower_jarona', 1.0);   // 🗣️ "Jarona!" — tiếng bắt đầu ~0.16s, chữ rơi đúng lúc chân chạm hoa
}
function _fwKick(fc, F, k) {
  const fl = F.fl; F.st = 'kick'; F.t = 0; F.face = F.kFace; F.lean = F.kLean; F.hop = 0;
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
    for (const g of F.ghost) { ctx.save(); ctx.globalAlpha = Math.min(1, g.a) * 0.85; _fwSprite(g.sp, 0, g.face, g.x + (g.off || 0) * (1.2 - Math.min(1.2, g.a)), g.y, k, g.lean, true); ctx.restore(); }
    // bóng chân
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(F.x, F.y, fc.size * 0.55 * (1 - Math.min(0.5, F.hop / (fc.size * 2.2))), fc.size * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const sp = (F.st === 'leap' || (F.st === 'fetch' && F.t < F.L)) ? 'LEAP' : F.st === 'kick' ? 'KICK' : F.st === 'run' ? 'RUN' : 'IDLE';
    const fr = F.st === 'kick' && F.t > FW_KICK_T * 0.6 ? 0 : F.fr;
    _fwSprite(sp, fr, F.face, F.x, F.y - F.hop, k, F.st === 'kick' ? F.lean : 0, false);
    _fwHandFlower(fc, F, k);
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

// ---------- 🌼 Flowery THẢ HOA (anh 15/12): giây 1.5 Flowery lao tới góc xa, giơ hoa rồi thả → giây 2 hoa chạm sàn (hồi 2s) ----------
const FW_DROP_T = 30, FW_FETCH_L = 18;   // hoa rơi 0.5s · Flowery lao tới chỗ thả 0.3s (bắt đầu trước lúc thả)
function _fwStandFor(fc, P) { const cx = P.x < W / 2 ? 1 : -1, k = _fwK(fc); return { x: P.x + cx * fc.size * 0.75, y: P.y + fc.size * 0.25, face: -cx, hz: k * 100 }; }
// gọi mỗi tick từ khối hồi hoa của Flower Cat (game.js) với cd = số tick còn lại tới lúc hoa CHẠM SÀN, P = góc thả
function _fwDropPlan(fc, cd, P) {
  const F = fc._fw; if (!F || F.gone) return false;
  if (cd === FW_DROP_T + FW_FETCH_L) {   // bắt đầu lao tới chỗ thả, tay giơ hoa
    const S = _fwStandFor(fc, P);
    Object.assign(F, { st: 'fetch', t: 0, L: FW_FETCH_L, x0: F.x, y0: F.y, x1: S.x, y1: S.y, face: S.x >= F.x ? 1 : -1, dropFace: S.face, carry: 1, P });
  }
  if (cd === FW_DROP_T) {   // thả: hoa rời tay, rơi thẳng xuống sàn trong 0.5s
    const S = _fwStandFor(fc, P);
    F.st = 'drop'; F.t = 0; F.carry = 0; F.face = S.face; F.x = S.x; F.y = S.y; F.hop = 0;
    return { z0: S.hz + fc.size * 0.25, T: FW_DROP_T, t: 0 };
  }
  return false;
}
function _fwFetchStep(fc, F) {   // (trong _fwTick) lao tới chỗ thả
  const u = Math.min(1, F.t / F.L), e = 1 - Math.pow(1 - u, 2);
  F.x = F.x0 + (F.x1 - F.x0) * e; F.y = F.y0 + (F.y1 - F.y0) * e; F.hop = Math.sin(u * Math.PI) * fc.size * 0.8;
  if (F.t % 2 === 0) F.ghost.push({ x: F.x, y: F.y - F.hop, sp: 'LEAP', face: F.face, lean: 0, a: 1 });
  if (u >= 1) { F.hop = 0; F.face = F.dropFace; }
}
// hoa đang rơi (gọi từ vòng hoa game.js): true = còn đang rơi (chưa tương tác)
function _fwFlowerDrop(fl) {
  const D = fl.drop; if (!D) return false;
  D.t++; const u = Math.min(1, D.t / D.T), z = D.z0 * (1 - u * u);   // rơi nhanh dần
  ctx.save(); ctx.globalAlpha = 0.25 + 0.3 * u; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(fl.x, fl.y + fl.size * 0.6, fl.size * (0.5 + 0.5 * u), fl.size * 0.22 * (0.5 + 0.5 * u), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  fl.rot = (fl.rot || 0) + 0.18;
  const y0 = fl.y; fl.y = y0 - z; _flDrawFlower(fl); fl.y = y0;
  if (u >= 1) { fl.drop = null; _hitParticles(fl.x, fl.y, '#f8bbd0', 10, false, true); addShake(2, 4); }
  return true;
}
function _fwHandFlower(fc, F, k) {   // hoa trên tay lúc đang mang tới chỗ thả
  if (!F.carry) return; if (!_flSpr) _flBuildSprites();
  const x = F.x + F.face * fc.size * 0.75, y = F.y - F.hop - k * 100 - fc.size * 0.25, S = 23 * 1.3225;
  ctx.save(); ctx.translate(x, y); ctx.drawImage(_flSpr, -S * 1.25, -S * 1.25, S * 2.5, S * 2.5); ctx.restore();
}

// ==================== 🌸✨ TRANSCENDENCE mới (anh 14/12: nhanh, uy lực, flowery, KHÔNG giống JoJo) ====================
// Chạm hoa → trận đứng 1s: hoa khổng lồ NỞ trên sàn dưới chân Flower Cat + cánh hoa xoáy hút vào → 0.55s BÙNG: chớp hồng,
// cánh hoa nổ toả khắp sân, MỖI địch nở 1 bông hoa trên người + FB_DMG dame (khớp tiếng nổ trong flower_transcend ở 0.55s) → cánh hoa rơi lả tả rồi tan.
// Bỏ hẳn cảnh vũ trụ / ∞ / đường hầm / bóp méo + xoay khung (chất JoJo cũ).
const FB_SEQ = 60, FB_BURST = 33, FB_DMG = 200;   // (anh 15/12 "vẫn đứng 1s") đứng hình 1s, bùng ở 0.55s khớp tiếng nổ ·   // (15/12) 350 → 200: Flowery đá hoa về nhanh + hồi 2s nên nổ ~5 lần / 25s — đo vs Pop Cat ~1867 → về chuẩn 1000–1200
let fcBloom = null;
function _fbH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function _fcBloomStart(fc) {
  flowerSeqT = FB_SEQ; flowerSeqFC = fc; flowerSeqT0 = performance.now(); flowerZoom = 0; flowerSpotlight = 0;
  battleFreezeTimer = Math.max(battleFreezeTimer, 2);
  fc.actionState = 'attack'; fc.attackAvatarTimer = FB_SEQ + 10;
  playSample('flower_transcend', 1.0);
  addShake(4, 8);
  fcBloom = { f: fc, x: fc.x, y: fc.y, u: 0, burstU: -1, hits: [], sd: (tick * 2654435761) >>> 0 };
}
function _fcBloomTick() {   // = _flowerSeqTick (gọi ở tầng loop, kể cả lúc đứng hình)
  if (flowerSeqT <= 0) return;
  if (!flowerSeqFC || flowerSeqFC.dead) { flowerSeqT = 0; flowerSeqFC = null; return; }
  const tgt = Math.max(0, FB_SEQ - Math.floor((performance.now() - flowerSeqT0) / (1000 / 60)));
  battleFreezeTimer = Math.max(battleFreezeTimer, 2);
  do { flowerSeqT--; _fcBloomStep(); } while (flowerSeqT > tgt && flowerSeqT > 0 && flowerSeqFC);
}
function _fcBloomStep() {
  const fc = flowerSeqFC; if (!fc) return; const t = FB_SEQ - flowerSeqT;
  if (t === FB_BURST) {   // 💥 bùng hoa — AOE toàn sân (quân triệu hồi TRƯỚC, fighters SAU: xem ghi chú cú hú Calm Dog)
    const B = fcBloom;
    for (const arr of _hpSummonArrays()) for (const s of arr) { if (s.team !== fc.team && !s.dead && s.hp > 0) { if (B) B.hits.push({ x: s.x, y: s.y, s: s.size || 20 }); s.takeDamage(FB_DMG, fc); } }
    fighters.forEach(f => { if (f.team !== fc.team && !f.dead) { if (B) B.hits.push({ x: f.x, y: f.y, s: f.size }); f.takeDamage(FB_DMG, fc); } });
    if (B) B.burstU = B.u;
    addShake(14, 16); hitStopFrames = Math.max(hitStopFrames || 0, 3);
  }
  if (flowerSeqT <= 0) { fc.actionState = 'attack'; fc.attackAvatarTimer = 16; fc._flowerCD = 120; flowerSeqFC = null; }   // hoa mới sau 2s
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
function _fcBloomBG() {   // = _flCosBG: hoa khổng lồ nở trên sàn (dưới nhân vật)
  const B = fcBloom; if (!B) return; B.u++;
  const f = B.f, u = B.u, s = f.size, bu = B.burstU;
  if (bu >= 0 && u - bu > 70) { fcBloom = null; return; }
  const grow = Math.min(1, u / FB_BURST), e = 1 - Math.pow(1 - grow, 3);
  const after = bu >= 0 ? (u - bu) : 0, fade = bu >= 0 ? Math.max(0, 1 - after / 40) : 1;
  const R = s * (1 + 2.3 * e) * (1 + 0.1 * Math.min(1, after / 8));   // (soát 15/12) tối đa ~3.5 size — không tràn nửa sân
  _fbBloomFlower(B.x, B.y + s * 0.55, R, u * 0.035, e, 0.9 * fade, 0.62);
  if (bu >= 0 && after < 10) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - after / 10; _fbBloomFlower(B.x, B.y + s * 0.55, R, u * 0.035, 1, 0.8, 0.62); ctx.restore(); }   // loé sáng lúc bùng
}
function _fcBloomFG() {   // = _flCosFG: cánh hoa xoáy hút vào → nổ toả + hoa nở trên từng địch → rơi lả tả
  const B = fcBloom; if (!B) return;
  const f = B.f, u = B.u, s = f.size, bu = B.burstU, cv = _fxCoverRect(), diag = Math.hypot(cv[2], cv[3]);
  ctx.save();
  if (bu < 0) {   // 🌀 cánh hoa xoáy hút vào Flower Cat
    for (let i = 0; i < 22; i++) {
      const h = _fbH(B.sd + i * 7), q = ((u / 30 + h) % 1), r = s * (5.5 - 4.6 * q), a = h * 6.283 + u * 0.12 + q * 2.4;
      const x = B.x + Math.cos(a) * r, y = B.y + Math.sin(a) * r * 0.75;
      ctx.save(); ctx.globalAlpha = Math.min(1, q * 3) * 0.95; ctx.translate(x, y); ctx.rotate(a + 1.9 + u * 0.2); _fbPetal(s * 0.42, s * 0.17, i % 3 ? '#ff9ccb' : '#fff0f6', 'rgba(194,24,91,0.5)'); ctx.restore();
    }
    const gl = Math.min(1, u / 20); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(B.x, B.y, 0, B.x, B.y, s * 2.2);
    g.addColorStop(0, `rgba(255,190,225,${0.55 * gl})`); g.addColorStop(1, 'rgba(255,190,225,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(B.x, B.y, s * 2.2, 0, Math.PI * 2); ctx.fill();
  } else {
    const a = u - bu;
    if (a < 8) { ctx.globalAlpha = 0.55 * (1 - a / 8); ctx.fillStyle = '#ffe4f1'; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]); ctx.globalAlpha = 1; }   // chớp hồng
    // 🌸 cánh hoa nổ toả khắp sân rồi rơi lả tả
    for (let i = 0; i < 46; i++) {
      const h = _fbH(B.sd + 991 + i * 13), h2 = _fbH(B.sd + 37 + i * 29), ang = i / 46 * 6.283 + h * 0.4, D = diag * (0.25 + 0.45 * h2);
      const out = 1 - Math.pow(1 - Math.min(1, a / 24), 3), x = B.x + Math.cos(ang) * D * out, y = B.y + Math.sin(ang) * D * out * 0.8 + Math.max(0, a - 18) * (0.6 + h);
      const al = a < 40 ? 1 : Math.max(0, 1 - (a - 40) / 30); if (al <= 0) continue;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(ang + a * (0.08 + 0.1 * h)); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(a * 0.15 + i))); _fbPetal(s * (0.38 + 0.2 * h), s * 0.16, i % 4 ? '#ff8ec3' : '#ffffff', 'rgba(194,24,91,0.5)'); ctx.restore();
    }
    // 🌺 mỗi địch trúng: 1 bông hoa bung nở trên người + sao lấp lánh
    for (const H of B.hits) {
      const k = Math.min(1, a / 10), al = Math.max(0, 1 - Math.max(0, a - 10) / 16);
      _fbBloomFlower(H.x, H.y, H.s * (0.5 + 0.75 * (1 - Math.pow(1 - k, 3))), a * 0.06, k, al * 0.8, 1);   // (soát 15/12) nhỏ + trong hơn, không che kín meme
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) { const aa = j * 1.047 + 0.3, d = H.s * (0.8 + 1.8 * k); _arStar(H.x + Math.cos(aa) * d, H.y + Math.sin(aa) * d * 0.8, 4 * al + 0.5, `rgba(255,255,255,${al})`); } ctx.restore();
    }
  }
  ctx.restore();
}
