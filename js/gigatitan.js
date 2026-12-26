// ==================== 🗿 GIGACHAD — HOÁ TITAN (anh 14/12) ====================
// Không còn to dần theo đòn ăn. Ăn đủ GT_HITS đòn tấn công → SÉT đánh xuống, hoá TITAN kiểu Attack on Titan trong 1.5s
// (cả trận đứng hình xem): khung XƯƠNG mọc lên → GÂN THỊT đỏ bò phủ xương → DA thịt Gigachad phủ kín, hơi nước bốc nghi ngút,
// gầm (gigachad_roar) + nhạc AOT (gc_aot4 'Attack on Titan' khi còn 1 đòn là hoá → gc_aot_theme nổ lúc hoá). Titan cao BẰNG SÀN, thân tràn qua mép sân là phá vỡ mép (_gcBreakTick).
// ⛔ (anh 14/12) GIỮ NGUYÊN FORM CẢ NGƯỜI = đúng ảnh gốc "Gigachad To", không cắt tay / không vẽ tư thế mới.
//   Đòn đánh kiểu TITAN CAT (Battle Cats): ngả người ra sau lấy đà → GẬP CẢ THÂN CHÉO XUỐNG phía meme địch → ghì → đứng thẳng lại;
//   chỗ địch đứng lõm hố + bụi + đá văng (dame vùng).
// Buff giữ như cũ: +2% dame mỗi đòn ăn / đánh trúng, đối thủ đánh nó -2% size, dạng to -35% sát thương nhận, miễn đẩy lùi.
// Đồng hồ theo tick (60/s) → sim.js / render-match ra cùng trận. Phần VẼ không dùng Math.random (băm theo tick).
const GT_HITS = 20;          // ăn đủ 20 đòn tấn công → hoá titan
const GT_HP = 0.5;           // HOẶC máu còn ≤ 50% → hoá titan (anh 14/12: cái nào tới trước) — chỉ hoá 1 LẦN / trận (_gtDone)
const GT_MORPH = 120;        // 2s biến hình (anh 14/12: "tăng lên 2s") — cả trận đứng hình
const GT_HK = 1.0;           // chiều cao ảnh titan = GT_HK × chiều cao sàn (anh: "to size dọc bằng với sàn")
const GT_WIND = 10, GT_SLAM = 5, GT_HOLD = 6, GT_BACK = 8, GT_CD = 8;   // giơ tay · gập nện · ghì · đứng lại · nghỉ (tick) ≈ 0.6s / đòn (anh 14/12: nện chậm quá)
const GT_DMG = 100;          // dame gốc mỗi cú nện / cú đấm (× _gcDmgMul) — (anh 15/12 tối) hạ 300 → 100
const GT_SPR = { W: 792, H: 910 };   // khung ảnh gốc rageAvatarUrl (mọi toạ độ dưới đây đo trên khung này)
const GT_LAYER = { SKEL: [6, 68, 760, 995], MUSCLE: [4, 68, 762, 846] };   // lớp xương / cơ (GPT vẽ cùng dáng) đặt vào khung gốc
const GT_IMG = {}; for (const k of ['SKEL', 'MUSCLE']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/gigachad/GT_' + k + '.webp'; GT_IMG[k] = im; }
{ const im = new Image(); im._noMask = true; im.src = 'assets/avatars/gigachad/rageAvatarUrl.webp'; GT_IMG.SKIN = im; }
// 🖼️ (anh 14/12 "vẽ 3 4 form tư thế đơn giản") khung tư thế đánh GPT vẽ GIỮ NGUYÊN thân ảnh gốc, chỉ đổi tay; [x, y, rộng, cao] trong khung gốc 792×910 (đáy quần trùng ảnh gốc)
const GT_POSE = { RAISE: [47, -261, 598, 1170], SLAM: [40, 146, 677, 764] };
for (const k in GT_POSE) { const im = new Image(); im._noMask = true; im.src = 'assets/img/gigachad/GT_' + k + '.webp'; GT_IMG[k] = im; }   // ảnh gốc "Gigachad To" — vẽ nguyên tấm
// 👊 (anh 15/12 tối "ở dưới thì nện, ở ngang tầm thì đấm") ĐẤM NGANG = ảnh đấm thẳng gốc của Gigachad (GC_PUNCH_STRAIGHT 1132×900, cắt ngang đùi như ảnh titan):
//   đặt vào khung titan cho eo (x 395) trùng giữa khung (396), đỉnh đầu y 68 → đáy 910 (tỉ lệ 0.936). Nắm đấm / vai đo trên ảnh → toạ độ so với điểm xoay ở chân.
GT_POSE.PUNCH = [26, 68, 1059, 842];
{ const im = new Image(); im._noMask = true; im.src = 'assets/img/gigachad/GC_PUNCH_STRAIGHT.webp'; GT_IMG.PUNCH = im; }
const GT_FIST = [632, -688], GT_SHO = [154, -655];   // nắm đấm · vai tay đấm (điểm ảnh khung gốc, gốc = giữa mép dưới, ảnh quay mặt phải)
const GT_PL0 = -0.35, GT_PL1 = 0.5;                   // giới hạn nghiêng thân khi đấm (rad, + = gập chéo xuống phía địch)
const GT_PR = 0.07, GT_PLX = 0.35;                   // bán kính nắm đấm (× H) · trượt thân tối đa (tiến / lùi, × H)
let gtFx = [];               // hố nện / bụi / mảnh đá
let gtSteam = [];            // hơi nước (chỉ để vẽ)
function _gtReset() { _gtRiseStop(); gtFx = []; gtSteam = []; }
function _gtH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function _gtOn(f) { return !!(f && f._gt); }
function _gtSc() { return H * GT_HK / GT_SPR.H; }                 // đơn vị thế giới / 1 điểm ảnh khung gốc
function _gtBase(f) { return f.y + f.size * 0.85; }               // mép dưới ảnh (đùi) — đứng trên sàn
function _gtOrigin(f) { const s = _gtSc(), G = f._gt, dip = G ? (G.dip || 0) : 0; return { x: f.x - GT_SPR.W * s / 2, y: _gtBase(f) - GT_SPR.H * s + dip, s }; }

// ---------- đếm đòn → hoá titan ----------
function _gtOnHit(f) {   // gọi mỗi lần Gigachad ăn 1 đòn tấn công thật (takeDamage, không tính cháy/độc)
  if (f._gt || f.dead) return;
  f._gtHits = (f._gtHits || 0) + 1;
  if (f._gtHits >= GT_HITS && f.hp > 0) _gtStart(f);
  else _gtHpCheck(f);
}
// 🎺 (anh 15/12 "nhạc chậm quá, còn 1 hit nữa hoá thì cho nhạc luôn") còn ĐÚNG 1 đòn là hoá (theo dame đòn vừa ăn, hoặc còn 1 đòn là đủ GT_HITS) → bật khúc DÂNG; hoá thì ngắt, vào thẳng khúc cao trào
let _gtRise = null;
function _gtRiseStop() { if (_gtRise) { try { _gtRise.pause(); } catch (e) {} _gtRise = null; } }
function _gtRiseCheck(f) {
  if (!f || f._gt || f._gtDone || f._gtRose || f.dead || f.hp <= 0) return;
  const d = (f._gtHpL === undefined ? f.hp : f._gtHpL) - f.hp; f._gtHpL = f.hp; if (d >= 15) f._gtHitD = d;   // đòn thật gần nhất (bỏ cháy / độc lặt vặt)
  if (!f._gtHitD || (f.hp - f._gtHitD > f.maxHp * GT_HP && (f._gtHits || 0) < GT_HITS - 1)) return;
  f._gtRose = 1; _gtRise = playSample('gc_aot4', 0.9);   // 🎺 (anh 15/12) khúc dâng = AOT bài 4 'Attack on Titan' (Sawano), thay khúc dâng XL-TT
}
function _gtHpCheck(f) { if (f && !f._gt && !f._gtDone && !f.dead && f.hp > 0 && f.hp <= f.maxHp * GT_HP) _gtStart(f); else _gtRiseCheck(f); }   // gọi mỗi nhịp (moveLogic) + sau mỗi đòn ăn
function _gtStart(f) {
  if (f._gt || f._gtDone || f.dead) return;   // ⛔ chỉ hoá 1 lần (đủ 20 đòn + tụt 50% máu cùng lúc cũng chỉ 1)
  f._gtDone = 1;
  f._gt = { ph: 'morph', t: 0, atk: null, cd: 10, lean: 0, lx: 0, dip: 0, snd: {} };
  f.size = (f._gcBaseSize || f.size) * GIGACHAD_BIG_MUL;   // hitbox titan
  f.vx = 0; f.vy = 0;
  { const s = _gtSc(), hw = GT_SPR.W * s * 0.32; f.x = Math.max(hw, Math.min(W - hw, f.x)); }   // đứng gọn trong sân (thân vẫn tràn qua mép trên → vỡ mép)
  battleFreezeTimer = Math.max(battleFreezeTimer || 0, GT_MORPH);
  playSample('gc_titan_morph', 1.0);   // ⚡ sét đánh + nổ biến hình (AOT)
  _gtRiseStop(); f._gt.snd.mus = 1; _gtMusic = playSample('gc_aot_theme', 0.9);   // 🎺 (anh 15/12) XL-TT (Sawano): CAO TRÀO nổ ngay lúc sét đánh · (anh 15/12 tối "nhạc phát to hẳn lên") TO SUỐT 18s, bỏ đoạn nhỏ dần + SND_MUSIC_BOOST
  addShake(16, 20); hitStopFrames = Math.max(hitStopFrames || 0, 2);
  const b = _gtBase(f); _fdAdd('pit', f.x, b - f.size * 0.2, f.size * 2.4, (f.x * 7 + b * 13) | 0);   // sét đánh lõm sàn
}
function _gtMorphStep(f) {   // chạy TRONG lúc cả trận đứng hình (nhánh battleFreezeTimer của loop)
  const G = f._gt; if (!G || G.ph !== 'morph') return;
  G.t++;
  if (G.t === 78 && !G.snd.roar) { G.snd.roar = 1; playSample('gigachad_roar', 0.95); addShake(12, 24); }   // 🗿 gầm titan (lúc thịt phủ kín, da bắt đầu mọc)
  if (G.t % 10 === 0) addShake(5, 8);
  if (G.t >= GT_MORPH) { G.ph = 'go'; G.t = 0; }
}
let _gtMusic = null;

// ---------- trận: đi + nện ----------
// trả true = đã tự lo di chuyển (đang nện / khống chế) → moveLogic dừng ở đây
function _gtMove(f) {
  const G = f._gt; if (!G) return false;
  if (G.ph === 'morph') { f.vx = 0; f.vy = 0; return true; }
  G.t++;
  if ((f.stun || 0) > 0 || (typeof _hardCC === 'function' && _hardCC(f))) { if (G.atk) _gtHome(G); G.atk = null; f.vx = 0; f.vy = 0; return true; }
  if (G.cd > 0) G.cd--;
  const A = G.atk;
  if (A) {
    f.vx = 0; f.vy = 0; A.t++;
    const e = A.e;
    if (A.k === 'punch') {
      if (A.t <= GT_WIND && e && !e.dead) { const P = _gtPunchAim(f, e); if (P) Object.assign(A, P); A.tx = e.x; A.ty = e.y; }   // bám mục tiêu tới lúc tung đấm
      if (A.t === Math.max(1, GT_WIND + GT_SLAM - 15)) playSample('cine_haki_hit', 0.85, 0.6, 1.15);   // 👊 cùng tiếng va của titan (cùng nhân vật được lặp), cao + gọn hơn cú nện, đỉnh rơi đúng lúc nắm đấm tới
      if (A.t === GT_WIND + GT_SLAM) _gtPunchImpact(f, A);
    } else {
    if (A.t <= GT_WIND && e && !e.dead) { A.tx = e.x; A.ty = e.y + (e.size || 30) * 0.4; }   // bám mục tiêu tới lúc bắt đầu nện
    if (A.t === Math.max(1, GT_WIND + GT_SLAM - 15)) playSample('cine_haki_hit', 1.0, 0.9);   // đỉnh tiếng (0.26s) rơi đúng lúc nắm đấm chạm sàn
    if (A.t === GT_WIND + GT_SLAM) _gtImpact(f, A);
    }
    if (A.t >= GT_WIND + GT_SLAM + GT_HOLD + GT_BACK) { G.atk = null; G.cd = GT_CD; }
    return true;
  }
  const e = f.enemy;
  if (e && !e.dead && G.cd <= 0 && _gtInReach(f, e)) { G.atk = { k: 'slam', t: 0, e, tx: e.x, ty: e.y }; f.vx = 0; f.vy = 0; f.actionState = 'attack'; f.actionTimer = GT_WIND + GT_SLAM + GT_HOLD; return true; }
  if (e && !e.dead && G.cd <= 0) { const P = _gtPunchAim(f, e); if (P) { G.atk = Object.assign({ k: 'punch', t: 0, e, tx: e.x, ty: e.y }, P); f.vx = 0; f.vy = 0; f.actionState = 'attack'; f.actionTimer = GT_WIND + GT_SLAM + GT_HOLD; return true; } }   // 👊 địch ngang tầm → đấm
  return false;   // không nện → đi như thường (moveLogic chung, chậm 25%)
}
function _gtHome(G) { G.lean = 0; G.lx = 0; G.dip = 0; }
// 👊 ngắm đấm: tìm góc nghiêng thân (quanh chân) cho nắm đấm ngang đúng tầm cao của địch, rồi trượt thân (≤ GT_PLX·H) cho nắm đấm tới đúng chỗ địch
function _gtFistAt(f, dir, lean, lx) {
  const s = _gtSc(), px = f.x + lx, py = _gtBase(f), c = Math.cos(lean), sn = Math.sin(lean);
  const rot = (p) => { const x = p[0] * dir * s, y = p[1] * s; return [px + x * c - y * sn, py + x * sn + y * c]; };
  return { fist: rot(GT_FIST), sho: rot(GT_SHO) };
}
function _gtPunchAim(f, e) {   // sân dọc hẹp (W ≈ 0.56H) mà tay titan dài ~H → ngắm để CẢ CÁNH TAY (vai → nắm đấm) quét trúng địch: thử góc nghiêng × trượt thân, lấy cách ít trượt + ít nghiêng nhất
  if (!e || e.dead) return null;
  const dx = e.x - f.x; if (Math.abs(dx) < H * 0.1) return null;   // sát ngay trên / dưới → để nện / đi tới
  const dir = Math.sign(dx), pad = (e.size || 20) * 0.8, R = H * GT_PR;
  let best = null;
  for (let a = 0; a <= 15; a++) {
    const lx = (a % 2 ? 1 : -1) * Math.ceil(a / 2) * H * GT_PLX / 7.5 * dir;   // 0, +, −, ++, −− … (ưu tiên đứng yên)
    if (f.x + lx < 0 || f.x + lx > W) continue;                              // chân không ra khỏi sân
    for (let k = 0; k <= 29; k++) {
      const l = GT_PL0 + (GT_PL1 - GT_PL0) * k / 29, P = _gtFistAt(f, dir, dir * l, lx);
      const dF = Math.hypot(P.fist[0] - e.x, P.fist[1] - e.y), dA = _gtSegD(e.x, e.y, P.sho, P.fist);
      if (dF > R + pad && dA > R * 0.6 + pad) continue;
      const c = Math.abs(lx) / H * 2 + Math.abs(l) * 1.5 + dA / H;
      if (!best || c < best.c) best = { c, lean: dir * l, lxP: lx };
    }
    if (best) break;
  }
  return best ? { dir, lean: best.lean, lxP: best.lxP } : null;
}
function _gtSegD(x, y, a, b) { const vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / L)); return Math.hypot(x - a[0] - vx * u, y - a[1] - vy * u); }
function _gtPunchImpact(f, A) {   // 💥 trúng: nắm đấm + cả cánh tay (vai → nắm đấm) — mọi địch trong tầm đều dính, văng lùi theo hướng cú đấm
  const d = Math.round(GT_DMG * (f._gcDmgMul || 1)), P = _gtFistAt(f, A.dir, A.lean, A.lxP), R = H * GT_PR;
  const a = Math.atan2(P.fist[1] - P.sho[1], P.fist[0] - P.sho[0]);
  const hit = (u, pad) => Math.hypot(u.x - P.fist[0], u.y - P.fist[1]) <= R + pad || _gtSegD(u.x, u.y, P.sho, P.fist) <= R * 0.6 + pad;
  _frBiteSilent = true;
  try {
    for (const u of fighters) { if (u === f || u.dead || u.team === f.team) continue; if (hit(u, u.size * 0.8)) { const h0 = u.hp; u.takeDamage(d, f); if (u.hp < h0 || u.dead) { _gcStack(f); if (typeof _jyKnock === 'function') _jyKnock(u, a, d); } } }
    for (const arr of _hpSummonArrays()) for (const u of arr) { if (!u || u.dead || u.team === f.team || (u.hp !== undefined && u.hp <= 0)) continue; if (hit(u, u.size || 20)) _summonTakeDamage(u, d, f); }
  } finally { _frBiteSilent = false; }
  let fxX = P.fist[0], fxY = P.fist[1]; const e = A.e;   // ✨ chớp trúng đòn đặt ĐÚNG chỗ tay chạm mục tiêu (sân hẹp: hay trúng bằng cẳng / bắp tay, nắm đấm vươn ra ngoài mép)
  if (e && Math.hypot(e.x - fxX, e.y - fxY) > R + (e.size || 20)) { const vx = P.fist[0] - P.sho[0], vy = P.fist[1] - P.sho[1], u = Math.max(0, Math.min(1, ((e.x - P.sho[0]) * vx + (e.y - P.sho[1]) * vy) / (vx * vx + vy * vy || 1))); fxX = P.sho[0] + vx * u; fxY = P.sho[1] + vy * u; }
  gtFx.push({ k: 'punch', x: fxX, y: fxY, a, R, b: tick });
  addShake(12, 12); hitStopFrames = Math.max(hitStopFrames || 0, 3);
}
function _gtInReach(f, e) { const b = _gtBase(f); return Math.abs(e.x - f.x) <= H * 0.5 && e.y >= b - H * 0.3 && e.y <= b + H * 0.22; }   // CHỈ nện đối thủ dưới chân / trước mặt (đánh hướng XUỐNG)
function _gtImpact(f, A) {
  // 💥 (anh 15/12) AOE: MỌI địch (meme + quân triệu hồi) trong tầm CỠ NẮM TAY titan đều dính — vùng = đôi nắm tay (khung SLAM rộng ~312px / 910 → bán kính ~0.17H)
  //   tính ở 2 chỗ: điểm nện (hố) + chỗ đôi nắm tay thật sự chạm sàn theo tư thế gập (xoay quanh chân) — mỗi địch chỉ dính 1 lần
  const d = Math.round(GT_DMG * (f._gcDmgMul || 1)), R = H * 0.17, x = A.tx, y = A.ty;
  _gtPose(f);
  const G = f._gt, o = _gtOrigin(f), s = o.s, px = o.x + GT_SPR.W * s / 2 + G.lx, py = o.y + GT_SPR.H * s;
  const fx0 = -18 * s, fy0 = -62 * s, c = Math.cos(G.lean), sn = Math.sin(G.lean);   // tâm đôi nắm tay trong khung SLAM (so với điểm xoay ở chân)
  const pts = [[x, y], [px + fx0 * c - fy0 * sn, py + fx0 * sn + fy0 * c]];
  const near = (u, pad) => pts.some(q => Math.hypot(u.x - q[0], u.y - q[1]) <= R + pad);
  _frBiteSilent = true;
  try {
    for (const u of fighters) { if (u === f || u.dead || u.team === f.team) continue; if (near(u, u.size * 0.8)) { const h0 = u.hp; u.takeDamage(d, f); if (u.hp < h0 || u.dead) _gcStack(f); } }
    for (const arr of _hpSummonArrays()) for (const u of arr) { if (!u || u.dead || u.team === f.team || (u.hp !== undefined && u.hp <= 0)) continue; if (near(u, u.size || 20)) _summonTakeDamage(u, d, f); }
  } finally { _frBiteSilent = false; }
  const sd = ((tick * 2654435761) ^ (f.slotIdx * 97)) >>> 0;
  _fdAdd('pit', x, y, R * 1.05, sd);                                   // 🪨 sàn lõm hố (ảnh Blender)
  gtFx.push({ k: 'slam', x, y, R, b: tick, sd });
  addShake(18, 18); hitStopFrames = Math.max(hitStopFrames || 0, 4);
}

// ---------- tư thế đòn: cả thân nghiêng quanh chân (kiểu Titan Cat) ----------
function _gtEase(u) { return u * u * (3 - 2 * u); }
function _gtPose(f) {   // → G.lean (rad, + = đầu ngả sang phải) · G.lx (trượt ngang về phía địch) · G.dip (lún xuống)
  const G = f._gt, A = G.atk;
  if (!A) { G.lean = Math.sin(tick * 0.05) * 0.012; G.lx = 0; G.dip = 0; return; }   // đứng thở nhẹ
  if (A.k === 'punch') {   // 👊 ngả ra sau lấy đà → tung đấm: thân nghiêng tới góc ngắm + trượt về phía địch → giữ → về thẳng
    const t = A.t, back = -A.dir * 0.1, L = A.lean, X = A.lxP;
    if (t <= GT_WIND) { const u = _gtEase(Math.min(1, t / (GT_WIND * 0.8))); G.lean = back * u; G.lx = -X * 0.1 * u; }
    else if (t <= GT_WIND + GT_SLAM) { const u = Math.pow((t - GT_WIND) / GT_SLAM, 2); G.lean = back + (L - back) * u; G.lx = -X * 0.1 + X * 1.1 * u; }
    else if (t <= GT_WIND + GT_SLAM + GT_HOLD) { G.lean = L; G.lx = X; }
    else { const u = _gtEase(Math.min(1, (t - GT_WIND - GT_SLAM - GT_HOLD) / GT_BACK)); G.lean = L * (1 - u); G.lx = X * (1 - u); }
    G.dip = 0; return;
  }
  const dx = A.tx - f.x, dir = Math.abs(dx) > H * 0.03 ? Math.sign(dx) : (f.facing === 'left' ? -1 : 1);
  const LM = dir * Math.min(0.5, 0.28 + Math.abs(dx) / H * 0.6), back = -dir * 0.11, LX = Math.max(-H * 0.12, Math.min(H * 0.12, dx * 0.3));
  const t = A.t;
  if (t <= GT_WIND) { const u = _gtEase(Math.min(1, t / (GT_WIND * 0.8))); G.lean = back * u; G.lx = -LX * 0.15 * u; G.dip = -H * 0.02 * u; }   // ngả ra sau, nhón lên lấy đà
  else if (t <= GT_WIND + GT_SLAM) { const u = Math.pow((t - GT_WIND) / GT_SLAM, 2); G.lean = back + (LM - back) * u; G.lx = -LX * 0.15 + LX * 1.15 * u; G.dip = -H * 0.02 + H * 0.07 * u; }   // gập chéo xuống (nhanh dần)
  else if (t <= GT_WIND + GT_SLAM + GT_HOLD) { const k = (t - GT_WIND - GT_SLAM) / GT_HOLD; G.lean = LM * (1 - 0.08 * k); G.lx = LX; G.dip = H * 0.05 * (1 - 0.3 * k); }   // ghì
  else { const u = _gtEase(Math.min(1, (t - GT_WIND - GT_SLAM - GT_HOLD) / GT_BACK)); G.lean = LM * 0.92 * (1 - u); G.lx = LX * (1 - u); G.dip = H * 0.035 * (1 - u); }   // đứng thẳng lại
}

// ---------- vẽ ----------
// 🦴 BIẾN HÌNH kiểu AOT (anh 14/12, mẫu Eren hoá titan): XƯƠNG → GÂN → THỊT → DA mọc LẦN LƯỢT, mỗi lớp mọc TỪNG ĐOẠN
//   từ lõi thân toả ra (thân → ngực/vai → đầu, đùi → bắp tay → cẳng tay). Đoạn = trục A→B + nửa bề ngang (toạ độ khung gốc) + độ trễ.
const GT_SEG = [
  [396, 560, 396, 230, 155, 0],    [396, 560, 396, 800, 185, 0],      // lõi thân: lên ngực · xuống hông
  [396, 330, 150, 290, 125, 0.16], [396, 330, 645, 290, 125, 0.16],   // ngực → 2 vai
  [396, 250, 396, 15, 120, 0.3],                                      // cổ → đầu
  [330, 720, 270, 1010, 140, 0.3], [470, 720, 530, 1010, 140, 0.3],   // đùi
  [175, 300, 80, 545, 118, 0.38],  [620, 300, 715, 535, 118, 0.38],   // bắp tay
  [85, 515, 45, 885, 108, 0.62],   [710, 505, 705, 875, 108, 0.62],   // cẳng tay + bàn tay
];
const GT_SEG_D = 0.38;   // mỗi đoạn mọc trong 38% thời gian của lớp
const GT_PH = { SKEL: [4, 40], SINEW: [24, 60], MUSCLE: [44, 82], SKIN: [72, 112] };   // [tick bắt đầu, tick xong] từng lớp
function _gtPhU(t, k) { const p = GT_PH[k]; return Math.max(0, Math.min(1, (t - p[0]) / (p[1] - p[0]))); }
function _gtSegU(p, i) { return Math.max(0, Math.min(1, (p - GT_SEG[i][5]) / GT_SEG_D)); }
function _gtSegPath(o, i, u, seed) {   // nửa đoạn đã mọc: từ gốc A (lùi 25% bề ngang cho liền khớp) tới mặt răng cưa ở u
  const g = GT_SEG[i], s = o.s, ax = o.x + g[0] * s, ay = o.y + g[1] * s, bx = o.x + g[2] * s, by = o.y + g[3] * s, w = g[4] * s;
  const L = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / L, dy = (by - ay) / L, nx = -dy, ny = dx, back = w * 0.25, Lr = L * u;
  ctx.moveTo(ax - dx * back + nx * w, ay - dy * back + ny * w);
  for (let k = 0; k <= 6; k++) { const v = 1 - 2 * k / 6, j = u < 1 ? (_gtH(seed + i * 31 + k * 7) - 0.5) * w * 0.55 : 0; ctx.lineTo(ax + dx * (Lr + j) + nx * w * v, ay + dy * (Lr + j) + ny * w * v); }
  ctx.lineTo(ax - dx * back - nx * w, ay - dy * back - ny * w); ctx.closePath();
}
function _gtLayerImg(o, key) { const im = GT_IMG[key]; if (!im.naturalWidth) return; const L = GT_LAYER[key], s = o.s; ctx.save(); ctx.beginPath(); ctx.rect(o.x - 60 * s, o.y - 80 * s, (GT_SPR.W + 120) * s, (GT_SPR.H + 80) * s); ctx.clip(); ctx.drawImage(im, o.x + L[0] * s, o.y + L[1] * s, L[2] * s, L[3] * s); ctx.restore(); }   // cắt ngang đùi như ảnh gốc
function _gtGrowLayer(o, p, seed, drawFn) {   // vẽ 1 lớp, chỉ trong các đoạn đã mọc (hợp các nửa đoạn = 1 vùng cắt)
  if (p <= 0) return;
  ctx.save(); ctx.beginPath(); let any = false;
  for (let i = 0; i < GT_SEG.length; i++) { const u = _gtSegU(p, i); if (u > 0) { _gtSegPath(o, i, u, seed); any = true; } }
  if (any) { ctx.clip(); drawFn(); }
  ctx.restore();
}
function _gtSinew(o, p) {   // GÂN = lớp cơ đỏ lộ qua các THỚ dọc theo trục từng đoạn (sợi gân bò ra trước, thịt lấp đầy sau)
  if (p <= 0) return;
  const s = o.s;
  for (let i = 0; i < GT_SEG.length; i++) {
    const u = _gtSegU(p, i); if (u <= 0) continue;
    const g = GT_SEG[i], ax = o.x + g[0] * s, ay = o.y + g[1] * s, bx = o.x + g[2] * s, by = o.y + g[3] * s, w = g[4] * s;
    const L = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / L, dy = (by - ay) / L, nx = -dy, ny = dx, n = 8;
    ctx.save(); ctx.beginPath(); _gtSegPath(o, i, Math.min(1, u * 1.12), 53); ctx.clip();
    ctx.beginPath();
    for (let k = 0; k < n; k++) {   // 8 thớ gân, mỗi thớ dài ngắn khác nhau (bò ra không đều)
      const c = -1 + (2 * k + 1) / n, hw = w / n * 0.42, len = L * u * (0.75 + 0.35 * _gtH(i * 17 + k * 5)) + w * 0.3, x0 = ax - dx * w * 0.25 + nx * w * c, y0 = ay - dy * w * 0.25 + ny * w * c;
      ctx.moveTo(x0 + nx * hw, y0 + ny * hw); ctx.lineTo(x0 + dx * len + nx * hw * 0.4, y0 + dy * len + ny * hw * 0.4); ctx.lineTo(x0 + dx * len - nx * hw * 0.4, y0 + dy * len - ny * hw * 0.4); ctx.lineTo(x0 - nx * hw, y0 - ny * hw); ctx.closePath();
    }
    ctx.clip(); _gtLayerImg(o, 'MUSCLE'); ctx.restore();
  }
}
function _gtFiberFx(o, t) {   // 🩸 thớ thịt đỏ BẮN RA ở mặt đang mọc (như mẫu) + tàn lửa cam — gọn, nét phẳng
  const s = o.s, pS = _gtPhU(t, 'SINEW'), pM = _gtPhU(t, 'MUSCLE'), p = Math.max(pS, pM); if (p <= 0 || pM >= 1) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < GT_SEG.length; i++) {
    const u = _gtSegU(pM > 0 ? pM : pS, i); if (u <= 0.02 || u >= 1) continue;
    const g = GT_SEG[i], ax = o.x + g[0] * s, ay = o.y + g[1] * s, bx = o.x + g[2] * s, by = o.y + g[3] * s, w = g[4] * s;
    const L = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / L, dy = (by - ay) / L, nx = -dy, ny = dx, fx = ax + dx * L * u, fy = ay + dy * L * u;
    for (let k = 0; k < 4; k++) {
      const h = _gtH(i * 41 + k * 13 + (t >> 1)), c = (h - 0.5) * 1.7, len = w * (0.5 + 0.8 * _gtH(i * 7 + k * 3 + t)), x0 = fx + nx * w * c * 0.6, y0 = fy + ny * w * c * 0.6;
      const ex = x0 + dx * len + nx * w * c * 0.5, ey = y0 + dy * len + ny * w * c * 0.5, mx = (x0 + ex) / 2 + nx * w * 0.25 * (h - 0.5), my = (y0 + ey) / 2 + ny * w * 0.25 * (h - 0.5);
      ctx.globalAlpha = 0.85; ctx.strokeStyle = k & 1 ? '#e53935' : '#b71c1c'; ctx.lineWidth = s * (5 + 5 * _gtH(i + k * 9));
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    }
  }
  for (let k = 0; k < 16; k++) {   // tàn lửa cam bay lên quanh thân
    const ph = (_gtH(k * 19) + t / 70) % 1, x = o.x + GT_SPR.W * s * (0.05 + 0.9 * _gtH(k * 23)), y = o.y + GT_SPR.H * s * (1 - ph * 1.05);
    ctx.globalAlpha = 0.9 * Math.sin(ph * Math.PI); ctx.fillStyle = k & 1 ? '#ffb74d' : '#ff8a65'; ctx.beginPath(); ctx.arc(x, y, s * (4 + 4 * _gtH(k * 5)), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function _gtSkinAt(o, lean, lx, alpha, pose, flip) {   // ảnh gốc (hoặc khung tư thế), xoay quanh điểm giữa mép dưới (chân) · flip = lật ngang (đấm sang trái)
  const pim = pose && GT_IMG[pose], im = pim && pim.naturalWidth ? pim : GT_IMG.SKIN; if (!im.naturalWidth) return;
  const b = im === GT_IMG.SKIN ? [0, 0, GT_SPR.W, GT_SPR.H] : GT_POSE[pose];
  const s = o.s, px = o.x + GT_SPR.W * s / 2 + lx, py = o.y + GT_SPR.H * s;
  ctx.save(); if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.translate(px, py); ctx.rotate(lean); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, (b[0] - GT_SPR.W / 2) * s, (b[1] - GT_SPR.H) * s, b[2] * s, b[3] * s);
  ctx.restore();
}
function _gtPoseKey(A) {   // khung theo pha: lấy đà = GIƠ TAY · gập xuống + ghì + nửa đầu đứng dậy = NỆN · còn lại = ảnh gốc
  if (!A) return null; const t = A.t;
  if (A.k === 'punch') return t > GT_WIND - 2 && t <= GT_WIND + GT_SLAM + GT_HOLD + GT_BACK * 0.5 ? 'PUNCH' : null;
  if (t <= GT_WIND) return t >= 2 ? 'RAISE' : null;
  if (t <= GT_WIND + GT_SLAM + GT_HOLD + GT_BACK * 0.5) return t <= GT_WIND + 2 ? 'RAISE' : 'SLAM';
  return null;
}
function _gtSkin(f, o, G) {
  const A = G.atk;
  if (A && A.t > GT_WIND && A.t <= GT_WIND + GT_SLAM + 2) {   // 💨 bóng mờ quệt theo cú gập người (pha nhanh)
    const t0 = A.t, keep = [G.lean, G.lx, G.dip];
    for (let k = 2; k >= 1; k--) { A.t = Math.max(GT_WIND, t0 - k * 2); _gtPose(f); const oo = _gtOrigin(f); _gtSkinAt(oo, G.lean, G.lx, 0.2 / k, _gtPoseKey(A), A.k === 'punch' && A.dir < 0); }
    A.t = t0; [G.lean, G.lx, G.dip] = keep;
  }
  _gtSkinAt(o, G.lean, G.lx, 1, _gtPoseKey(A), !!(A && A.k === 'punch' && A.dir < 0));
}
function _gtDraw(f) {   // gọi trong draw() của Fighter (toạ độ sân), thân thường vẽ trong suốt (TG_BLANK)
  const G = f._gt; if (!G || f.dead) return; if (f._elHide && _elSeize) { _elBigBody(f); return; }   // _elHide: đang bị xúc tu Evil Larry kéo căng, thân do _elBigDraw vẽ
  if (G.ph !== 'morph') _gtPose(f);
  const o = _gtOrigin(f), s = o.s, W0 = GT_SPR.W * s, H0 = GT_SPR.H * s;
  let top = o.y;
  if (G.ph === 'morph') {
    const t = G.t, pB = _gtPhU(t, 'SKEL'), pG = _gtPhU(t, 'SINEW'), pM = _gtPhU(t, 'MUSCLE'), pK = _gtPhU(t, 'SKIN');
    const jit = t < 96 ? (_gtH(t * 31) - 0.5) * s * 8 : 0, under = pK > 0.75 ? 1 - (pK - 0.75) / 0.25 : 1;   // rung bần bật lúc mọc · lớp dưới mờ dần khi da gần kín
    ctx.save(); ctx.translate(jit, 0);
    if (under > 0) {
      ctx.save(); ctx.globalAlpha *= under;
      _gtGrowLayer(o, pB, 11, () => _gtLayerImg(o, 'SKEL'));     // 🦴 xương
      _gtSinew(o, pG);                                            // 🧵 gân
      _gtGrowLayer(o, pM, 23, () => _gtLayerImg(o, 'MUSCLE'));   // 🥩 thịt
      ctx.restore();
    }
    _gtFiberFx(o, t);
    _gtGrowLayer(o, pK, 37, () => _gtSkinAt(o, 0, 0, 1));        // 🗿 da (ảnh gốc)
    ctx.restore();
    top = o.y + H0 * (1 - _gtEase(Math.min(1, pB * 1.6)));
  } else _gtSkin(f, o, G);
  // khung hình THẬT (máy quay / phá mép sân / thanh máu)
  f._gcVis = { x: f.x, y: top + (o.y + H0 - top) / 2, w: W0 * 0.92, h: o.y + H0 - top, fl: false };
  f._gtHalf = Math.max(f.size, f.y - top);
  f._gtHeadY = Math.max(top, o.y + 150 * s);   // tâm đầu (sao choáng bay quanh đầu)
}
// 🌫️ hơi nước AOT + chân khuất trong hơi (che vết cắt ngang đùi của ảnh) — vẽ SAU thân
let _gtPuffC = null;
function _gtPuff() {
  if (_gtPuffC) return _gtPuffC;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { const x = 40 + _gtH(i * 3) * 48, y = 40 + _gtH(i * 5 + 1) * 48, r = 26 + _gtH(i * 7 + 2) * 22, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.32)'); gr.addColorStop(0.55, 'rgba(240,240,245,0.12)'); gr.addColorStop(1, 'rgba(230,230,240,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  return (_gtPuffC = c);
}
function _gtSteamDraw() {
  const P = _gtPuff();
  for (const f of fighters) {
    const G = f && f._gt; if (!G || f.dead) continue;
    const o = _gtOrigin(f), s = o.s, W0 = GT_SPR.W * s, H0 = GT_SPR.H * s, morph = G.ph === 'morph', base = o.y + H0;
    const rate = morph ? 3 : (tick & 1), frz = (battleFreezeTimer > 0 && !morph) || hitStopFrames > 0;
    if (!frz) for (let i = 0; i < rate; i++) {   // sinh hơi: chân (che vết cắt) + vai / đầu
      const h = _gtH(tick * 17 + i * 101 + f.slotIdx * 7), h2 = _gtH(tick * 29 + i * 53), atBase = morph ? h2 < 0.55 : h2 < 0.7;
      const side = h < 0.5 ? 0.08 + 0.14 * h : 0.78 + 0.14 * h;   // vai / sườn 2 bên (giữa thân để lộ cho thấy xương → thịt → da)
      const x = atBase ? o.x + W0 * (0.15 + 0.7 * h) : o.x + W0 * side, y = atBase ? base - H0 * 0.03 * h2 : o.y + H0 * (0.12 + 0.45 * h2);
      gtSteam.push({ x, y, vx: (h - 0.5) * (morph ? 3 : 0.8), vy: -(morph ? 1.6 + 2.4 * h2 : 0.5 + 0.6 * h2), r: s * (morph ? 45 + 60 * h2 : 40 + 45 * h2), life: 0, max: morph ? 46 : 64, a: morph ? 0.7 : (atBase ? 0.8 : 0.4) });
    }
    if (G.ph === 'morph' && G.t < 12 && !frz) for (let i = 0; i < 2; i++) { const h = _gtH(tick * 41 + i * 7); gtSteam.push({ x: f.x + (h - 0.5) * W0 * 0.8, y: base - H0 * 0.05, vx: (h - 0.5) * 10, vy: -1.5 - 2 * h, r: s * 110, life: 0, max: 36, a: 0.8 }); }   // 💥 nổ hơi lúc sét đánh
  }
  if (!gtSteam.length) return;
  const frz = hitStopFrames > 0;
  ctx.save();
  for (let i = gtSteam.length - 1; i >= 0; i--) {
    const p = gtSteam[i]; if (!frz) { p.life++; p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.r *= 1.012; }
    if (p.life >= p.max) { gtSteam.splice(i, 1); continue; }
    const u = p.life / p.max; ctx.globalAlpha = p.a * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85);
    ctx.drawImage(P, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  }
  ctx.restore();
  if (gtSteam.length > 220) gtSteam.splice(0, gtSteam.length - 220);
}
// ⚡ sét + chớp trắng lúc bắt đầu biến hình (toạ độ sân, vẽ trên cùng lớp hiệu ứng)
function _gtBoltDraw() {
  for (const f of fighters) {
    const G = f && f._gt; if (!G || G.ph !== 'morph' || G.t > 14) continue;
    const t = G.t, b = _gtBase(f), x0 = f.x, yT = b - H * 2.2, n = 14;
    ctx.save(); ctx.globalAlpha = t < 8 ? 1 : 1 - (t - 8) / 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x0 + (i && i < n ? (_gtH(i * 19 + (t >> 1) * 3) - 0.5) * H * 0.16 : 0), yT + (b - f.size * 0.3 - yT) * u]); }
    for (const [w, c] of [[H * 0.05, 'rgba(255,236,140,0.35)'], [H * 0.022, '#ffe082'], [H * 0.008, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    ctx.restore();
  }
}
function _gtFlashScreen() {   // loé trắng toàn khung 3 nhịp đầu (gọi ở lớp màn hình)
  for (const f of fighters) { const G = f && f._gt; if (!G || G.ph !== 'morph' || G.t > 5) continue; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = G.t < 3 ? 0.9 : 0.9 * (1 - (G.t - 3) / 3); ctx.fillStyle = '#fffbe6'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
}
// 💥 cú nện: bụi đá toả quanh nắm đấm + mảnh sàn văng (VFX gọn: 1 lớp bụi + mảnh đá)
function _gtFxDraw() {
  if (!gtFx.length) return;
  gtFx = gtFx.filter(o => tick - o.b < 46);
  for (const o of gtFx) {
    const t = tick - o.b, u = t / 46, P = _gtPuff();
    if (o.k === 'punch') {   // 👊 gọn: loé trắng ở nắm đấm + 5 vạch gió dọc hướng đấm (không bụi / đá — đấm giữa không trung)
      if (t > 16) continue; const k = t / 16, c = Math.cos(o.a), sn = Math.sin(o.a);
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); ctx.fillStyle = '#fffbea'; ctx.beginPath(); ctx.arc(o.x, o.y, o.R * (0.7 + 0.8 * k), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, o.R * 0.07);
      for (let i = 0; i < 5; i++) { const off = (i - 2) * o.R * 0.35, L = o.R * (1.2 + 0.5 * _gtH(o.b + i)), d0 = o.R * (0.9 + 1.4 * k), x0 = o.x + c * d0 - sn * off, y0 = o.y + sn * d0 + c * off;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + c * L, y0 + sn * L); ctx.stroke(); }
      ctx.restore(); continue;
    }
    ctx.save();
    if (t < 5) { ctx.globalAlpha = 0.55 * (1 - t / 5); ctx.fillStyle = '#fffbea'; ctx.beginPath(); ctx.ellipse(o.x, o.y, o.R * (0.6 + t * 0.12), o.R * (0.32 + t * 0.06), 0, 0, Math.PI * 2); ctx.fill(); }   // loé sáng nhẹ đúng điểm nện
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + _gtH(o.sd + i) * 0.5, d = o.R * (0.4 + 1.3 * (1 - Math.pow(1 - Math.min(1, t / 20), 2))) * (0.8 + 0.4 * _gtH(o.sd + i * 3)), r = o.R * (0.5 + 0.5 * u);
      ctx.globalAlpha = Math.min(1, 1.6 * (1 - u)); ctx.drawImage(P, o.x + Math.cos(a) * d - r, o.y + Math.sin(a) * d * 0.55 - r, r * 2, r * 2); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + 0.8 * _gtH(o.sd + i * 5)), v = o.R * (0.08 + 0.06 * _gtH(o.sd + i * 9)), k = Math.min(t, 34);
      const x = o.x + Math.cos(a) * v * k, y = o.y + Math.sin(a) * v * k + 0.012 * o.R * k * k; _fdChunk('floor', o.sd + i, x, y, o.R * (0.22 + 0.16 * _gtH(o.sd + i * 11)), k * 0.2 * (_gtH(i) - 0.5), t < 30 ? 1 : (46 - t) / 16); }
    ctx.restore();
  }
}
// 🎥 khung bao trọn titan cho máy quay (thay _gcCamBox cũ)
function _gtCamBox(f) { if (!_gtOn(f) || f.dead) return null; const o = _gtOrigin(f), s = o.s; return { x0: o.x + 40 * s, x1: o.x + (GT_SPR.W - 40) * s, y0: o.y - 34, y1: o.y + GT_SPR.H * s }; }
