// 🐈 ===== FLOPPA — BIG FLOPPA (anh 21/12) — khối FP_* / _fp* =====
// Meme: Big Floppa, con linh miêu (caracal) thật — ẢNH GỐC từ Wikimedia Commons (ảnh của @prozhony, CC BY-SA 4.0:
//   Big_Floppa_1791 = đứng thường · Big_Floppa_1793 = há miệng kêu / ăn · Big_Floppa_33 = nhe nanh lúc đánh).
//   3 ảnh tách nền rồi GHÉP CÙNG 1 KHUNG (mặt cùng cỡ theo khoảng cách 2 mắt, mũi cùng chỗ) → đổi khung không nhảy.
// Ý tưởng bộ chiêu: game Roblox "Raise a Floppa 2" (anh gửi spec 21/12) — chỉ lấy Ý, không chép hình của game.
//   • Meow: mỗi 1s kêu "meow :3" (chữ nhỏ cạnh miệng + há miệng 0.3s). Đang đánh / ăn / bị khống chế thì im.
//   • Đòn chạm: thân chạm địch 15 dame (mỗi 0.6s). Có bảo vật → 40 (vung kiếm).
//   • FLOPPA FURY mỗi 5s (anh không cho số; 6s thua Huh Cat 0/6, còn ~200 máu → 5s): gầm, lao tới, tát liên 4 nhát × 50 = 200 → gắn DẤU VUỐT 5s lên địch.
//     Đòn Floppa trúng con mang dấu +10% dame (trúng thì làm mới dấu).
//   • FLOPPA FOOD mỗi 10s (chỉ khi đã mất máu): bát thức ăn hiện ra, cúi ăn 0.5s ("Пельмени"), hồi 150.
//   • BẢO VẬT (≤300 máu, 1 lần / trận): khiên + kiếm rơi từ trên xuống gắn vào người — khiên giảm 30% mọi dame nhận, kiếm đòn chạm 15 → 40.
// Đồng hồ = bước logic (72 / giây thật, _egTps()) → sim.js / render-match ra cùng trận. Phần VẼ không dùng Math.random.
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const FP = { HP_ART: 300, TOUCH: 15, TOUCH_ART: 40, TOUCH_CD_S: 0.6, FURY_CD_S: 5, FURY_FIRST_S: 1.5, SLAP: [50, 50, 50, 50], SLAP_EVERY: 11,
  DASH_MAX_S: 0.55, MARK_S: 5, MARK_K: 1.1, FOOD_CD_S: 10, FOOD_FIRST_S: 10, FOOD_HEAL: 150, EAT_S: 0.5, EAT_HEAL_AT: 0.72, FOOD_GROW: 0.10, GROW_S: 0.22,
  MEOW_S: 1, MEOW_SHOW_S: 0.3, ATK_SHOW_S: 0.25, SHIELD_K: 0.7, EQUIP_T: 16 };
const FP_IMG = {};
const FP_VIS_MUL = 1.25;   // ảnh bán thân rộng ngang (2 tai xoè) → phần HÌNH to thêm 25% cho đầu bằng cỡ meme khác (hitbox giữ nguyên)
for (const [k, s] of [['idle', 'FP_IDLE'], ['meow', 'FP_MEOW'], ['atk', 'FP_ATK'], ['sword', 'FP_SWORD'], ['shield', 'FP_SHIELD'], ['bowl', 'FP_BOWL']]) {
  const im = new Image(); im._noMask = true; if (k === 'idle' || k === 'meow' || k === 'atk') im._fpv = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/floppa/' + s + '.webp'; FP_IMG[k] = im; }
let fpFx = [];        // chữ meow · dấu tát · vệt lao · bảo vật rơi · loé khiên
let fpMarked = [];    // các con đang mang Dấu Vuốt (Fighter hoặc quân triệu hồi)

const _fpOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _fpU = () => W / 480;
const _fpS2 = s => Math.round(s * _egTps());   // giây → bước logic
const _fpEase = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
function _fpS(f) { return f._fp || (f._fp = { cd: _fpS2(FP.FURY_FIRST_S), food: _fpS2(FP.FOOD_FIRST_S), meow: _fpS2(FP.MEOW_S), meowN: 0, meowShow: 0, atkShow: 0, touch: 0,
  fury: null, eat: null, art: false, artT: 0, swing: 0 }); }
function _fpFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _fpFoes(f) { return [...fighters.filter(o => _fpFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _fpTarget(f) { let e = null, bd = 1e9; for (const o of _fpFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _fpGap(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _fpFace(f) { return f._lastFacingLeft ? -1 : 1; }
function _fpBusy(f) { const B = f._fp; return !!(B && (B.fury || B.eat)); }
function _fpBox(f) { const m = f.size * 1.1 + 4 * _fpU(); return { x0: m, x1: W - m, y0: m, y1: H - m }; }
// gây dame (+10% nếu đang mang Dấu Vuốt, trúng thì làm mới dấu)
function _fpHit(f, o, dmg) {
  if ((o._fpMarkT || 0) > 0) { dmg *= FP.MARK_K; o._fpMarkT = _fpS2(FP.MARK_S); }
  if (fighters.includes(o)) o.takeDamage(dmg, f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(o, dmg, f); }
function _fpMark(o) { o._fpMarkT = _fpS2(FP.MARK_S); if (!fpMarked.includes(o)) fpMarked.push(o); }

// ───────── TICK từng con (gọi trong _updateCore, chạy cả lúc choáng → tự kiểm khống chế)
function _fpTick(f) { const B = _fpS(f);
  if (f.dead) { B.fury = null; B.eat = null; return; }
  if (B.meowShow > 0) B.meowShow--; if (B.atkShow > 0) B.atkShow--; if (B.swing > 0) B.swing--; if (B.art) B.artT++;
  if ((f._introLock || 0) > 0) return;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  // 🗡️🛡️ bảo vật: ≤300 máu → 1 lần / trận (rơi xuống kể cả lúc đang bị choáng)
  if (!B.art && f.hp > 0 && f.hp <= FP.HP_ART) { B.art = true; B.artT = 0; fpFx.push({ k: 'equip', f, t: 0, T: FP.EQUIP_T + 20 }); }
  if (B.art && B.artT === FP.EQUIP_T) { playSample('kn_forcefield', 0.9); addShake(4, 8); }
  if (cc) return;   // bị choáng / khống chế: Fury + bữa ăn TẠM DỪNG (hết choáng đánh / ăn tiếp — không mất chiêu đã trừ hồi)
  if (B.cd > 0) B.cd--; if (B.food > 0) B.food--; if (B.touch > 0) B.touch--;
  const ko = typeof koWinner !== 'undefined' && koWinner;
  if (B.grow > 0) { B.grow--; f.size *= Math.pow(1 + FP.FOOD_GROW, 1 / _fpS2(FP.GROW_S)); }   // phình dần cho mượt
  if (B.fury) { _fpFuryStep(f, B); return; }
  if (B.eat) { _fpEatStep(f, B); return; }
  // 🍖 Floppa Food: đủ 10s + đã mất máu
  if (B.food <= 0 && f.hp < f.maxHp && !ko) { B.food = _fpS2(FP.FOOD_CD_S); B.nE = (B.nE || 0) + 1; B.eat = { t: 0, healed: false }; f.vx = 0; f.vy = 0; playSample('fp_pelmeni', 0.85); return; }
  // 😾 Floppa Fury
  if (B.cd <= 0 && !ko) { const e = _fpTarget(f); if (e) { B.cd = _fpS2(FP.FURY_CD_S); B.nF = (B.nF || 0) + 1; B.fury = { t: 0, e, ph: 'dash', n: 0, x0: f.x, y0: f.y, at: 0 }; f._lastFacingLeft = e.x < f.x; playSample('fp_growl', 0.9); return; } }
  // 🐾 đòn chạm
  const e = f.enemy;
  if (e && _fpFoeOk(e, f) && B.touch <= 0 && _fpGap(f, e) < MELEE_REACH) {
    B.touch = _fpS2(FP.TOUCH_CD_S); B.atkShow = _fpS2(FP.ATK_SHOW_S); f._lastFacingLeft = e.x < f.x;
    _fpHit(f, e, B.art ? FP.TOUCH_ART : FP.TOUCH);
    if (B.art) { B.swing = 14; playSample('se_katana_a', 0.45, 0.25); _fpSlashFx(f, e, false); } else { playSample('hit_light', 0.4); _fpPawFx(f, e, 0, false); } }
  // 😺 meow :3
  if (--B.meow <= 0) { B.meow = _fpS2(FP.MEOW_S);
    if (!_fpBusy(f) && B.atkShow <= 0) { B.meowN++; B.meowShow = _fpS2(FP.MEOW_SHOW_S); playSample(B.meowN % 2 ? 'fp_meow1' : 'fp_meow2', 0.35); fpFx.push({ k: 'meow', f, t: 0, T: 44, side: _fpFace(f) }); } }
}

// 😾 lao tới → 4 nhát tát
function _fpFuryStep(f, B) { const F = B.fury, e = F.e, u = _fpU(); F.t++;
  if (!_fpFoeOk(e, f)) { B.fury = null; return; }
  f._lastFacingLeft = e.x < f.x;
  const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy) || 1, reach = f.size + (e.size || 20) + MELEE_REACH * 0.5;
  const step = (sp) => { const k = Math.min(sp, Math.max(0, d - reach)); if (k <= 0) return; const b = _fpBox(f); f.x = Math.max(b.x0, Math.min(b.x1, f.x + dx / d * k)); f.y = Math.max(b.y0, Math.min(b.y1, f.y + dy / d * k)); };
  f.vx = 0; f.vy = 0;
  if (F.ph === 'dash') { step(7.5 * u);
    if (F.t % 2 === 0) fpFx.push({ k: 'ghost', f, x: f.x, y: f.y, fl: !!f._lastFacingLeft, t: 0, T: 10 });
    if (d <= reach + 1 || F.t >= _fpS2(FP.DASH_MAX_S)) { F.ph = 'combo'; F.at = F.t; fpFx.push({ k: 'dash', x0: F.x0, y0: F.y0, x1: f.x, y1: f.y, s: f.size, t: 0, T: 16 }); }
    return; }
  step(4.5 * u);   // địch bị tát văng → bám theo
  const c = F.t - F.at;
  if (c % FP.SLAP_EVERY === 0 && F.n < FP.SLAP.length) { const i = F.n++, last = F.n === FP.SLAP.length;
    if (_fpGap(f, e) < MELEE_REACH * 2.2) {
      _fpHit(f, e, FP.SLAP[i]); B.swing = B.art ? 12 : 0;
      _fpPawFx(f, e, i, last); if (B.art) _fpSlashFx(f, e, last);
      playSample(last ? 'punch2' : (i % 2 ? 'hit_mid' : 'hit_light'), last ? 0.85 : 0.7);
      if (B.art) playSample('se_katana_a', 0.4, 0.22);
      addShake(last ? 7 : 3, last ? 10 : 6);
      if (last) _fpMark(e); } }
  if (F.n >= FP.SLAP.length && c >= FP.SLAP_EVERY * FP.SLAP.length) B.fury = null; }

// 🍖 cúi xuống bát ăn 0.5s → hồi 150
function _fpEatStep(f, B) { const E = B.eat; E.t++; f.vx = 0; f.vy = 0;
  const T = _fpS2(FP.EAT_S);
  if (!E.healed && E.t >= Math.round(T * FP.EAT_HEAL_AT)) { E.healed = true; B.grow = (B.grow || 0) + _fpS2(FP.GROW_S);   // 🍖 ăn xong to thêm 10% (anh 24/12)
    const amt = Math.max(0, Math.min(FP.FOOD_HEAL, f.maxHp - f.hp));
    if (amt > 0) { f.hp += amt; if (typeof _matchStats !== 'undefined' && _matchStats && _matchStats[f.team]) _matchStats[f.team].healed += amt; _healFloat(f.x, f.y, f.size, amt, f); _healSfx(amt); } }
  if (E.t >= T) B.eat = null; }

// game hỏi: đang tự lo vị trí? (lao / tát / ăn) → bỏ qua đi lại thường
function _fpMove(f) { return _fpBusy(f); }
// 🛡️ khiên bảo vật: giảm 30% mọi dame nhận
function _fpDmgIn(f, dmg) { const B = f._fp; if (!B || !B.art || B.artT < FP.EQUIP_T) return dmg;
  if (!fpFx.some(q => q.k === 'glint' && q.f === f && q.t < 6)) fpFx.push({ k: 'glint', f, t: 0, T: 10 });
  return dmg * FP.SHIELD_K; }

// ───────── KHUNG + DÁNG
function _fpFrame(f) { const B = f._fp; if (!B) return FP_IMG.idle;
  if ((B.fury || B.atkShow > 0) && _fpOk(FP_IMG.atk)) return FP_IMG.atk;
  if ((B.eat || B.meowShow > 0) && _fpOk(FP_IMG.meow)) return FP_IMG.meow;
  return FP_IMG.idle; }
// [scaleX, scaleY, offX, offY, rotation]
function _fpPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._fpLastPose || null;   // khống chế cứng: thân ĐỨNG IM đúng dáng lúc bị khống chế
  return (f._fpLastPose = _fpPose0(f)); }
function _fpPose0(f) { const B = f._fp; if (!B) return null; const fc = _fpFace(f), s = f.size;
  if (B.fury) { const F = B.fury;
    if (F.ph === 'dash') return [1.1, 0.93, 0, 0, 0.22 * fc];
    const c = (F.t - F.at) % FP.SLAP_EVERY, k = c < 3 ? c / 3 : Math.max(0, 1 - (c - 3) / 7);   // mỗi nhát: chồm tới rồi lùi về
    return [1 + 0.06 * k, 1 - 0.05 * k, fc * s * 0.18 * k, 0, 0.16 * k * fc]; }
  if (B.eat) { const T = _fpS2(FP.EAT_S), u = B.eat.t / T, dip = Math.sin(Math.min(1, u * 1.15) * Math.PI), chew = Math.sin(B.eat.t * 0.9) * 0.02 * dip;
    return [1 + 0.03 * dip, 1 - 0.07 * dip + chew, fc * s * 0.1 * dip, s * 0.2 * dip, 0.08 * dip * fc]; }
  if (B.art && B.artT < FP.EQUIP_T + 12) { const k = B.artT < FP.EQUIP_T ? 0 : Math.sin((B.artT - FP.EQUIP_T) / 12 * Math.PI); return [1 - 0.04 * k, 1 + 0.06 * k, 0, -s * 0.1 * k, 0]; }
  if (B.atkShow > 0) { const k = B.atkShow / _fpS2(FP.ATK_SHOW_S); return [1 + 0.04 * k, 1 - 0.03 * k, fc * s * 0.1 * k, 0, 0.1 * k * fc]; }
  if (B.meowShow > 0) { const k = Math.sin(B.meowShow / _fpS2(FP.MEOW_SHOW_S) * Math.PI); return [1 - 0.02 * k, 1 + 0.04 * k, 0, 0, 0]; }
  return null; }

// ───────── HIỆU ỨNG
function _fpPawFx(f, e, i, big) { const a = Math.atan2(e.y - f.y, e.x - f.x), sd = i % 2 ? 1 : -1;
  fpFx.push({ k: 'paw', x: e.x - Math.cos(a) * (e.size || 20) * 0.25 + Math.cos(a + Math.PI / 2) * sd * (e.size || 20) * 0.28, y: e.y - (e.size || 20) * (0.12 + 0.1 * (i % 3)), a: a + sd * 0.35, t: 0, T: big ? 18 : 13, big }); }
function _fpSlashFx(f, e, big) { const a = Math.atan2(e.y - f.y, e.x - f.x);
  fpFx.push({ k: 'slash', x: e.x, y: e.y - (e.size || 20) * 0.1, a, R: (e.size || 20) * (big ? 1.25 : 0.95), dir: _fpFace(f), t: 0, T: big ? 14 : 10 }); }

// ───────── THẾ GIỚI (mỗi bước, sau _bounceFighters)
function _fpWorldTick() {
  for (let i = fpFx.length - 1; i >= 0; i--) { const q = fpFx[i]; if (++q.t >= q.T) fpFx.splice(i, 1); }
  for (let i = fpMarked.length - 1; i >= 0; i--) { const o = fpMarked[i]; if (!o || o.dead || --o._fpMarkT <= 0) { if (o) o._fpMarkT = 0; fpMarked.splice(i, 1); } } }

// ───────── VẼ (trên meme)
function _fpPaw(x, y, r, a, col) {   // dấu chân mèo: 1 đệm lớn + 4 ngón
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = col; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = Math.max(1, r * 0.14);
  const blob = (cx, cy, rx, ry) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  blob(0, r * 0.35, r * 0.62, r * 0.5);
  for (const [cx, cy] of [[-0.62, -0.28], [-0.22, -0.62], [0.22, -0.62], [0.62, -0.28]]) blob(cx * r, cy * r, r * 0.22, r * 0.28);
  ctx.restore(); }
function _fpBody(f) { const V = f._bodyVis; if (V && Math.abs(V.h) > 1) return { x: V.x, y: V.y, w: Math.abs(V.w), h: Math.abs(V.h) }; return { x: f.x, y: f.y, w: f.size * 2, h: f.size * 1.7 }; }
function _fpItems(f) { const B = f._fp; if (!B || !B.art || f.dead) return; const V = _fpBody(f), fc = _fpFace(f), u = _fpU();
  const k = Math.min(1, B.artT / FP.EQUIP_T), fall = (1 - k * k) * H * 0.35, al = Math.min(1, B.artT / 4);
  ctx.save(); ctx.globalAlpha = al;
  // 🗡️ kiếm phía SAU (bên kia hướng mặt), mũi chĩa lên, vung tới khi đánh
  if (_fpOk(FP_IMG.sword)) { const im = FP_IMG.sword, L = V.h * 0.78, w = L * im.naturalWidth / im.naturalHeight;
    const sw = B.swing > 0 ? Math.sin((1 - B.swing / 14) * Math.PI) : 0, rot = (-0.42 + 1.9 * sw) * fc;
    ctx.save(); ctx.translate(V.x - fc * V.w * 0.3, V.y + V.h * 0.26 - fall); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -L * 0.82, w, L); ctx.restore(); }
  // 🛡️ khiên phía TRƯỚC, che 1 góc ngực (không che mặt)
  if (_fpOk(FP_IMG.shield)) { const im = FP_IMG.shield, D = V.h * 0.44, Dw = D * im.naturalWidth / im.naturalHeight, cx = V.x + fc * V.w * 0.3, cy = V.y + V.h * 0.24 - fall * 1.15;
    ctx.drawImage(im, cx - Dw / 2, cy - D / 2, Dw, D);
    const g = fpFx.find(q => q.k === 'glint' && q.f === f); if (g) { const a = 1 - g.t / g.T; ctx.globalAlpha = al * a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); const r = D * (0.18 + 0.12 * (1 - a)); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.25 : r, aa = j * Math.PI / 4; ctx.lineTo(cx + D * 0.18 * fc + Math.cos(aa) * rr, cy - D * 0.18 + Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); } }
  ctx.restore(); }
function _fpBowl(f) { const B = f._fp; if (!B || !B.eat || !_fpOk(FP_IMG.bowl)) return; const T = _fpS2(FP.EAT_S), t = B.eat.t, im = FP_IMG.bowl, fc = _fpFace(f);
  const pop = Math.min(1, t / 5), out = Math.min(1, (T - t) / 6), w = f.size * 1.05 * (0.6 + 0.4 * _fpEase(pop)), h = w * im.naturalHeight / im.naturalWidth;
  ctx.save(); ctx.globalAlpha = Math.max(0, out); ctx.drawImage(im, f.x + fc * f.size * 0.7 - w / 2, f.y + f.size * 1.05 - h, w, h); ctx.restore(); }
function _fpMarkDraw(o) { const u = _fpU(), k = Math.min(1, o._fpMarkT / 30), x = o.x, y = (typeof _footY2 === 'function' ? _footY2(o) : o.y + o.size * 1.3) + 9 * u;
  ctx.save(); ctx.globalAlpha = 0.9 * k; _fpPaw(x - 7 * u, y, 6.5 * u, -Math.PI / 2, '#ff9f43');
  ctx.strokeStyle = '#ff6b2b'; ctx.lineWidth = 1.8 * u; ctx.lineCap = 'round';
  for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x + (3 + j * 3.2) * u, y - 5 * u); ctx.lineTo(x + (6 + j * 3.2) * u, y + 5 * u); ctx.stroke(); }
  ctx.restore(); }
function _fpDrawOver() { if (!fpFx.length && !fpMarked.length && !fighters.some(f => f.type === 'floppa')) return; const u = _fpU();
  for (const f of fighters) if (f.type === 'floppa' && !f.dead) { _fpItems(f); _fpBowl(f); }
  for (const o of fpMarked) if (o && !o.dead && (o._fpMarkT || 0) > 0) _fpMarkDraw(o);
  for (const q of fpFx) { const k = q.t / q.T;
    if (q.k === 'ghost' && _fpOk(FP_IMG.atk)) { const f = q.f, im = FP_IMG.atk, d = f.size * 2 * FP_VIS_MUL * (typeof _visK === 'function' ? _visK() : 1), w = d, h = d * im.naturalHeight / im.naturalWidth;
      ctx.save(); ctx.globalAlpha = 0.32 * (1 - k); ctx.translate(q.x, q.y); if (q.fl) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    else if (q.k === 'dash') { const a = 1 - k, dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      ctx.save(); ctx.lineCap = 'round'; for (let j = -2; j <= 2; j++) { ctx.strokeStyle = `rgba(232,190,130,${0.55 * a})`; ctx.lineWidth = (j ? 2 : 3.2) * u; const o = j * q.s * 0.28, st = 0.15 + 0.12 * Math.abs(j);
        ctx.beginPath(); ctx.moveTo(q.x0 + dx * (st + k * 0.5) + nx * o, q.y0 + dy * (st + k * 0.5) + ny * o); ctx.lineTo(q.x1 - dx * 0.12 + nx * o, q.y1 - dy * 0.12 + ny * o); ctx.stroke(); } ctx.restore(); }
    else if (q.k === 'paw') { const pop = q.t < 3 ? 0.6 + 0.6 * q.t / 3 : 1.2 - 0.2 * Math.min(1, (q.t - 3) / 4), a = q.t < q.T * 0.5 ? 1 : 1 - (q.t - q.T * 0.5) / (q.T * 0.5), r = (q.big ? 17 : 12) * u * pop;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 2 * u; ctx.lineCap = 'round';
      for (let j = 0; j < 6; j++) { const aa = q.a + j * Math.PI / 3, r0 = r * 1.3, r1 = r * (1.3 + 0.9 * Math.min(1, q.t / 5)); ctx.beginPath(); ctx.moveTo(q.x + Math.cos(aa) * r0, q.y + Math.sin(aa) * r0); ctx.lineTo(q.x + Math.cos(aa) * r1, q.y + Math.sin(aa) * r1); ctx.stroke(); }
      _fpPaw(q.x, q.y, r, q.a, q.big ? '#ff8f3a' : '#ffb15a'); ctx.restore(); }
    else if (q.k === 'slash') { const a = q.t < 3 ? 1 : 1 - (q.t - 3) / (q.T - 3), sp = Math.min(1, q.t / 3), a0 = q.a - 1.1 * q.dir, a1 = a0 + 2.2 * q.dir * sp;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4 * u; ctx.beginPath(); ctx.arc(q.x, q.y, q.R, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
      ctx.strokeStyle = 'rgba(80,220,210,0.8)'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.arc(q.x, q.y, q.R * 0.86, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); ctx.restore(); }
    else if (q.k === 'meow') { const f = q.f; if (f.dead) continue; const V = _fpBody(f), rise = _fpEase(Math.min(1, q.t / 10)), a = q.t < q.T - 12 ? 1 : (q.T - q.t) / 12, fs = 13 * u * (0.7 + 0.3 * rise);
      const x = V.x + q.side * V.w * 0.36, y = V.y + V.h * 0.05 - (6 + q.t * 0.25) * u;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = `900 ${fs}px "Montserrat",Arial,sans-serif`; ctx.textAlign = q.side > 0 ? 'left' : 'right'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = fs * 0.32; ctx.strokeText('meow :3', x, y); ctx.fillStyle = '#ffffff'; ctx.fillText('meow :3', x, y); ctx.restore(); }
    else if (q.k === 'equip') { const f = q.f; if (f.dead) continue; const d = q.t - FP.EQUIP_T; if (d < 0) continue; const V = _fpBody(f), kk = d / 20, R = V.h * (0.45 + 0.6 * _fpEase(kk));
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - kk); ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 4 * u * (1 - kk) + 1; ctx.beginPath(); ctx.arc(V.x, V.y + V.h * 0.1, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } } }
