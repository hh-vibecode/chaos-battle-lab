// 🟡 ===== CHIYO-CHICHI — "HELLO EVERYNYAN" (anh 12/12) — khối CY_* / _cy* =====
// Nguồn meme: cảnh mơ trong anime Azumanga Daioh (Short anh gửi KJJJplS8A6s): Chiyo-chichi từ trên trời bay xuống lớp học,
// vẫy tay "Hello everyone!" → "How are you?" → cô bạn đáp "Fine, thank you." rồi hét "OH MY GOD!" → cận mặt ngơ ngác "I wish I were a bird."
// Bộ chiêu (anh duyệt bản GỌN 12/12, đừng làm phức tạp):
//   • Đánh thường: VẪY TAY TÁT (khung vung tay cắt từ chính clip).
//   • HELLO EVERYONE!: vọt lên khỏi khung → hạ xuống ngay cạnh địch như cảnh mở clip (lên / xuống NHANH, anh dặn) → vẫy tay.
//   • HOW ARE YOU?: bong bóng câu hỏi bay tới địch → địch còn ≥50% máu đáp "Fine, thank you." · dưới 50% hét "OH MY GOD!" (đòn nặng).
//   • I WISH I WERE A BIRD (còn < 200 máu, 1 lần): cận mặt 1.2s → bay vút XUYÊN viền trên sân lên trời (máy quay theo, sân tụt khỏi khung)
//     → lao xuống như THIÊN THẠCH (vỏ lửa Blender CY_FX_meteor) → 300 dame + vỡ 1 mảng lớn ở sàn (ảnh Blender pit) → Chiyo-chichi còn đúng 1 MÁU.
// Đồng hồ = tick (khớp máy quay / sim.js). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const CY = { FIRST: 50,
  SLAP: 30, SLAP_CD: 58, SLAP_T: 26, SLAP_HIT: 7,                 // vẫy tay tát
  HELLO: 90, HELLO_CD: 300, H_UP: 14, H_HIDE: 8, H_DOWN: 11, H_WAVE: 28,
  HAY_CD: 360, HAY_RANGE: 440, HAY_CAST: 12, HAY_FLY: 70, HAY_FINE: 60, HAY_OMG: 150, HAY_LOW: 0.5,
  ULT_HP: 200, ULT_DMG: 300, U_CLOSE: 72, U_CROUCH: 6, U_UP: 30, U_TOP: 16, U_DOWN: 30 };   // cận mặt → ngồi lấy đà → vút lên 0.5s → lật đầu → lao xuống 0.5s (cú đâm rơi đúng chữ "BIRD!" của câu thoại)
const CY_IMG = { fr: [] };
for (let i = 0; i < 7; i++) { const im = new Image(); im._noMask = true; im.src = 'assets/img/chiyochichi/CY_' + i + '.webp'; CY_IMG.fr.push(im); }
for (const [k, s] of [['close', 'CY_CLOSE'], ['met', 'CY_FX_meteor']]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/chiyochichi/' + s + '.webp'; CY_IMG[k] = im; }
const CY_MET = { n: 14, cols: 7, px: 448, hx: 0.78 };   // sheet vỏ lửa: đầu lửa ở 78% ngang ô (xem tools/blender/cy_meteor.py)
let cyFx = [];   // vật thể thế giới: bong bóng hỏi / đáp · mảnh sàn văng · bụi · loé

const _cyU = () => W / 480;
const _cyOk = im => !!(im && im.complete && im.naturalWidth);
const _cyE = k => { k = Math.max(0, Math.min(1, k)); return k * k; };            // nhanh dần (vút lên / lao xuống)
const _cyEO = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
function _cyS(f) { return f._cy || (f._cy = { cd: CY.FIRST, hcd: 140, qcd: 220, slap: null, hello: null, hay: null, ult: null, ultDone: false, rot: 0 }); }
function _cyFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _cyFoes(f) { return [...fighters.filter(o => _cyFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _cyTarget(f) { let e = null, bd = 1e9; for (const o of _cyFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _cyHit(f, o, dmg) { if (fighters.includes(o)) o.takeDamage(dmg, f); else _summonTakeDamage(o, dmg, f); }
function _cyKB(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _cyU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 8); }
function _cyReach(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _cyBusy(f) { const B = f._cy; return !!(B && (B.slap || B.hello || B.hay || B.ult)); }
function _cyAirOf(f) { return !!f._cyAir; }
// đang bay trên trời (chiêu cuối): toạ độ thật ra ngoài sân → không kẹp tường, không va chạm, máy quay theo
function _cyFlying(f) { const U = f._cy && f._cy.ult; return !!(U && U.t >= CY.U_CLOSE + CY.U_CROUCH && !U.hit); }
// HELLO: thân vẽ nâng lên (toạ độ thật đứng yên) — thanh máu nâng theo (xem chỗ gọi trong game.js)
function _cyLift(f) { const H0 = f._cy && f._cy.hello; if (!H0) return 0; const L = H0.L, t = H0.t;
  if (t < CY.H_UP) return L * _cyE(t / CY.H_UP);
  if (t < CY.H_UP + CY.H_HIDE) return L;
  if (t < CY.H_UP + CY.H_HIDE + CY.H_DOWN) return L * (1 - _cyE((t - CY.H_UP - CY.H_HIDE) / CY.H_DOWN));
  return 0; }

// ───────── TICK từng con (gọi trong _updateCore — chạy cả lúc choáng). Trả true = đang tự lo vị trí (chiêu cuối) → game bỏ qua đi lại / kẹp tường / đánh thường
function _cyTick(f) { const B = _cyS(f);
  if (f.dead) { f._cyAir = false; return false; }
  if (B.ult) return _cyUltStep(f, B);
  if ((f._introLock || 0) > 0) return false;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  // ☄️ I WISH I WERE A BIRD: còn < 200 máu → 1 lần duy nhất (đợi hết bị khống chế)
  if (!B.ultDone && f.hp > 0 && f.hp < CY.ULT_HP && !cc && !(typeof koWinner !== 'undefined' && koWinner) && _cyTarget(f)) { _cyUltStart(f, B); return true; }
  if (B.cd > 0) B.cd--; if (B.hcd > 0) B.hcd--; if (B.qcd > 0) B.qcd--;
  if (cc) { if (B.hello) _cyHelloCancel(f, B); B.slap = null; B.hay = null; return false; }
  if (B.slap) _cySlapStep(f, B);
  if (B.hello) _cyHelloStep(f, B);
  if (B.hay) _cyHayStep(f, B);
  if (_cyBusy(f)) return false;
  const e = _cyTarget(f); if (!e) return false;
  const d = Math.hypot(e.x - f.x, e.y - f.y);
  if (B.hcd <= 0) { _cyHelloStart(f, B, e); return false; }
  if (B.qcd <= 0 && d < CY.HAY_RANGE * _cyU()) { _cyHayStart(f, B, e); return false; }
  if (B.cd <= 0 && _cyReach(f, e) < MELEE_REACH * 1.25) { B.slap = { t: 0, e }; B.cd = CY.SLAP_CD; f._lastFacingLeft = e.x < f.x; }
  return false; }

// ✋ VẪY TAY TÁT: tay vung từ dưới ra trước rồi giơ lên vẫy (6 khung clip) — trúng ở nhịp tay quét ngang
function _cySlapStep(f, B) { const S = B.slap; S.t++; f.vx *= 0.5; f.vy *= 0.5;
  if (S.t === CY.SLAP_HIT && S.e && !S.e.dead && _cyReach(f, S.e) < MELEE_REACH * 1.6) { _cyHit(f, S.e, CY.SLAP); _cyKB(f, S.e, 5); }
  if (S.t >= CY.SLAP_T) B.slap = null; }

// 👋 HELLO EVERYONE!: vọt lên khỏi khung → (khuất) dời tới cạnh địch → rơi xuống trúng → vẫy tay
function _cyHelloStart(f, B, e) { B.hello = { t: 0, e, L: H * 1.15, hit: false }; B.hcd = CY.HELLO_CD; playSample('cy_hello', 0.95); playSample('se_whoosh_fast', 0.35, 0.35); f.vx = 0; f.vy = 0; }
function _cyHelloCancel(f, B) { B.hello = null; f._cyAir = false; }
function _cyHelloStep(f, B) { const G = B.hello; G.t++; f.vx = 0; f.vy = 0; const t = G.t, u = _cyU();
  f._cyAir = t > 5 && t < CY.H_UP + CY.H_HIDE + CY.H_DOWN - 2;   // khuất trên trời: không bị nhắm / không ăn đòn
  if (t === CY.H_UP) { const e = (G.e && !G.e.dead) ? G.e : _cyTarget(f);   // đã khuất khỏi khung → dời tới ngay cạnh địch
    if (e) { G.e = e; const sd = f.x < e.x ? -1 : 1, gap = (f.size + (e.size || 20)) * 0.62; f.x = Math.max(f.size, Math.min(W - f.size, e.x + sd * gap)); f.y = Math.max(f.size, Math.min(H - f.size, e.y)); f._lastFacingLeft = e.x < f.x; } }
  if (t === CY.H_UP + CY.H_HIDE + CY.H_DOWN && !G.hit) { G.hit = true; const e = G.e;   // 💥 chạm đất
    addShake(6, 9); _cyDust(f.x, f.y + f.size * 1.0, 6, 1);
    if (e && !e.dead && _cyReach(f, e) < MELEE_REACH * 3) { _cyHit(f, e, CY.HELLO); _cyKB(f, e, 9); playSample('se_kick', 0.5, 0.3); } }
  if (t >= CY.H_UP + CY.H_HIDE + CY.H_DOWN + CY.H_WAVE) { B.hello = null; f._cyAir = false; } }

// 💬 HOW ARE YOU? (anh 12/12: Chiyo-chichi HỎI, đối thủ TRẢ LỜI): giơ tay chào, bong bóng hỏi nổi trên đầu CHIYO-CHICHI suốt câu thoại
//    → hỏi xong, đối thủ đáp trên đầu MÌNH theo máu còn lại (câu đáp = đòn: máu tụt đúng lúc bong bóng đáp bật ra)
function _cyHayStart(f, B, e) { B.hay = { t: 0, e }; B.qcd = CY.HAY_CD; f._lastFacingLeft = e.x < f.x; playSample('cy_howareyou', 0.95); }
function _cyHayStep(f, B) { const Q = B.hay; Q.t++; f.vx *= 0.4; f.vy *= 0.4;
  if (Q.t === 1) { const e = (Q.e && !Q.e.dead) ? Q.e : _cyTarget(f); if (e) cyFx.push({ k: 'q', f, e, t: 0, T: CY.HAY_FLY }); }
  if (Q.t >= CY.HAY_CAST + 8) B.hay = null; }
function _cyAnswer(f, e) { const mx = e.maxHp || e.hp || 1, low = e.hp / mx < CY.HAY_LOW;
  cyFx.push({ k: 'a', e, omg: low, t: 0, T: low ? 70 : 62 });
  if (low) { _cyHit(f, e, CY.HAY_OMG); _cyKB(f, e, 14); addShake(7, 10); playSample('cy_omg', 1.0); }
  else { _cyHit(f, e, CY.HAY_FINE); playSample('cy_fine', 0.95); } }

// ☄️ I WISH I WERE A BIRD
function _cyUltStart(f, B) { B.ult = { t: 0, x0: f.x, y0: f.y, rise: 0, ax: 0, ay: 0, sx: 0, sy: 0, e: _cyTarget(f), brk: false, hit: false, cam: null };
  B.ultDone = true; B.slap = null; B.hay = null; if (B.hello) _cyHelloCancel(f, B); f._cyAir = true; f.vx = 0; f.vy = 0; playSample('cy_bird', 1.0); }
function _cyUltStep(f, B) { const U = B.ult; U.t++; const t = U.t, u = _cyU(); f.vx = 0; f.vy = 0;
  const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
  if (U.hit) {   // 🛬 sau cú đâm: lật lại đứng thẳng rồi trả về trận
    B.rot *= 0.75; if (t >= U.end) { B.ult = null; B.rot = 0; return false; } return true; }
  f._cyAir = true;
  if (t === T2) { const vh = ((typeof _viewH !== 'undefined' && _viewH) || H) / Math.max(0.5, (typeof _camZ !== 'undefined' && _camZ) || 1);
    U.rise = U.y0 + vh * 1.35; playSample('se_whoosh_fast', 0.7, 0.45); addShake(4, 6); _cyDust(f.x, f.y + f.size, 5, 1); }
  if (t > T2 && t <= T3) { const k = (t - T2) / CY.U_UP; f.y = U.y0 - U.rise * _cyE(k) * (0.35 + 0.65 * k);   // vút lên, càng lúc càng nhanh
    if (!U.brk && f.y < f.size * 0.2) { U.brk = true;   // 💥 xuyên viền trên sân: gãy 3 đoạn viền + đá văng
      const N = (typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10), i0 = Math.max(0, Math.min(N - 1, Math.floor(f.x / (W / N))));
      if (typeof _gcEdgeBreak === 'function') for (const i of [i0 - 1, i0, i0 + 1]) if (i >= 0 && i < N) _gcEdgeBreak('t', i, f, i !== i0);
      for (let j = 0; j < 9; j++) cyFx.push({ k: 'chunk', i: j + 3, x: f.x + (_skH(j * 3.1 + 1) - 0.5) * f.size * 1.6, y: 0, vx: (_skH(j * 5.3 + 2) - 0.5) * 7 * u, vy: -(4 + _skH(j * 7.7 + 3) * 6) * u, g: 0.32 * u, rot: _skH(j) * 6, vr: (_skH(j * 2.2) - 0.5) * 0.4, sz: (10 + _skH(j * 9.1) * 12) * u, t: 0, T: 60 });
      addShake(8, 10); } }
  if (t > T3 && t <= T4) { const k = (t - T3) / CY.U_TOP; B.rot = Math.PI * _cyEO(k); U.ax = f.x; U.ay = f.y; }   // trên đỉnh: lật đầu chúi xuống, lửa bùng
  if (t === T4) { U.sx = f.x; U.sy = f.y; playSample('se_machdash', 0.6, 0.6); }
  if (t > T4 && t <= T5) { const e = (U.e && !U.e.dead) ? U.e : _cyTarget(f); if (e) { U.e = e; U.tx = e.x; U.ty = e.y - f.size * 0.2; }
    const tx = U.tx ?? U.x0, ty = U.ty ?? U.y0, k = _cyE((t - T4) / CY.U_DOWN);
    f.x = U.sx + (tx - U.sx) * k; f.y = U.sy + (ty - U.sy) * k;
    let ph = Math.atan2(tx - U.sx, -(ty - U.sy)); if (ph < 0) ph += Math.PI * 2;   // góc đầu chúi theo hướng lao (π = thẳng xuống)
    B.rot = Math.PI + (ph - Math.PI) * Math.min(1, (t - T4) / 6); }
  if (t === T5) _cyImpact(f, B, U);
  return true; }
function _cyImpact(f, B, U) { const u = _cyU(); U.hit = true; U.end = U.t + 14; f._cyAir = false;
  f.x = Math.max(f.size, Math.min(W - f.size, f.x)); f.y = Math.max(f.size, Math.min(H - f.size, f.y));
  const R = f.size * 2.4;
  for (const o of _cyFoes(f)) { if (Math.hypot(o.x - f.x, o.y - f.y) < R + (o.size || 20)) { _cyHit(f, o, CY.ULT_DMG); _cyKB(f, o, 18); if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 24); } }
  f.hp = Math.min(f.hp, 1); if (f.hp < 1) f.hp = 1;   // 🩸 đâm xong còn đúng 1 máu (anh 12/12) — địch đánh trúng là chết
  // 🪨 vỡ 1 MẢNG LỚN ở sàn: vết pit Blender to (phiến sàn toác + nứt lan), chọn 2 mẫu phiến to nhất (pit_41 / pit_72)
  const fy = f.y + f.size * 0.9, sd = 6 * ((U.t * 7 + Math.round(f.x)) % 97) + ((Math.round(f.y) & 1) ? 3 : 5);
  if (typeof _fdAdd === 'function') _fdAdd('pit', f.x, fy, W * 0.17, sd);
  for (let j = 0; j < 14; j++) { const a = _skH(j * 4.3 + U.t) * Math.PI * 2, v = (3 + _skH(j * 6.1 + 5) * 5) * u;
    cyFx.push({ k: 'chunk', i: j, x: f.x + Math.cos(a) * f.size * 0.6, y: fy + Math.sin(a) * f.size * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - (4 + _skH(j * 8.8) * 5) * u, g: 0.34 * u, rot: _skH(j * 1.7) * 6, vr: (_skH(j * 3.9) - 0.5) * 0.5, sz: (11 + _skH(j * 2.6) * 15) * u, t: 0, T: 54, floor: fy + Math.sin(a) * f.size * 0.6 }); }
  _cyDust(f.x, fy, 12, 1.8);
  cyFx.push({ k: 'flash', t: 0, T: 9 });
  addShake(16, 22); playSample('se_big_explode', 0.85, 1.1); playSample('se_rock_break', 0.7, 0.6); }

function _cyDust(x, y, n, s) { const u = _cyU(); for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + _skH(j + x) * 0.5; cyFx.push({ k: 'dust', x, y, vx: Math.cos(a) * (1.2 + _skH(j * 3 + y)) * s * u, vy: Math.sin(a) * 0.45 * (1.2 + _skH(j * 5 + x)) * s * u, r: (8 + _skH(j * 7) * 6) * s * u, t: 0, T: 30 + (j % 3) * 6 }); } }

// ───────── THẾ GIỚI (gọi mỗi tick trước _bounceFighters)
function _cyWorldTick() {
  for (let i = cyFx.length - 1; i >= 0; i--) { const p = cyFx[i]; p.t++;
    if (p.k === 'q') { const e = p.e; if (!e || e.dead || !p.f || p.f.dead) { cyFx.splice(i, 1); continue; }
      if (p.t >= p.T) { cyFx.splice(i, 1); if (p.f && !p.f.dead) _cyAnswer(p.f, e); continue; } }
    else if (p.k === 'chunk') { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += p.vr; if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.6; p.vr *= 0.5; } }
    else if (p.k === 'dust') { p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; }
    if (p.t >= p.T) cyFx.splice(i, 1); } }

// ───────── HÌNH: khung ảnh + dáng
function _cyFrame(f) { const B = f._cy, F = CY_IMG.fr; if (!B) return F[0];
  if (B.slap) { const t = B.slap.t; return F[t < 3 ? 1 : t < 6 ? 2 : t < 10 ? 3 : t < 14 ? 4 : t < 19 ? 5 : 6]; }
  if (B.hello) { const t = B.hello.t - (CY.H_UP + CY.H_HIDE + CY.H_DOWN); if (t >= 0) return F[[4, 5, 6, 5][Math.floor(t / 5) % 4]]; return F[0]; }
  if (B.hay) return F[B.hay.t < 4 ? 4 : 5];
  return F[0]; }
// [scaleX, scaleY, offX, offY, rot]
function _cyPose(f) { const B = f._cy, s = f.size; if (!B) return null; const fc = f._lastFacingLeft ? -1 : 1;
  const frz = typeof _hardCC === 'function' && _hardCC(f);   // ⛔ bị khống chế cứng: đứng hình, không nhún
  let sx = 1, sy = 1, ox = 0, oy = frz ? 0 : -Math.abs(Math.sin(tick * 0.07 + (f.team || 0))) * s * 0.06, rot = frz ? 0 : Math.sin(tick * 0.035) * 0.03;   // 🎈 bay lơ lửng nhún nhẹ (không có chân)
  if (B.hello) oy -= _cyLift(f);
  if (B.slap && B.slap.t >= CY.SLAP_HIT - 2 && B.slap.t <= CY.SLAP_HIT + 3) { ox += fc * s * 0.12; rot += fc * 0.08; }
  const U = B.ult;
  if (U) { const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP;
    oy = 0; rot = B.rot || 0;
    if (U.t > T1 && U.t <= T2) { const k = (U.t - T1) / CY.U_CROUCH; sx = 1 + 0.12 * k; sy = 1 - 0.16 * k; }   // ngồi lấy đà
    else if (U.t > T2 && U.t <= T3) { sx = 0.86; sy = 1.2; }                                                  // vút lên: kéo dài thân
    else if (U.hit && U.t <= U.end) { const k = (U.end - U.t) / 14; sx = 1 + 0.22 * k; sy = 1 - 0.25 * k; } }  // bẹp khi đâm
  return [sx, sy, ox, oy, rot]; }

// ───────── VẼ dưới meme: vỏ lửa thiên thạch (sau lưng Chiyo-chichi)
// (gọi NGAY TRONG lượt vẽ của chính Chiyo-chichi, trước khi vẽ thân — cùng toạ độ với hình; vẽ ở lượt "dưới meme" chung bị trễ 1 nhịp lúc lao nhanh)
function _cyDrawUnder() {}
function _cyMeteorDraw(f) { { const B = f._cy, U = B && B.ult; if (!U || f.dead) return;
    const T3 = CY.U_CLOSE + CY.U_CROUCH + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
    let a = 0; if (U.t > T3 + 6 && U.t <= T5) a = Math.min(1, (U.t - T3 - 6) / 6); else if (U.hit) a = Math.max(0, 1 - (U.t - T5) / 5);   // lửa bùng khi đã lật đầu gần xong
    if (a <= 0 || !_cyOk(CY_IMG.met)) return;
    const S = CY_MET, i = Math.floor(tick / 2) % S.n, sxp = (i % S.cols) * S.px, syp = Math.floor(i / S.cols) * S.px;
    const r0 = B.rot || 0, dir = r0 - Math.PI / 2, L = f.size * 6.2 * (0.6 + 0.4 * a);   // hướng bay = hướng đầu đang chúi (rot π = thẳng xuống): đầu = (sin r, −cos r)
    const cx = f.x + Math.sin(r0) * f.size * 0.7, cy = f.y - Math.cos(r0) * f.size * 0.7;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(dir);
    ctx.drawImage(CY_IMG.met, sxp, syp, S.px, S.px, -L * S.hx - f.size * 0.25, -L / 2, L, L);   // đầu lửa (78% ô) trùm lên đầu Chiyo-chichi, đuôi kéo ngược hướng bay
    ctx.restore(); } }

// ───────── VẼ trên meme: bong bóng hỏi / đáp · mảnh sàn · bụi
function _cyBubble(x, y, text, sc, omg, tailX, tailY) { const u = _cyU(), fs = 23 * u * sc;
  ctx.save(); ctx.font = `${fs}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + fs * 1.1, h = fs * 1.75;
  ctx.lineWidth = 2.4 * u; ctx.strokeStyle = '#111'; ctx.fillStyle = omg ? '#ff4b3a' : '#ffffff';
  ctx.beginPath();
  if (omg) { const n = 16; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, r = (k % 2 ? 0.78 : 1.0); const px = x + Math.cos(a) * w * 0.62 * r, py = y + Math.sin(a) * h * 0.85 * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }   // hét: bong bóng gai đỏ
  else { ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.45); if (tailX != null) { ctx.moveTo(x - w * 0.12, y + h / 2 - 1); ctx.lineTo(tailX, tailY); ctx.lineTo(x + w * 0.06, y + h / 2 - 1); } }
  ctx.fill(); ctx.stroke();
  if (!omg && tailX != null) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w * 0.12 + 1.5, y + h / 2 - 3.5 * u, w * 0.18, 4 * u); }   // che nét viền chỗ đuôi nối thân bong bóng
  ctx.fillStyle = omg ? '#fff' : '#111'; if (omg) { ctx.lineWidth = 3 * u; ctx.strokeText(text, x, y + 1); }
  ctx.fillText(text, x, y + 1); ctx.restore(); }
// đỉnh bong bóng nằm TRÊN thanh máu + chỗ số dame bật ra (không che thanh máu — luật 03/12)
function _cyAbove(o, extra) { const u = _cyU(), hb = o._hbLast; const top = hb ? hb.hy - (hb.n || 10) : o.y - (o.size || 20) * 2.1; return top - (extra || 0) * u; }
function _cyDrawOver() { const u = _cyU();
  for (const p of cyFx) {
    if (p.k === 'q') { const f = p.f, pop = p.t < 5 ? 0.6 + 0.4 * p.t / 5 + 0.1 * Math.sin(p.t) : 1, al = Math.min(1, (p.T - p.t) / 6), y = _cyAbove(f, 46);
      ctx.save(); ctx.globalAlpha = al; _cyBubble(f.x, y, 'How are you?', 0.95 * pop, false, f.x + 4 * u, y + 22 * u); ctx.restore(); }
    else if (p.k === 'a') { const e = p.e; if (!e) continue; const pop = p.t < 5 ? 0.6 + 0.4 * p.t / 5 + 0.12 * Math.sin(p.t) : 1, al = Math.min(1, (p.T - p.t) / 8);
      const jx = p.omg ? (_skH(p.t * 1.3) - 0.5) * 4 * u : 0, jy = p.omg ? (_skH(p.t * 2.1 + 5) - 0.5) * 4 * u : 0, y = _cyAbove(e, p.omg ? 58 : 46);
      ctx.save(); ctx.globalAlpha = al; _cyBubble(e.x + jx, y + jy, p.omg ? 'OH MY GOD!' : 'Fine, thank you.', (p.omg ? 1.25 : 0.95) * pop, p.omg, e.x + 4 * u, y + 22 * u); ctx.restore(); }
    else if (p.k === 'chunk') { const al = Math.min(1, (p.T - p.t) / 14); if (typeof _fdChunk === 'function') _fdChunk('floor', p.i, p.x, p.y, p.sz, p.rot, al); }
    else if (p.k === 'dust') { const k = p.t / p.T; ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#d9d2e8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.8 * k), 0, Math.PI * 2); ctx.fill(); ctx.restore(); } } }

// ───────── MÀN HÌNH: vạch tốc độ trên nền trời (lúc bay) · loé lúc đâm · cận mặt (vẽ SAU CÙNG, phủ kín, không gì của trận)
let _cyStreakY = 0, _cyCamPrev = null;
function _cyUltOf() { for (const f of fighters) if (f._cy && f._cy.ult && !f.dead) return f; return null; }
// máy quay: lúc bay theo sát Chiyo-chichi (sân tụt khỏi khung khi vút lên, trồi lại khi lao xuống). Trả true = đã lo máy quay
function _cyCam() { const f = _cyUltOf(); if (!f || !_cyFlying(f)) { _cyCamPrev = null; return false; }
  const U = f._cy.ult, down = U.t > CY.U_CLOSE + CY.U_CROUCH + CY.U_UP + CY.U_TOP, k = down ? 0.5 : 0.32;
  _camX += (f.x - _camX) * k * 0.6; _camY += (f.y + (down ? -f.size * 0.6 : f.size * 0.8) - _camY) * k;
  if (_cyCamPrev != null) _cyStreakY += (_cyCamPrev - _camY) * _camZ; _cyCamPrev = _camY; return true; }
function _cySkyStreaks(w, h) { const f = _cyUltOf(); if (!f || !_cyFlying(f)) return; const v = _cyCamPrev == null ? 0 : 1;
  const U = f._cy.ult, T2 = CY.U_CLOSE + CY.U_CROUCH, T5 = T2 + CY.U_UP + CY.U_TOP + CY.U_DOWN, a = Math.min(1, (U.t - T2) / 6) * Math.min(1, (T5 - U.t) / 4) * v; if (a <= 0) return;
  ctx.save(); ctx.strokeStyle = '#e8f0ff'; ctx.lineCap = 'round';
  for (let j = 0; j < 34; j++) { const x = _skH(j * 3.7 + 1) * w, len = (0.06 + 0.12 * _skH(j * 5.1 + 2)) * h, y = ((_skH(j * 7.3 + 3) * h * 1.4 + _cyStreakY * (0.6 + 0.6 * _skH(j * 2.9))) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * 0.2;
    ctx.globalAlpha = a * (0.18 + 0.3 * _skH(j * 9.9)); ctx.lineWidth = (1 + 2 * _skH(j * 4.4)) * (w / 720); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke(); }
  ctx.restore(); }
function _cyScreen() { const cw = ctx.canvas.width, ch = ctx.canvas.height;
  for (const p of cyFx) if (p.k === 'flash') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.55 * (1 - p.t / p.T); ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  const f = _cyUltOf(); if (!f) return; const U = f._cy.ult; if (U.t > CY.U_CLOSE || !_cyOk(CY_IMG.close)) return;
  const im = CY_IMG.close, k = U.t / CY.U_CLOSE, z = 1 + 0.06 * k, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * z, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#e6eaec'; ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(im, (cw - dw) / 2, ch - dh, dw, dh);   // neo đáy: mặt nằm phần trên màn
  const fs = Math.round(cw * 0.085), al = Math.min(1, U.t / 6);
  ctx.globalAlpha = al; ctx.font = `${fs}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#111'; ctx.fillStyle = '#ffd23a';
  for (const [s1, yy] of [['I WISH I WERE', 0.78], ['A BIRD.', 0.78 + 0.1]]) { ctx.strokeText(s1, cw / 2, ch * yy); ctx.fillText(s1, cw / 2, ch * yy); }
  ctx.restore(); }
function _cyStop(f) { if (f) f._cyAir = false; }
