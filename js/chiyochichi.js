// 🟡 ===== CHIYO-CHICHI — "HELLO EVERYNYAN" (anh 12/12) — khối CY_* / _cy* =====
// Nguồn meme: cảnh mơ trong anime Azumanga Daioh (Short anh gửi KJJJplS8A6s).
// Bộ chiêu (anh chốt lại 12/12 tối):
//   • DI CHUYỂN NHƯ ĐANG BƠI: 2 tay phẩy nhẹ đẩy người trôi nổi, KHÔNG BAO GIỜ chạm cạnh sân.
//   • Đánh thường DUY NHẤT: VẪY TAY TÁT.
//   • Mỗi 6s: lướt CỰC NHANH ra sau lưng địch → đứng thẳng VẢ MẠNH 1 cái đẩy văng địch + "Hellooo everynyan… how are you?" (tiếng của chính nó).
//   • I WISH I WERE A BIRD (dưới 20% máu, 1 lần, gói ~4.7s): cận mặt + nhiều gương mặt "OH MY GOD!" bật quanh (+ tiếng) → phóng lên rất cao (~2s)
//     → dừng trên đó 0.75s ("…a bird!") → lao xuống như THIÊN THẠCH, gia tốc từ chậm tới nhanh → 300 dame + vỡ 1 mảng lớn ở sàn → còn đúng 1 MÁU.
// Hình (anh 12/12: "upscale toàn bộ, mờ thế"): vẽ lại TRUNG THÀNH bằng GPT từ clip (ve-anh-gpt) → thân + 2 tay RỜI (tách theo mép thân),
//   tay xoay quanh vai (bơi / vẫy / vả) → dựng 1 canvas tư thế mỗi khi góc tay đổi (xoá cache viền / tô màu theo ảnh).
// Đồng hồ = tick (khớp máy quay / sim.js). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const CY = { FIRST: 50,
  SLAP: 36, SLAP_CD: 58, SLAP_T: 22, SLAP_HIT: 9,                          // vẫy tay tát
  DASH_CD: 360, DASH_FIRST: 200, D_GO: 7, D_SET: 7, D_HIT: 6, D_REC: 16, DASH_DMG: 100, DASH_KB: 34,   // lướt ra sau lưng → đứng thẳng → vả văng
  ULT_K: 0.2, ULT_DMG: 300, U_CLOSE: 66, U_CROUCH: 4, U_UP: 132, U_TOP: 75, U_DOWN: 50,       // cận mặt 1.1s · ngồi · phóng lên 2.2s + dừng 1.25s (vừa bay vừa nói hết câu 'I wish I were a bird', nói xong mới rơi) · lao xuống 0.83s (= tiếng rơi Kaido) ≈ 5.4s
  SWIM_P: 52, SWIM_THR: 0.62, SWIM_DRAG: 0.95 };                          // nhịp bơi (tick / 1 lần phẩy tay) · lực đẩy · cản nước
const CY_IMG = {};
for (const [k, s] of [['body', 'CY_BODY'], ['armL', 'CY_ARM_L'], ['armR', 'CY_ARM_R'], ['close', 'CY_CLOSE'], ['omg', 'CY_OMG'], ['met', 'CY_FX_meteor']]) {
  const im = new Image(); im._noMask = true; im.src = 'assets/img/chiyochichi/' + s + '.webp'; CY_IMG[k] = im; }
// vai trái / phải trên ảnh thân (điểm ảnh) · pad = lề 2 bên canvas cho tay dang ra (tools: tách tay theo mép thân, xem docs/notes/memes.md)
const CY_RIG = { pad: 395, L: [89, 405], R: [533, 401], w: 626, h: 1100 };
const CY_MET = { n: 14, cols: 7, px: 448, hx: 0.78 };   // sheet vỏ lửa: đầu lửa ở 78% ngang ô (tools/blender/cy_meteor.py)
let cyFx = [];   // vật thể thế giới: bóng mờ lúc lướt · vạch vả · mảnh sàn văng · bụi · loé

const _cyU = () => W / 480;
const _cyOk = im => !!(im && im.complete && im.naturalWidth);
const _cyEO = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
function _cyS(f) { return f._cy || (f._cy = { cd: CY.FIRST, dcd: CY.DASH_FIRST, slap: null, dash: null, ult: null, ultDone: false, rot: 0, sw: 0, aL: 0.12, aR: 0.12, hiT: 0 }); }
function _cyFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _cyFoes(f) { return [...fighters.filter(o => _cyFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _cyTarget(f) { let e = null, bd = 1e9; for (const o of _cyFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _cyHit(f, o, dmg) { if (fighters.includes(o)) o.takeDamage(dmg, f); else _summonTakeDamage(o, dmg, f); }
function _cyKB(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _cyU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 8); }
function _cyReach(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _cyBusy(f) { const B = f._cy; return !!(B && (B.slap || B.dash || B.ult)); }
function _cyFlying(f) { const U = f._cy && f._cy.ult; return !!(U && U.t >= CY.U_CLOSE + CY.U_CROUCH && !U.hit); }
// lề sân: thân KHÔNG BAO GIỜ chạm cạnh (anh 12/12)
function _cyBox(f) { const u = _cyU(), s = f.size; return { x0: s * 1.05 + 10 * u, x1: W - s * 1.05 - 10 * u, y0: s * 1.35 + 10 * u, y1: H - s * 1.35 - 10 * u }; }
function _cyClamp(f) { const b = _cyBox(f); if (f.x < b.x0) { f.x = b.x0; f.vx = Math.abs(f.vx || 0) * 0.3; } if (f.x > b.x1) { f.x = b.x1; f.vx = -Math.abs(f.vx || 0) * 0.3; }
  if (f.y < b.y0) { f.y = b.y0; f.vy = Math.abs(f.vy || 0) * 0.3; } if (f.y > b.y1) { f.y = b.y1; f.vy = -Math.abs(f.vy || 0) * 0.3; } }

// ───────── TICK từng con (gọi trong _updateCore — chạy cả lúc choáng). Trả true = đang tự lo vị trí → game bỏ qua đi lại / kẹp tường / đánh thường
function _cyTick(f) { const B = _cyS(f);
  if (f.dead) { f._cyAir = false; return false; }
  if (B.ult) return _cyUltStep(f, B);
  _cyClamp(f);
  if ((f._introLock || 0) > 0) return false;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  if (!B.ultDone && f.hp > 0 && f.hp < (f.maxHp || 1000) * CY.ULT_K && !cc && !(typeof koWinner !== 'undefined' && koWinner) && _cyTarget(f)) { _cyUltStart(f, B); return true; }
  if (B.cd > 0) B.cd--; if (B.dcd > 0) B.dcd--;
  if (B.hiT > 0 && --B.hiT === 0) playSample('cy_howareyou', 0.95);   // "…how are you?" nối sau "Hellooo everynyan"
  if (cc) { B.slap = null; if (B.dash && B.dash.t <= CY.D_GO) { B.dash = null; f._cyAir = false; } return false; }
  if (B.slap) _cySlapStep(f, B);
  if (B.dash) { _cyDashStep(f, B); return !!B.dash; }   // lướt + đứng vả: tự lo vị trí
  if (_cyBusy(f)) return false;
  const e = _cyTarget(f); if (!e) return false;
  if (B.dcd <= 0) { _cyDashStart(f, B, e); return true; }
  if (B.cd <= 0 && _cyReach(f, e) < MELEE_REACH * 1.25) { B.slap = { t: 0, e }; B.cd = CY.SLAP_CD; f._lastFacingLeft = e.x < f.x; }
  return false; }

// 🏊 BƠI: mỗi nhịp phẩy tay (pha quạt ~35% nhịp) đẩy người tới, rồi trôi chậm dần — gọi trong moveLogic thay đi bộ thường
function _cySwim(f) { const B = _cyS(f);
  if (_cyBusy(f)) { f.vx *= 0.6; f.vy *= 0.6; f.x += f.vx; f.y += f.vy; _cyClamp(f); return; }
  B.sw = (B.sw || 0) + 1; const ph = (B.sw % CY.SWIM_P) / CY.SWIM_P;
  const e = _cyTarget(f); let tx = W / 2, ty = H / 2;
  if (e) { const d = Math.hypot(e.x - f.x, e.y - f.y) || 1, want = f.size + (e.size || 20) + MELEE_REACH * 0.6;
    if (d > want) { tx = e.x; ty = e.y; } else { tx = f.x + (f.x - e.x) * 0.2; ty = f.y + (f.y - e.y) * 0.2; }
    f._lastFacingLeft = e.x < f.x; }
  const b = _cyBox(f), m = f.size * 1.2;   // gần mép thì lái vào trong trước khi chạm
  let dx = tx - f.x, dy = ty - f.y;
  if (f.x < b.x0 + m) dx += (b.x0 + m - f.x) * 3; if (f.x > b.x1 - m) dx -= (f.x - (b.x1 - m)) * 3;
  if (f.y < b.y0 + m) dy += (b.y0 + m - f.y) * 3; if (f.y > b.y1 - m) dy -= (f.y - (b.y1 - m)) * 3;
  const dl = Math.hypot(dx, dy) || 1, top = (f.topSpeed || 5) * (typeof _soloMoveMul === 'function' ? _soloMoveMul() : 1);
  const push = ph < 0.35 ? Math.sin(ph / 0.35 * Math.PI) : 0;   // lực đẩy chỉ có lúc tay quạt xuống
  f.vx += dx / dl * push * CY.SWIM_THR * top * 0.36; f.vy += dy / dl * push * CY.SWIM_THR * top * 0.36;
  f.vx *= CY.SWIM_DRAG; f.vy *= CY.SWIM_DRAG;
  const sp = Math.hypot(f.vx, f.vy), cap = top * 1.15; if (sp > cap) { f.vx *= cap / sp; f.vy *= cap / sp; }
  f.x += f.vx; f.y += f.vy; _cyClamp(f); }
// góc tay bơi (rad, dương = dang ra ngoài): hồi tay chậm (dang ra, nâng lên) → quạt xuống nhanh (đẩy người)
function _cySwimArm(B) { const ph = ((B.sw || 0) % CY.SWIM_P) / CY.SWIM_P; return ph < 0.35 ? 0.12 + 0.83 * (1 - _cyEO(ph / 0.35)) : 0.12 + 0.83 * Math.sin((ph - 0.35) / 0.65 * Math.PI / 2); }

// ✋ VẪY TAY TÁT: giơ tay lên → quật ngang trúng → hạ tay
function _cySlapStep(f, B) { const S = B.slap; S.t++;
  if (S.t === CY.SLAP_HIT && S.e && !S.e.dead && _cyReach(f, S.e) < MELEE_REACH * 1.6) { _cyHit(f, S.e, CY.SLAP); _cyKB(f, S.e, 5); }
  if (S.t >= CY.SLAP_T) B.slap = null; }
function _cySlapArm(t, T, hit, big) { const up = big ? 2.75 : 2.2, lo = big ? 0.55 : 0.85;   // giơ cao (≈ trên đầu) → quật xuống ngang vai → hạ
  if (t < hit - 2) return 0.12 + (up - 0.12) * _cyEO(t / (hit - 2));
  if (t <= hit) return up + (lo - up) * ((t - (hit - 2)) / 2);
  return lo + (0.12 - lo) * _cyEO((t - hit) / Math.max(1, T - hit)); }

// 💨 MỖI 6s: lướt cực nhanh ra SAU LƯNG địch → đứng thẳng → vả mạnh đẩy văng + "Hellooo everynyan… how are you?"
function _cyDashStart(f, B, e) { const a = Math.atan2(e.y - f.y, e.x - f.x), gap = (f.size + (e.size || 20)) * 0.75, b = _cyBox(f);
  let bx = e.x + Math.cos(a) * gap, by = e.y + Math.sin(a) * gap;
  if (bx < b.x0 || bx > b.x1 || by < b.y0 || by > b.y1) { const s = (Math.round(e.x + e.y) & 1) ? 1 : -1; bx = e.x - Math.sin(a) * gap * s; by = e.y + Math.cos(a) * gap * s; }   // sau lưng sát tường → vòng sang bên hông
  bx = Math.max(b.x0, Math.min(b.x1, bx)); by = Math.max(b.y0, Math.min(b.y1, by));
  B.dash = { t: 0, e, x0: f.x, y0: f.y, bx, by }; B.dcd = CY.DASH_CD; B.slap = null; f._cyAir = true; f.vx = 0; f.vy = 0;
  playSample('cy_hello', 0.95); B.hiT = 162; playSample('se_whoosh_fast', 0.4, 0.3); }
function _cyDashStep(f, B) { const D = B.dash; D.t++; const t = D.t, e = D.e; f.vx = 0; f.vy = 0;
  if (t <= CY.D_GO) { const k = _cyEO(t / CY.D_GO), px = f.x, py = f.y; f.x = D.x0 + (D.bx - D.x0) * k; f.y = D.y0 + (D.by - D.y0) * k;
    if (t % 2 === 1) cyFx.push({ k: 'ghost', f, x: px, y: py, t: 0, T: 12 });   // bóng mờ vệt lướt
    if (t === CY.D_GO) f._cyAir = false; }
  if (e && !e.dead) f._lastFacingLeft = e.x < f.x;
  if (t === CY.D_GO + CY.D_SET + CY.D_HIT && e && !e.dead && _cyReach(f, e) < MELEE_REACH * 3.2) {   // 💥 VẢ
    _cyHit(f, e, CY.DASH_DMG); _cyKB(f, e, CY.DASH_KB); if (fighters.includes(e)) e.stun = Math.max(e.stun || 0, 18);
    addShake(9, 12); playSample('se_punch_heavy', 0.7, 0.35); cyFx.push({ k: 'slapfx', x: (f.x + e.x) / 2, y: (f.y + e.y) / 2 - f.size * 0.3, a: Math.atan2(e.y - f.y, e.x - f.x), t: 0, T: 10 }); }
  if (t >= CY.D_GO + CY.D_SET + CY.D_HIT + CY.D_REC) B.dash = null; }

// ☄️ I WISH I WERE A BIRD
function _cyUltStart(f, B) { B.ult = { t: 0, x0: f.x, y0: f.y, rise: 0, sx: 0, sy: 0, e: _cyTarget(f), brk: false, hit: false };
  B.ultDone = true; B.slap = null; B.dash = null; B.hiT = 0; f._cyAir = true; f.vx = 0; f.vy = 0; playSample('cy_omg', 1.0); }
function _cyUltStep(f, B) { const U = B.ult; U.t++; const t = U.t, u = _cyU(); f.vx = 0; f.vy = 0;
  const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
  if (U.hit) { B.rot *= 0.75; if (t >= U.end) { B.ult = null; B.rot = 0; return false; } return true; }
  f._cyAir = true;
  if (t === T2) { const vh = ((typeof _viewH !== 'undefined' && _viewH) || H) / Math.max(0.5, (typeof _camZ !== 'undefined' && _camZ) || 1);
    U.rise = U.y0 + vh * 3.4; playSample('se_whoosh_fast', 0.7, 0.45); playSample('cy_bird', 1.0); addShake(5, 7); _cyDust(f.x, f.y + f.size, 6, 1.2); }   // "I wish I were a bird!" nói trong lúc bay lên + dừng (giọng hết ~3.45s = đúng lúc bắt đầu rơi)
  if (t > T2 && t <= T3) { const k = (t - T2) / CY.U_UP; f.y = U.y0 - U.rise * (1 - Math.pow(1 - k, 2.2));   // phóng vút rồi chậm dần tới đỉnh (rất cao)
    if (!U.brk && f.y < f.size * 0.2) { U.brk = true;   // 💥 xuyên viền trên sân
      const N = (typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10), i0 = Math.max(0, Math.min(N - 1, Math.floor(f.x / (W / N))));
      if (typeof _gcEdgeBreak === 'function') for (const i of [i0 - 1, i0, i0 + 1]) if (i >= 0 && i < N) _gcEdgeBreak('t', i, f, i !== i0);
      for (let j = 0; j < 9; j++) cyFx.push({ k: 'chunk', i: j + 3, x: f.x + (_skH(j * 3.1 + 1) - 0.5) * f.size * 1.6, y: 0, vx: (_skH(j * 5.3 + 2) - 0.5) * 7 * u, vy: -(4 + _skH(j * 7.7 + 3) * 6) * u, g: 0.32 * u, rot: _skH(j) * 6, vr: (_skH(j * 2.2) - 0.5) * 0.4, sz: (10 + _skH(j * 9.1) * 12) * u, t: 0, T: 60 });
      addShake(8, 10); } }
  if (t > T3 && t <= T4) { const k = (t - T3) / CY.U_TOP; B.rot = Math.PI * _cyEO(Math.max(0, (k - 0.55) / 0.45)); f.y = U.y0 - U.rise + Math.sin(k * Math.PI) * f.size * 0.15; }   // dừng trên đỉnh 0.75s: lật đầu chúi xuống
  if (t === T4) { U.sx = f.x; U.sy = f.y; playSample('cy_skyfall', 1.0); }   // 🔊 tiếng rơi từ trên cao (anh gửi 12/12, tách từ 'Kaido jumps from the sky', đã lọc tạp âm) — dài đúng 0.83s = cú lao, hết đúng lúc đâm
  if (t > T4 && t <= T5) { const e = (U.e && !U.e.dead) ? U.e : _cyTarget(f); if (e) { U.e = e; U.tx = e.x; U.ty = e.y - f.size * 0.2; }
    const tx = U.tx ?? U.x0, ty = U.ty ?? U.y0, k = Math.pow((t - T4) / CY.U_DOWN, 2.6);   // lao xuống: gia tốc từ chậm tới rất nhanh
    f.x = U.sx + (tx - U.sx) * k; f.y = U.sy + (ty - U.sy) * k;
    let ph = Math.atan2(tx - U.sx, -(ty - U.sy)); if (ph < 0) ph += Math.PI * 2; B.rot = Math.PI + (ph - Math.PI) * Math.min(1, (t - T4) / 6); }
  if (t === T5) _cyImpact(f, B, U);
  return true; }
function _cyImpact(f, B, U) { const u = _cyU(); U.hit = true; U.end = U.t + 14; f._cyAir = false;
  const bx = _cyBox(f); f.x = Math.max(bx.x0, Math.min(bx.x1, f.x)); f.y = Math.max(bx.y0, Math.min(bx.y1, f.y));
  const R = f.size * 2.4;
  for (const o of _cyFoes(f)) { if (Math.hypot(o.x - f.x, o.y - f.y) < R + (o.size || 20)) { _cyHit(f, o, CY.ULT_DMG); _cyKB(f, o, 18); if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 24); } }
  f.hp = 1;   // 🩸 đâm xong còn đúng 1 máu (anh 12/12)
  const fy = f.y + f.size * 0.9, sd = 6 * ((U.t * 7 + Math.round(f.x)) % 97) + ((Math.round(f.y) & 1) ? 3 : 5);
  if (typeof _fdAdd === 'function') _fdAdd('pit', f.x, fy, W * 0.17, sd);   // 🪨 vỡ 1 MẢNG LỚN: pit Blender to (pit_41 / pit_72)
  for (let j = 0; j < 14; j++) { const a = _skH(j * 4.3 + U.t) * Math.PI * 2, v = (3 + _skH(j * 6.1 + 5) * 5) * u;
    cyFx.push({ k: 'chunk', i: j, x: f.x + Math.cos(a) * f.size * 0.6, y: fy + Math.sin(a) * f.size * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - (4 + _skH(j * 8.8) * 5) * u, g: 0.34 * u, rot: _skH(j * 1.7) * 6, vr: (_skH(j * 3.9) - 0.5) * 0.5, sz: (11 + _skH(j * 2.6) * 15) * u, t: 0, T: 54, floor: fy + Math.sin(a) * f.size * 0.6 }); }
  _cyDust(f.x, fy, 12, 1.8); cyFx.push({ k: 'flash', t: 0, T: 9 });
  addShake(16, 22); playSample('cy_skyslam', 1.0); playSample('se_rock_break', 0.45, 0.5); }   // 🔊 tiếng va chạm khi rơi từ trên cao (cùng file anh gửi)
function _cyDust(x, y, n, s) { const u = _cyU(); for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + _skH(j + x) * 0.5; cyFx.push({ k: 'dust', x, y, vx: Math.cos(a) * (1.2 + _skH(j * 3 + y)) * s * u, vy: Math.sin(a) * 0.45 * (1.2 + _skH(j * 5 + x)) * s * u, r: (8 + _skH(j * 7) * 6) * s * u, t: 0, T: 30 + (j % 3) * 6 }); } }

// ───────── THẾ GIỚI (mỗi tick trước _bounceFighters)
function _cyWorldTick() {
  for (let i = cyFx.length - 1; i >= 0; i--) { const p = cyFx[i]; p.t++;
    if (p.k === 'chunk') { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += p.vr; if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.6; p.vr *= 0.5; } }
    else if (p.k === 'dust') { p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; }
    if (p.t >= p.T) cyFx.splice(i, 1); } }

// ───────── HÌNH: canvas tư thế (thân + 2 tay xoay quanh vai), dựng lại khi góc tay đổi
const CY_CV_H = 700;   // chiều cao canvas tư thế (điểm ảnh)
function _cyArms(f) { const B = f._cy; if (!B) return [0.12, 0.12];
  if (typeof _hardCC === 'function' && _hardCC(f)) return [B.aL, B.aR];   // ⛔ khống chế cứng: tay đứng im
  let aL, aR;
  if (B.ult) { const T2 = CY.U_CLOSE + CY.U_CROUCH, T3 = T2 + CY.U_UP; aL = aR = (B.ult.t > T2 && B.ult.t <= T3) ? 0.3 : B.ult.t > T3 ? ((B.rot || 0) > 0.8 ? 2.7 : 0.55 + 0.35 * Math.sin(B.ult.t * 0.2)) : 0.12; }   // trên đỉnh: phẩy tay lơ lửng lúc nói · lật đầu: giơ tay quá đầu (lặn)   // phóng lên: tay khép · trên đỉnh + lao xuống: tay giơ quá đầu (lặn)
  else if (B.dash) { const D = B.dash, t0 = CY.D_GO + CY.D_SET; aR = 0.12; aL = D.t <= CY.D_GO ? 0.3 : D.t < t0 ? 0.12 : _cySlapArm(D.t - t0, CY.D_HIT + CY.D_REC, CY.D_HIT, true); }
  else if (B.slap) { aR = 0.12; aL = _cySlapArm(B.slap.t, CY.SLAP_T, CY.SLAP_HIT, false); }
  else aL = aR = _cySwimArm(B);
  B.aL = aL; B.aR = aR; return [aL, aR]; }
function _cyFrame(f) { const B = _cyS(f), [aL, aR] = _cyArms(f), bd = CY_IMG.body;
  if (!_cyOk(bd) || !_cyOk(CY_IMG.armL) || !_cyOk(CY_IMG.armR)) return bd;
  const q = a => Math.round(a / 0.06) * 0.06, key = q(aL) + '|' + q(aR), P = CY_RIG.pad, sc = CY_CV_H / bd.naturalHeight;
  let cv = B.cv;
  if (!cv) { cv = B.cv = document.createElement('canvas'); cv.width = Math.round((bd.naturalWidth + P * 2) * sc); cv.height = CY_CV_H;
    cv._noMask = true; cv.complete = true; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; cv._crop = { sx: 0, sy: 0, sw: cv.width, sh: cv.height }; cv._byH = 1; B.cvKey = ''; }
  if (B.cvKey === key) return cv;
  B.cvKey = key; for (const k of ['_olCache', '_sil', '_tintC', '_soulPale', '_slowTint', '_iceTint', '_wcXr', '_wcGl', '_scEvil', '_vbS']) delete cv[k];   // cache theo ảnh → dựng lại theo dáng mới
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(sc, 0, 0, sc, P * sc, 0);
  const arm = (im, sh, a, sgn) => { g.save(); g.translate(sh[0], sh[1]); g.rotate(sgn * q(a)); g.drawImage(im, -sh[0], -sh[1]); g.restore(); };   // ảnh tay cùng khổ ảnh thân → xoay quanh vai
  arm(CY_IMG.armR, CY_RIG.R, aR, -1); arm(CY_IMG.armL, CY_RIG.L, aL, 1);   // tay vẽ trước, thân đè lên chỗ vai → chỗ nối kín
  g.drawImage(bd, 0, 0);
  return cv; }
// [scaleX, scaleY, offX, offY, rot]
function _cyPose(f) { const B = f._cy, s = f.size; if (!B) return null;
  const frz = typeof _hardCC === 'function' && _hardCC(f);
  const ph = ((B.sw || 0) % CY.SWIM_P) / CY.SWIM_P, push = ph < 0.35 ? Math.sin(ph / 0.35 * Math.PI) : 0;
  let sx = 1, sy = 1, ox = 0, oy = frz ? 0 : -(0.04 + 0.05 * push) * s, rot = frz ? 0 : Math.max(-0.16, Math.min(0.16, (f.vx || 0) * 0.025));   // 🏊 trôi nổi: nhấc người theo nhịp quạt · nghiêng theo hướng bơi
  if (B.dash) { rot = 0; oy = 0; if (B.dash.t <= CY.D_GO) { sx = 1.12; sy = 0.92; } }   // lướt: dẹt theo tốc độ · tới nơi: ĐỨNG THẲNG
  if (B.slap && B.slap.t >= CY.SLAP_HIT - 1 && B.slap.t <= CY.SLAP_HIT + 3) rot += (f._lastFacingLeft ? -1 : 1) * 0.06;
  const U = B.ult;
  if (U) { const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP;
    oy = 0; rot = B.rot || 0;
    if (U.t > T1 && U.t <= T2) { const k = (U.t - T1) / CY.U_CROUCH; sx = 1 + 0.12 * k; sy = 1 - 0.16 * k; }
    else if (U.t > T2 && U.t <= T3) { const k = 1 - (U.t - T2) / CY.U_UP; sx = 1 - 0.14 * k; sy = 1 + 0.2 * k; }   // phóng: kéo dài thân, chậm dần thì tròn lại
    else if (U.hit && U.t <= U.end) { const k = (U.end - U.t) / 14; sx = 1 + 0.22 * k; sy = 1 - 0.25 * k; } }
  return [sx, sy, ox, oy, rot]; }

// ───────── VẼ vỏ lửa thiên thạch (gọi trong lượt vẽ của chính Chiyo-chichi, trước thân — vẽ ở lượt "dưới meme" chung bị trễ 1 nhịp lúc lao nhanh)
function _cyDrawUnder() {}
function _cyMeteorDraw(f) { const B = f._cy, U = B && B.ult; if (!U || f.dead) return;
  const T3 = CY.U_CLOSE + CY.U_CROUCH + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
  let a = 0; if (U.t > T4 - 14 && U.t <= T5) a = Math.min(1, (U.t - (T4 - 14)) / 14); else if (U.hit) a = Math.max(0, 1 - (U.t - T5) / 5);   // lửa bùng cuối lúc dừng trên đỉnh
  if (a <= 0 || !_cyOk(CY_IMG.met)) return;
  const S = CY_MET, i = Math.floor(tick / 2) % S.n, sxp = (i % S.cols) * S.px, syp = Math.floor(i / S.cols) * S.px;
  const r0 = B.rot || 0, dir = r0 - Math.PI / 2, L = f.size * 6.2 * (0.6 + 0.4 * a);   // hướng bay = hướng đầu đang chúi: đầu = (sin r, −cos r)
  const cx = f.x + Math.sin(r0) * f.size * 0.7, cy = f.y - Math.cos(r0) * f.size * 0.7;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(dir);
  ctx.drawImage(CY_IMG.met, sxp, syp, S.px, S.px, -L * S.hx - f.size * 0.25, -L / 2, L, L);
  ctx.restore(); }

// ───────── VẼ trên meme: bóng mờ lướt · vạch vả · mảnh sàn · bụi
function _cyDrawOver() { const u = _cyU();
  for (const p of cyFx) {
    if (p.k === 'ghost') { const f = p.f, ls = f && f._lastSprite; if (!ls || !ls.img) continue;
      ctx.save(); ctx.globalAlpha = 0.35 * (1 - p.t / p.T); ctx.translate(p.x, p.y); if (ls.fl) ctx.scale(-1, 1); ctx.drawImage(ls.img, ls.sx, ls.sy, ls.sw, ls.sh, -ls.dw / 2, -ls.dh / 2, ls.dw, ls.dh); ctx.restore(); }
    else if (p.k === 'slapfx') { const k = p.t / p.T, r = (14 + 26 * k) * u; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff6c8'; ctx.lineCap = 'round'; ctx.lineWidth = 5 * u * (1 - k) + 1;
      for (let j = -2; j <= 2; j++) { const a = p.a + j * 0.32; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r * 0.4, p.y + Math.sin(a) * r * 0.4); ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); ctx.stroke(); } ctx.restore(); }   // vạch nhấn toả theo hướng vả
    else if (p.k === 'chunk') { const al = Math.min(1, (p.T - p.t) / 14); if (typeof _fdChunk === 'function') _fdChunk('floor', p.i, p.x, p.y, p.sz, p.rot, al); }
    else if (p.k === 'dust') { const k = p.t / p.T; ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#d9d2e8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.8 * k), 0, Math.PI * 2); ctx.fill(); ctx.restore(); } } }

// ───────── MÀN HÌNH: vạch tốc độ trên nền trời · loé lúc đâm · cận mặt + gương mặt OMG (vẽ SAU CÙNG, phủ kín, không gì của trận)
let _cyStreakY = 0, _cyCamPrev = null;
function _cyUltOf() { for (const f of fighters) if (f._cy && f._cy.ult && !f.dead) return f; return null; }
function _cyCam() { const f = _cyUltOf(); if (!f || !_cyFlying(f)) { _cyCamPrev = null; return false; }
  const U = f._cy.ult, down = U.t > CY.U_CLOSE + CY.U_CROUCH + CY.U_UP + CY.U_TOP, k = down ? 0.55 : 0.3;
  _camX += (f.x - _camX) * k * 0.6; _camY += (f.y + (down ? -f.size * 0.6 : f.size * 0.8) - _camY) * k;
  if (_cyCamPrev != null) _cyStreakY += (_cyCamPrev - _camY) * _camZ; _cyCamPrev = _camY; return true; }
function _cySkyStreaks(w, h) { const f = _cyUltOf(); if (!f || !_cyFlying(f) || _cyCamPrev == null) return;
  const U = f._cy.ult, T2 = CY.U_CLOSE + CY.U_CROUCH, T3 = T2 + CY.U_UP, T4 = T3 + CY.U_TOP;
  const v = U.t <= T3 ? 1 - Math.pow((U.t - T2) / CY.U_UP, 1.5) : U.t <= T4 ? 0 : Math.pow((U.t - T4) / CY.U_DOWN, 1.2);   // vạch theo tốc độ: dày lúc vút · tắt lúc dừng · dày dần lúc lao
  const a = Math.min(1, (U.t - T2) / 6) * Math.max(0, Math.min(1, v * 1.4)); if (a <= 0.02) return;
  ctx.save(); ctx.strokeStyle = '#e8f0ff'; ctx.lineCap = 'round';
  for (let j = 0; j < 34; j++) { const x = _skH(j * 3.7 + 1) * w, len = (0.05 + 0.14 * _skH(j * 5.1 + 2)) * h * (0.4 + 0.6 * v), y = ((_skH(j * 7.3 + 3) * h * 1.4 + _cyStreakY * (0.6 + 0.6 * _skH(j * 2.9))) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * 0.2;
    ctx.globalAlpha = a * (0.18 + 0.3 * _skH(j * 9.9)); ctx.lineWidth = (1 + 2 * _skH(j * 4.4)) * (w / 720); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke(); }
  ctx.restore(); }
// gương mặt OMG bật quanh màn cận mặt: vị trí cố định theo bảng (né khuôn mặt giữa màn), bật lần lượt, rung nhẹ
const CY_OMG_POS = [[0.15, 0.10, 0.30, -0.18], [0.86, 0.09, 0.28, 0.16], [0.50, 0.05, 0.22, 0.04], [0.12, 0.76, 0.28, 0.12], [0.88, 0.74, 0.30, -0.1], [0.20, 0.92, 0.30, 0.2], [0.80, 0.93, 0.29, -0.2]];   // né khuôn mặt Chiyo-chichi giữa màn (mắt ~y 0.3–0.45)
function _cyScreen() { const cw = ctx.canvas.width, ch = ctx.canvas.height;
  for (const p of cyFx) if (p.k === 'flash') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.55 * (1 - p.t / p.T); ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  const f = _cyUltOf(); if (!f) return; const U = f._cy.ult; if (U.t > CY.U_CLOSE || !_cyOk(CY_IMG.close)) return;
  const im = CY_IMG.close, k = U.t / CY.U_CLOSE, z = 1 + 0.07 * k, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * z, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#e6eaec'; ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(im, (cw - dw) / 2, ch - dh, dw, dh);
  if (_cyOk(CY_IMG.omg)) { const o = CY_IMG.omg;   // 😱 nhiều gương mặt "OH MY GOD!" bật quanh (cùng lúc tiếng hét)
    CY_OMG_POS.forEach(([px, py, sz, r], j) => { const d = U.t - (3 + j * 3); if (d < 0) return;
      const pop = d < 5 ? 0.5 + 0.5 * d / 5 + 0.15 * Math.sin(d * 1.3) : 1, jit = (_skH(U.t * 1.7 + j) - 0.5) * cw * 0.006, R = cw * sz * pop, x = px * cw + jit, y = py * ch + jit;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      ctx.fillStyle = '#ffe6ea'; ctx.strokeStyle = '#111'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip(); const ow = R * 0.98, oh = ow * o.naturalHeight / o.naturalWidth; ctx.drawImage(o, -ow / 2, -oh * 0.42, ow, oh); ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }); }
  const fs = Math.round(cw * 0.085), al = Math.min(1, U.t / 6);
  ctx.globalAlpha = al; ctx.font = `${fs}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#111'; ctx.fillStyle = '#ffd23a';
  for (const [s1, yy] of [['I WISH I WERE', 0.63], ['A BIRD.', 0.72]]) { ctx.strokeText(s1, cw / 2, ch * yy); ctx.fillText(s1, cw / 2, ch * yy); }
  ctx.restore(); }
function _cyStop(f) { if (f) f._cyAir = false; }
